package com.urbangrowth.dto;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public final class DashboardDtos {
    private DashboardDtos() {
    }

    public record Overview(
            long zonesTracked,
            long infrastructureProjects,
            BigDecimal averageGrowthScore,
            BigDecimal averageRentalYield,
            BigDecimal averageRiskScore,
            long hotZones
    ) {
    }

    public record MetricCard(
            String label,
            String value,
            String helper,
            String tone
    ) {
    }

    public record CityPerformance(
            String city,
            BigDecimal avgGrowthScore,
            BigDecimal avgRentalYield,
            BigDecimal avgRiskScore,
            BigDecimal avgBuyPrice,
            long zones
    ) {
    }

    public record RiskAnalysis(
            long highRiskZones,
            long mediumRiskZones,
            long lowRiskZones,
            BigDecimal averageRiskScore,
            List<ZoneDtos.ZoneSummary> watchlist
    ) {
    }

    public record DashboardResponse(
            Overview overview,
            List<MetricCard> metricCards,
            List<ZoneDtos.ZoneSummary> topGrowthZones,
            List<ZoneDtos.ZoneSummary> undervaluedAreas,
            List<ZoneDtos.ZoneSummary> rentalYieldLeaders,
            List<ZoneDtos.ZoneSummary> infrastructureImpactZones,
            RiskAnalysis riskAnalysis,
            List<CityPerformance> cityPerformance,
            List<Map<String, Object>> trendSeries,
            List<AdminDtos.ProjectResponse> infrastructurePipeline,
            List<String> supportedCities,
            String generatedAt
    ) {
    }
}
