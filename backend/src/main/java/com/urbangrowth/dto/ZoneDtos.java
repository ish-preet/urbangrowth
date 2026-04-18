package com.urbangrowth.dto;

import java.math.BigDecimal;
import java.util.List;

public final class ZoneDtos {
    private ZoneDtos() {
    }

    public record ZoneSummary(
            String id,
            String city,
            String area,
            String propertyType,
            BigDecimal buyPrice,
            BigDecimal rentPrice,
            BigDecimal growthScore,
            BigDecimal riskScore,
            BigDecimal rentalYield,
            BigDecimal forecast24m,
            BigDecimal forecast60m,
            BigDecimal latitude,
            BigDecimal longitude,
            BigDecimal distanceMetro,
            BigDecimal distanceAirport,
            BigDecimal distanceHighway,
            BigDecimal priceTrend12m,
            BigDecimal priceTrend24m,
            BigDecimal infraScore,
            BigDecimal newRoadScore,
            Integer listings,
            Integer demandScore,
            String classification,
            String insight
    ) {
    }

    public record ZoneDetail(
            ZoneSummary zone,
            List<AdminDtos.ProjectResponse> impactingProjects,
            List<PredictionPoint> predictionHistory
    ) {
    }

    public record PredictionPoint(
            String modelVersion,
            BigDecimal growthScore,
            BigDecimal riskScore,
            String classification,
            BigDecimal forecast24m,
            BigDecimal forecast60m,
            BigDecimal confidence,
            String predictedAt
    ) {
    }

    public record CityListResponse(List<String> cities) {
    }
}
