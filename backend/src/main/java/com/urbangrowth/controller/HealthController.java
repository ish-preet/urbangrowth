package com.urbangrowth.controller;

import com.urbangrowth.repository.InfrastructureProjectRepository;
import com.urbangrowth.repository.PredictionRepository;
import com.urbangrowth.repository.ZoneRepository;
import com.urbangrowth.service.MlService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/health")
@RequiredArgsConstructor
public class HealthController {

    private final ZoneRepository zoneRepository;
    private final InfrastructureProjectRepository infrastructureProjectRepository;
    private final PredictionRepository predictionRepository;
    private final MlService mlService;

    @GetMapping
    public ResponseEntity<Map<String, Object>> health() {
        return ResponseEntity.ok(Map.of(
                "status", "UP",
                "zones", zoneRepository.count(),
                "projects", infrastructureProjectRepository.count(),
                "predictions", predictionRepository.count(),
                "ml", mlService.remoteStatus()
        ));
    }
}
