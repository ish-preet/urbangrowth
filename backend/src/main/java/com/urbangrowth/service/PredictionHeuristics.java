package com.urbangrowth.service;

import com.urbangrowth.model.Zone;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Component
public class PredictionHeuristics {

    public Projection project(Zone zone) {
        double rentalYield = safe(zone.getRentalYield());
        if (rentalYield == 0 && zone.getBuyPrice() != null && zone.getRentPrice() != null
                && zone.getBuyPrice().doubleValue() > 0) {
            rentalYield = ((zone.getRentPrice().doubleValue() * 12.0) / (zone.getBuyPrice().doubleValue() * 1000.0)) * 100.0;
        }

        double priceMomentum = (safe(zone.getPriceTrend12m()) * 0.65) + (safe(zone.getPriceTrend24m()) * 0.35);
        double demand = safeInt(zone.getDemandScore());
        double infra = safe(zone.getInfraScore());
        double newRoad = safe(zone.getNewRoadScore());
        double listingPenalty = Math.max(0, safeInt(zone.getListings()) - 80) / 5.0;
        double transitScore = distanceScore(zone.getDistanceMetro(), 18, 4.5)
                + distanceScore(zone.getDistanceAirport(), 8, 26)
                + distanceScore(zone.getDistanceHighway(), 12, 3.5);
        double builderScore = switch (safeString(zone.getBuilderActivity()).toLowerCase()) {
            case "very high" -> 12;
            case "high" -> 8;
            case "low" -> -2;
            default -> 4;
        };
        double phaseBoost = safeInt(zone.getUnderConstruction()) > safeInt(zone.getReadyToMove()) ? 4.5 : 1.5;
        double yieldScore = Math.min(26, rentalYield * 4.8);

        double growthScore = 24
                + (priceMomentum * 1.35)
                + (demand * 0.20)
                + (infra * 0.17)
                + (newRoad * 0.12)
                + transitScore
                + builderScore
                + phaseBoost
                + yieldScore
                - listingPenalty;

        growthScore = clamp(growthScore, 38, 96);

        double riskScore = 82
                - (priceMomentum * 0.9)
                - (demand * 0.18)
                - (infra * 0.22)
                - (yieldScore * 0.8)
                + listingPenalty
                + (safe(zone.getDistanceMetro()) > 4 ? 5 : 0)
                + (safe(zone.getDistanceAirport()) > 24 ? 4 : 0);
        riskScore = clamp(riskScore, 14, 88);

        String classification = growthScore >= 85
                ? "Hot"
                : growthScore >= 75
                ? "Warm"
                : growthScore >= 60
                ? "Stable"
                : "Risky";

        double forecast24m = clamp(((growthScore - 52) / 2.55) + (priceMomentum * 0.45), -4, 24);
        double forecast60m = clamp((forecast24m * 2.4) + (infra * 0.12), -6, 58);

        double confidence = clamp(0.72 + ((infra + demand) / 420.0) + (priceMomentum / 300.0), 0.72, 0.94);

        return new Projection(
                scale(growthScore),
                scale(riskScore),
                classification,
                scale(forecast24m),
                scale(forecast60m),
                BigDecimal.valueOf(confidence).setScale(2, RoundingMode.HALF_UP)
        );
    }

    public record Projection(
            BigDecimal growthScore,
            BigDecimal riskScore,
            String classification,
            BigDecimal forecast24m,
            BigDecimal forecast60m,
            BigDecimal confidence
    ) {
    }

    private double distanceScore(BigDecimal distance, double maxScore, double bestDistance) {
        double value = safe(distance);
        if (value == 0) {
            return maxScore * 0.6;
        }
        double score = maxScore - (value / bestDistance) * (maxScore * 0.65);
        return clamp(score, 1, maxScore);
    }

    private BigDecimal scale(double value) {
        return BigDecimal.valueOf(value).setScale(2, RoundingMode.HALF_UP);
    }

    private double safe(BigDecimal value) {
        return value == null ? 0.0 : value.doubleValue();
    }

    private int safeInt(Integer value) {
        return value == null ? 0 : value;
    }

    private double clamp(double value, double min, double max) {
        return Math.max(min, Math.min(max, value));
    }

    private String safeString(String value) {
        return value == null ? "" : value;
    }
}
