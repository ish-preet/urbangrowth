package com.urbangrowth.service;

import com.urbangrowth.dto.AdminDtos;
import com.urbangrowth.model.Prediction;
import com.urbangrowth.model.Zone;
import com.urbangrowth.repository.PredictionRepository;
import com.urbangrowth.repository.ZoneRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MlService {

    private final ZoneRepository zoneRepository;
    private final PredictionRepository predictionRepository;
    private final PredictionHeuristics predictionHeuristics;
    private final RestClient.Builder restClientBuilder;

    @Value("${app.ml-service.url:http://localhost:8000}")
    private String mlServiceUrl;

    public void applyHeuristicBaseline(List<Zone> zones, String modelVersion) {
        applyPredictions(zones, zones.stream()
                .map(zone -> {
                    PredictionHeuristics.Projection projection = predictionHeuristics.project(zone);
                    return new PredictionPayload(
                            zone.getId(),
                            projection.growthScore(),
                            projection.riskScore(),
                            projection.classification(),
                            projection.forecast24m(),
                            projection.forecast60m(),
                            projection.confidence()
                    );
                })
                .toList(), modelVersion);
    }

    public String scoreZones(List<Zone> zones) {
        if (zones == null || zones.isEmpty()) {
            return "no-zones";
        }

        try {
            BatchPredictResponse response = restClient().post()
                    .uri("/predict/batch")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(new BatchPredictRequest(zones.stream().map(this::toFeaturePayload).toList()))
                    .retrieve()
                    .body(BatchPredictResponse.class);

            if (response == null || response.predictions() == null || response.predictions().isEmpty()) {
                throw new IllegalStateException("ML service returned an empty prediction batch.");
            }

            applyPredictions(zones, response.predictions(), response.modelVersion());
            return response.modelVersion();
        } catch (Exception exception) {
            applyPredictions(zones, zones.stream()
                    .map(zone -> {
                        PredictionHeuristics.Projection projection = predictionHeuristics.project(zone);
                        return new PredictionPayload(
                                zone.getId(),
                                projection.growthScore(),
                                projection.riskScore(),
                                projection.classification(),
                                projection.forecast24m(),
                                projection.forecast60m(),
                                projection.confidence()
                        );
                    })
                    .toList(), "heuristic-v1");
            return "heuristic-v1";
        }
    }

    public AdminDtos.TriggerResponse retrainAndRescoreAll() {
        List<Zone> zones = zoneRepository.findAll();
        if (zones.isEmpty()) {
            return new AdminDtos.TriggerResponse("SKIPPED", "No zones are available for retraining.", null);
        }

        String modelVersion = "heuristic-v1";
        try {
            TrainResponse response = restClient().post()
                    .uri("/train")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(new TrainRequest(zones.stream().map(this::toFeaturePayload).toList()))
                    .retrieve()
                    .body(TrainResponse.class);

            if (response != null && response.modelVersion() != null) {
                modelVersion = response.modelVersion();
            }
        } catch (Exception ignored) {
            modelVersion = "heuristic-v1";
        }

        modelVersion = scoreZones(zones);
        return new AdminDtos.TriggerResponse(
                "SUCCESS",
                "Scored " + zones.size() + " zones using " + modelVersion + ".",
                modelVersion
        );
    }

    public Map<String, Object> remoteStatus() {
        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> response = restClient().get()
                    .uri("/model/status")
                    .retrieve()
                    .body(Map.class);
            return response == null ? Map.of("status", "unknown") : response;
        } catch (Exception exception) {
            return Map.of("status", "offline");
        }
    }

    private RestClient restClient() {
        return restClientBuilder.baseUrl(mlServiceUrl).build();
    }

    private void applyPredictions(List<Zone> zones, List<PredictionPayload> predictions, String modelVersion) {
        Map<String, PredictionPayload> byZoneId = predictions.stream()
                .filter(payload -> payload.zoneId() != null)
                .collect(Collectors.toMap(PredictionPayload::zoneId, payload -> payload, (left, right) -> right, HashMap::new));

        List<Prediction> history = zones.stream()
                .map(zone -> {
                    PredictionPayload payload = byZoneId.get(zone.getId());
                    if (payload == null) {
                        PredictionHeuristics.Projection projection = predictionHeuristics.project(zone);
                        payload = new PredictionPayload(
                                zone.getId(),
                                projection.growthScore(),
                                projection.riskScore(),
                                projection.classification(),
                                projection.forecast24m(),
                                projection.forecast60m(),
                                projection.confidence()
                        );
                    }

                    zone.setGrowthScore(payload.growthScore());
                    zone.setRiskScore(payload.riskScore());
                    zone.setClassification(payload.classification());
                    zone.setForecast24m(payload.forecast24m());
                    zone.setForecast60m(payload.forecast60m());
                    zone.setLastScoredAt(LocalDateTime.now());

                    return Prediction.builder()
                            .zone(zone)
                            .modelVersion(modelVersion)
                            .growthScore(payload.growthScore())
                            .riskScore(payload.riskScore())
                            .classification(payload.classification())
                            .forecast24m(payload.forecast24m())
                            .forecast60m(payload.forecast60m())
                            .confidence(payload.confidence())
                            .featuresUsed("buyPrice,rentPrice,priceTrend12m,priceTrend24m,rentalYield,distanceMetro,distanceAirport,distanceHighway,newRoadScore,infraScore,listings,demandScore")
                            .predictedAt(LocalDateTime.now())
                            .build();
                })
                .filter(Objects::nonNull)
                .toList();

        zoneRepository.saveAll(zones);
        predictionRepository.saveAll(history);
    }

    private FeaturePayload toFeaturePayload(Zone zone) {
        return new FeaturePayload(
                zone.getId(),
                zone.getBuyPrice(),
                zone.getRentPrice(),
                zone.getListings(),
                zone.getUnderConstruction(),
                zone.getReadyToMove(),
                zone.getDistanceMetro(),
                zone.getDistanceAirport(),
                zone.getDistanceHighway(),
                zone.getPriceTrend12m(),
                zone.getPriceTrend24m(),
                zone.getRentalYield(),
                zone.getNewRoadScore(),
                zone.getInfraScore(),
                zone.getDemandScore(),
                zone.getGrowthScore()
        );
    }

    private record FeaturePayload(
            String zoneId,
            BigDecimal buyPrice,
            BigDecimal rentPrice,
            Integer listings,
            Integer underConstruction,
            Integer readyToMove,
            BigDecimal distanceMetro,
            BigDecimal distanceAirport,
            BigDecimal distanceHighway,
            BigDecimal priceTrend12m,
            BigDecimal priceTrend24m,
            BigDecimal rentalYield,
            BigDecimal newRoadScore,
            BigDecimal infraScore,
            Integer demandScore,
            BigDecimal targetGrowthScore
    ) {
    }

    private record BatchPredictRequest(List<FeaturePayload> zones) {
    }

    private record BatchPredictResponse(String modelVersion, List<PredictionPayload> predictions) {
    }

    private record TrainRequest(List<FeaturePayload> samples) {
    }

    private record TrainResponse(String modelVersion, Double mae, Double r2) {
    }

    private record PredictionPayload(
            String zoneId,
            BigDecimal growthScore,
            BigDecimal riskScore,
            String classification,
            BigDecimal forecast24m,
            BigDecimal forecast60m,
            BigDecimal confidence
    ) {
    }
}
