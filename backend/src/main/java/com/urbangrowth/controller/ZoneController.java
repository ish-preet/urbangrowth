package com.urbangrowth.controller;

import com.urbangrowth.dto.ZoneDtos;
import com.urbangrowth.service.ZoneService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/zones")
@RequiredArgsConstructor
public class ZoneController {

    private final ZoneService zoneService;

    @GetMapping
    public ResponseEntity<List<ZoneDtos.ZoneSummary>> getZones(
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String classification,
            @RequestParam(required = false) String propertyType,
            @RequestParam(required = false) BigDecimal minGrowthScore,
            @RequestParam(required = false) BigDecimal maxBuyPrice,
            @RequestParam(required = false) String search
    ) {
        return ResponseEntity.ok(zoneService.getZones(city, classification, propertyType, minGrowthScore, maxBuyPrice, search));
    }

    @GetMapping("/cities")
    public ResponseEntity<ZoneDtos.CityListResponse> getSupportedCities() {
        return ResponseEntity.ok(new ZoneDtos.CityListResponse(zoneService.getCities()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ZoneDtos.ZoneDetail> getZone(@PathVariable String id) {
        return ResponseEntity.ok(zoneService.getZone(id));
    }
}
