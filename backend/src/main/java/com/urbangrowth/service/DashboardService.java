package com.urbangrowth.service;

import com.urbangrowth.dto.AdminDtos;
import com.urbangrowth.dto.DashboardDtos;
import com.urbangrowth.dto.ZoneDtos;
import com.urbangrowth.model.Zone;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private static final DateTimeFormatter MONTH_LABEL = DateTimeFormatter.ofPattern("MMM yy", Locale.ENGLISH);

    private final ZoneService zoneService;
    private final InfrastructureService infrastructureService;

    private final Map<String, DashboardDtos.DashboardResponse> cache = new ConcurrentHashMap<>();

    public DashboardDtos.DashboardResponse getDashboard(String city) {
        String key = city == null || city.isBlank() ? "ALL" : city.trim().toUpperCase(Locale.ENGLISH);
        return cache.computeIfAbsent(key, ignored -> buildDashboard(city));
    }

    public void refreshAllCaches() {
        cache.clear();
        getDashboard(null);
        zoneService.getCities().forEach(this::getDashboard);
    }

    private DashboardDtos.DashboardResponse buildDashboard(String city) {
        List<Zone> zones = zoneService.getZoneEntities(city, null, null, null, null, null);
        List<ZoneDtos.ZoneSummary> summaries = zones.stream().map(zoneService::toSummary).toList();
        List<AdminDtos.ProjectResponse> projects = infrastructureService.getProjects(city);
        List<String> supportedCities = zoneService.getCities();

        BigDecimal avgGrowth = average(zones.stream().map(Zone::getGrowthScore).toList());
        BigDecimal avgYield = average(zones.stream().map(Zone::getRentalYield).toList());
        BigDecimal avgRisk = average(zones.stream().map(Zone::getRiskScore).toList());

        long hotZones = zones.stream()
                .filter(zone -> safe(zone.getGrowthScore()).compareTo(BigDecimal.valueOf(85)) >= 0)
                .count();

        Map<String, BigDecimal> cityAverages = zones.stream()
                .collect(Collectors.groupingBy(
                        Zone::getCity,
                        Collectors.collectingAndThen(Collectors.toList(),
                                cityZones -> average(cityZones.stream().map(Zone::getBuyPrice).toList()))
                ));

        List<ZoneDtos.ZoneSummary> topGrowth = summaries.stream().limit(6).toList();
        List<ZoneDtos.ZoneSummary> undervalued = summaries.stream()
                .filter(zone -> {
                    BigDecimal cityAverage = cityAverages.getOrDefault(zone.city(), zone.buyPrice());
                    return cityAverage != null
                            && zone.buyPrice() != null
                            && zone.buyPrice().compareTo(cityAverage.multiply(BigDecimal.valueOf(0.92))) <= 0
                            && safe(zone.growthScore()).compareTo(BigDecimal.valueOf(75)) >= 0;
                })
                .limit(6)
                .toList();
        List<ZoneDtos.ZoneSummary> yieldLeaders = summaries.stream()
                .sorted(Comparator.comparing(ZoneDtos.ZoneSummary::rentalYield, Comparator.nullsLast(BigDecimal::compareTo)).reversed())
                .limit(6)
                .toList();
        List<ZoneDtos.ZoneSummary> infraImpact = summaries.stream()
                .sorted(Comparator.comparing(ZoneDtos.ZoneSummary::infraScore, Comparator.nullsLast(BigDecimal::compareTo)).reversed())
                .limit(6)
                .toList();
        List<ZoneDtos.ZoneSummary> watchlist = summaries.stream()
                .sorted(Comparator.comparing(ZoneDtos.ZoneSummary::riskScore, Comparator.nullsLast(BigDecimal::compareTo)).reversed())
                .limit(6)
                .toList();

        List<DashboardDtos.CityPerformance> cityPerformance = buildCityPerformance(zones);
        List<Map<String, Object>> trendSeries = buildTrendSeries(city == null || city.isBlank() ? cityPerformance : cityPerformance.stream()
                .filter(metric -> metric.city().equalsIgnoreCase(city))
                .toList(), zones);

        List<DashboardDtos.MetricCard> cards = List.of(
                new DashboardDtos.MetricCard(
                        "Top Growth Zone",
                        topGrowth.isEmpty() ? "-" : topGrowth.get(0).area() + ", " + topGrowth.get(0).city(),
                        topGrowth.isEmpty() ? "No zone data yet" : topGrowth.get(0).growthScore() + "/100 projected growth score",
                        "growth"
                ),
                new DashboardDtos.MetricCard(
                        "Undervalued Areas",
                        String.valueOf(undervalued.size()),
                        "High-growth zones priced below city average",
                        "value"
                ),
                new DashboardDtos.MetricCard(
                        "Rental Yield Leader",
                        yieldLeaders.isEmpty() ? "-" : formatPercent(yieldLeaders.get(0).rentalYield()),
                        yieldLeaders.isEmpty() ? "Awaiting zone data" : yieldLeaders.get(0).area() + ", " + yieldLeaders.get(0).city(),
                        "yield"
                ),
                new DashboardDtos.MetricCard(
                        "Infrastructure Impact",
                        String.valueOf(infraImpact.size()),
                        "Zones materially lifted by active infra projects",
                        "infrastructure"
                )
        );

        return new DashboardDtos.DashboardResponse(
                new DashboardDtos.Overview(zones.size(), projects.size(), avgGrowth, avgYield, avgRisk, hotZones),
                cards,
                topGrowth,
                undervalued,
                yieldLeaders,
                infraImpact,
                new DashboardDtos.RiskAnalysis(
                        zones.stream().filter(zone -> safe(zone.getRiskScore()).compareTo(BigDecimal.valueOf(70)) >= 0).count(),
                        zones.stream().filter(zone -> safe(zone.getRiskScore()).compareTo(BigDecimal.valueOf(45)) >= 0
                                && safe(zone.getRiskScore()).compareTo(BigDecimal.valueOf(70)) < 0).count(),
                        zones.stream().filter(zone -> safe(zone.getRiskScore()).compareTo(BigDecimal.valueOf(45)) < 0).count(),
                        avgRisk,
                        watchlist
                ),
                cityPerformance,
                trendSeries,
                projects.stream().limit(8).toList(),
                supportedCities,
                java.time.OffsetDateTime.now().toString()
        );
    }

    private List<DashboardDtos.CityPerformance> buildCityPerformance(List<Zone> zones) {
        return zones.stream()
                .collect(Collectors.groupingBy(Zone::getCity))
                .entrySet().stream()
                .map(entry -> {
                    List<Zone> cityZones = entry.getValue();
                    return new DashboardDtos.CityPerformance(
                            entry.getKey(),
                            average(cityZones.stream().map(Zone::getGrowthScore).toList()),
                            average(cityZones.stream().map(Zone::getRentalYield).toList()),
                            average(cityZones.stream().map(Zone::getRiskScore).toList()),
                            average(cityZones.stream().map(Zone::getBuyPrice).toList()),
                            cityZones.size()
                    );
                })
                .sorted(Comparator.comparing(DashboardDtos.CityPerformance::avgGrowthScore, Comparator.nullsLast(BigDecimal::compareTo)).reversed())
                .toList();
    }

    private List<Map<String, Object>> buildTrendSeries(List<DashboardDtos.CityPerformance> cities, List<Zone> zones) {
        List<Map<String, Object>> output = new ArrayList<>();
        YearMonth currentMonth = YearMonth.now();

        for (int offset = 5; offset >= 0; offset--) {
            final int finalOffset = offset;
            YearMonth month = currentMonth.minusMonths(finalOffset);
            Map<String, Object> point = new HashMap<>();
            point.put("month", month.format(MONTH_LABEL));

            for (DashboardDtos.CityPerformance city : cities) {
                List<Zone> cityZones = zones.stream()
                        .filter(zone -> zone.getCity().equalsIgnoreCase(city.city()))
                        .toList();
                double adjustedAverage = cityZones.stream()
                        .mapToDouble(zone -> {
                            double currentPrice = zone.getBuyPrice() == null ? 0 : zone.getBuyPrice().doubleValue();
                            double trend12m = zone.getPriceTrend12m() == null ? 8 : zone.getPriceTrend12m().doubleValue();
                            double historicFactor = 1 + ((trend12m / 100.0) * (finalOffset / 6.0));
                            return currentPrice / historicFactor;
                        })
                        .average()
                        .orElse(0);
                point.put(city.city(), BigDecimal.valueOf(adjustedAverage).setScale(0, RoundingMode.HALF_UP));
            }

            output.add(point);
        }

        return output;
    }

    private BigDecimal average(List<BigDecimal> values) {
        List<BigDecimal> cleaned = values.stream().filter(value -> value != null).toList();
        if (cleaned.isEmpty()) {
            return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }
        BigDecimal total = cleaned.stream().reduce(BigDecimal.ZERO, BigDecimal::add);
        return total.divide(BigDecimal.valueOf(cleaned.size()), 2, RoundingMode.HALF_UP);
    }

    private BigDecimal safe(BigDecimal value) {
        return value == null ? BigDecimal.ZERO : value;
    }

    private String formatPercent(BigDecimal value) {
        return value == null ? "-" : value.setScale(1, RoundingMode.HALF_UP) + "%";
    }
}
