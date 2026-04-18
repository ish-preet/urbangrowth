package com.urbangrowth.service;

import com.urbangrowth.dto.AdminDtos;
import com.urbangrowth.dto.ZoneDtos;
import com.urbangrowth.model.InfrastructureProject;
import com.urbangrowth.model.Prediction;
import com.urbangrowth.model.Zone;
import com.urbangrowth.repository.PredictionRepository;
import com.urbangrowth.repository.ZoneRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ZoneService {

    private static final DateTimeFormatter ISO = DateTimeFormatter.ISO_LOCAL_DATE_TIME;

    private final ZoneRepository zoneRepository;
    private final PredictionRepository predictionRepository;
    private final InfrastructureService infrastructureService;

    public List<ZoneDtos.ZoneSummary> getZones(
            String city,
            String classification,
            String propertyType,
            BigDecimal minGrowthScore,
            BigDecimal maxBuyPrice,
            String search
    ) {
        return getZoneEntities(city, classification, propertyType, minGrowthScore, maxBuyPrice, search).stream()
                .map(this::toSummary)
                .toList();
    }

    public List<Zone> getZoneEntities(
            String city,
            String classification,
            String propertyType,
            BigDecimal minGrowthScore,
            BigDecimal maxBuyPrice,
            String search
    ) {
        return zoneRepository.findAll().stream()
                .filter(zone -> matches(zone.getCity(), city))
                .filter(zone -> matches(zone.getClassification(), classification))
                .filter(zone -> matches(zone.getPropertyType(), propertyType))
                .filter(zone -> minGrowthScore == null || safeDecimal(zone.getGrowthScore()).compareTo(minGrowthScore) >= 0)
                .filter(zone -> maxBuyPrice == null || safeDecimal(zone.getBuyPrice()).compareTo(maxBuyPrice) <= 0)
                .filter(zone -> {
                    if (search == null || search.isBlank()) {
                        return true;
                    }
                    String needle = search.trim().toLowerCase(Locale.ENGLISH);
                    return safeString(zone.getArea()).toLowerCase(Locale.ENGLISH).contains(needle)
                            || safeString(zone.getCity()).toLowerCase(Locale.ENGLISH).contains(needle);
                })
                .sorted(Comparator
                        .comparing(Zone::getGrowthScore, Comparator.nullsLast(BigDecimal::compareTo)).reversed()
                        .thenComparing(Zone::getRentalYield, Comparator.nullsLast(BigDecimal::compareTo)).reversed())
                .toList();
    }

    public ZoneDtos.ZoneDetail getZone(String id) {
        Zone zone = zoneRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Zone not found."));

        List<AdminDtos.ProjectResponse> impactingProjects = infrastructureService.getProjects(zone.getCity()).stream()
                .filter(project -> {
                    String area = zone.getArea().toLowerCase(Locale.ENGLISH);
                    String haystack = (safeString(project.name()) + " " + safeString(project.description())).toLowerCase(Locale.ENGLISH);
                    return haystack.contains(area) || project.city().equalsIgnoreCase(zone.getCity());
                })
                .limit(5)
                .toList();

        List<ZoneDtos.PredictionPoint> predictionHistory = predictionRepository.findTop5ByZoneOrderByPredictedAtDesc(zone).stream()
                .map(prediction -> new ZoneDtos.PredictionPoint(
                        prediction.getModelVersion(),
                        prediction.getGrowthScore(),
                        prediction.getRiskScore(),
                        prediction.getClassification(),
                        prediction.getForecast24m(),
                        prediction.getForecast60m(),
                        prediction.getConfidence(),
                        prediction.getPredictedAt() == null ? null : prediction.getPredictedAt().format(ISO)
                ))
                .toList();

        return new ZoneDtos.ZoneDetail(toSummary(zone), impactingProjects, predictionHistory);
    }

    public List<String> getCities() {
        return zoneRepository.findAll().stream()
                .map(Zone::getCity)
                .filter(city -> city != null && !city.isBlank())
                .distinct()
                .sorted()
                .toList();
    }

    public List<Zone> refreshDerivedMetrics() {
        List<Zone> zones = zoneRepository.findAll();
        List<InfrastructureProject> projects = infrastructureService.getProjectEntities(null);
        Map<String, List<InfrastructureProject>> projectsByCity = projects.stream()
                .collect(Collectors.groupingBy(project -> project.getCity().toLowerCase(Locale.ENGLISH)));

        for (Zone zone : zones) {
            List<InfrastructureProject> cityProjects = projectsByCity.getOrDefault(
                    safeString(zone.getCity()).toLowerCase(Locale.ENGLISH),
                    List.of()
            );
            hydrateDerivedMetrics(zone, cityProjects);
        }

        return zoneRepository.saveAll(zones);
    }

    public ZoneDtos.ZoneSummary toSummary(Zone zone) {
        return new ZoneDtos.ZoneSummary(
                zone.getId(),
                zone.getCity(),
                zone.getArea(),
                zone.getPropertyType(),
                zone.getBuyPrice(),
                zone.getRentPrice(),
                zone.getGrowthScore(),
                zone.getRiskScore(),
                zone.getRentalYield(),
                zone.getForecast24m(),
                zone.getForecast60m(),
                zone.getLatitude(),
                zone.getLongitude(),
                zone.getDistanceMetro(),
                zone.getDistanceAirport(),
                zone.getDistanceHighway(),
                zone.getPriceTrend12m(),
                zone.getPriceTrend24m(),
                zone.getInfraScore(),
                zone.getNewRoadScore(),
                zone.getListings(),
                zone.getDemandScore(),
                zone.getClassification(),
                buildInsight(zone)
        );
    }

    public void hydrateDerivedMetrics(Zone zone, List<InfrastructureProject> cityProjects) {
        BigDecimal yield = calculateRentalYield(zone.getBuyPrice(), zone.getRentPrice());
        zone.setRentalYield(yield);

        double cityInfraAverage = cityProjects.isEmpty()
                ? 35
                : cityProjects.stream().mapToDouble(infrastructureService::impactWeight).average().orElse(35);
        double relevantBoost = cityProjects.stream()
                .filter(project -> projectMatches(zone, project))
                .mapToDouble(infrastructureService::impactWeight)
                .sum() / 2.1;
        double proximityBoost = proximity(zone.getDistanceMetro(), 24, 3.5)
                + proximity(zone.getDistanceAirport(), 9, 22)
                + proximity(zone.getDistanceHighway(), 15, 2.5);

        zone.setInfraScore(scale(clamp(cityInfraAverage * 0.62 + relevantBoost + proximityBoost, 25, 98)));

        long roadProjects = cityProjects.stream()
                .filter(project -> {
                    String type = safeString(project.getType()).toLowerCase(Locale.ENGLISH);
                    return type.contains("road") || type.contains("highway") || type.contains("expressway");
                })
                .count();
        double newRoadScore = 26 + (roadProjects * 12) + proximity(zone.getDistanceHighway(), 30, 2.2);
        zone.setNewRoadScore(scale(clamp(newRoadScore, 20, 96)));

        if (zone.getDemandScore() == null || zone.getDemandScore() == 0) {
            double inferredDemand = 40
                    + safe(zone.getPriceTrend12m()) * 1.7
                    + safe(zone.getInfraScore()) * 0.15
                    + builderFactor(zone.getBuilderActivity());
            zone.setDemandScore((int) clamp(inferredDemand, 35, 95));
        }

        if (zone.getPriceTrend12m() == null) {
            zone.setPriceTrend12m(scale(clamp((safeInt(zone.getDemandScore()) / 8.0) + (safe(zone.getInfraScore()) / 20.0), 4, 18)));
        }

        if (zone.getPriceTrend24m() == null) {
            zone.setPriceTrend24m(scale(clamp(safe(zone.getPriceTrend12m()) * 2.1, 8, 38)));
        }
    }

    private boolean projectMatches(Zone zone, InfrastructureProject project) {
        String area = safeString(zone.getArea()).toLowerCase(Locale.ENGLISH);
        String haystack = (safeString(project.getName()) + " " + safeString(project.getDescription()))
                .toLowerCase(Locale.ENGLISH);
        return haystack.contains(area) || project.getCity().equalsIgnoreCase(zone.getCity());
    }

    private String buildInsight(Zone zone) {
        if (safeDecimal(zone.getGrowthScore()).compareTo(BigDecimal.valueOf(85)) >= 0) {
            return "High-conviction growth zone with strong infrastructure tailwinds.";
        }
        if (safeDecimal(zone.getRentalYield()).compareTo(BigDecimal.valueOf(4.0)) >= 0) {
            return "Yield-led opportunity with resilient leasing demand.";
        }
        if (safeDecimal(zone.getRiskScore()).compareTo(BigDecimal.valueOf(70)) >= 0) {
            return "Watch supply pressure and execution risk before entering.";
        }
        return "Balanced urban growth profile with moderate upside potential.";
    }

    private BigDecimal calculateRentalYield(BigDecimal buyPrice, BigDecimal rentPrice) {
        if (buyPrice == null || rentPrice == null || buyPrice.compareTo(BigDecimal.ZERO) <= 0) {
            return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }

        double annualRent = rentPrice.doubleValue() * 12;
        double acquisitionBasis = buyPrice.doubleValue() * 1000;
        return scale((annualRent / acquisitionBasis) * 100);
    }

    private BigDecimal scale(double value) {
        return BigDecimal.valueOf(value).setScale(2, RoundingMode.HALF_UP);
    }

    private double safe(BigDecimal value) {
        return value == null ? 0 : value.doubleValue();
    }

    private BigDecimal safeDecimal(BigDecimal value) {
        return value == null ? BigDecimal.ZERO : value;
    }

    private int safeInt(Integer value) {
        return value == null ? 0 : value;
    }

    private String safeString(String value) {
        return value == null ? "" : value;
    }

    private boolean matches(String actual, String requested) {
        return requested == null || requested.isBlank() || actual != null && actual.equalsIgnoreCase(requested.trim());
    }

    private double clamp(double value, double min, double max) {
        return Math.max(min, Math.min(max, value));
    }

    private double proximity(BigDecimal distance, double maxScore, double sweetSpotKm) {
        double value = safe(distance);
        if (value == 0) {
            return maxScore * 0.6;
        }
        return clamp(maxScore - ((value / sweetSpotKm) * (maxScore * 0.6)), 2, maxScore);
    }

    private double builderFactor(String builderActivity) {
        String normalized = safeString(builderActivity).toLowerCase(Locale.ENGLISH);
        return switch (normalized) {
            case "very high" -> 16;
            case "high" -> 10;
            case "low" -> -3;
            default -> 4;
        };
    }
}
