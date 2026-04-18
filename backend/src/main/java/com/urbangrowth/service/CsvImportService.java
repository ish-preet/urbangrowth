package com.urbangrowth.service;

import com.opencsv.CSVReaderHeaderAware;
import com.urbangrowth.dto.AdminDtos;
import com.urbangrowth.model.CsvUpload;
import com.urbangrowth.model.User;
import com.urbangrowth.model.Zone;
import com.urbangrowth.repository.CsvUploadRepository;
import com.urbangrowth.repository.UserRepository;
import com.urbangrowth.repository.ZoneRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.Reader;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class CsvImportService {

    private final CsvUploadRepository csvUploadRepository;
    private final UserRepository userRepository;
    private final ZoneRepository zoneRepository;
    private final ZoneService zoneService;
    private final MlService mlService;

    public AdminDtos.CsvImportResponse importZones(MultipartFile file, String username) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Please upload a non-empty CSV file.");
        }

        User user = userRepository.findByUsernameIgnoreCase(username).orElse(null);
        CsvUpload upload = csvUploadRepository.save(CsvUpload.builder()
                .user(user)
                .filename(file.getOriginalFilename() == null ? "zones.csv" : file.getOriginalFilename())
                .status("PROCESSING")
                .build());

        int created = 0;
        int updated = 0;
        int processed = 0;
        List<String> warnings = new ArrayList<>();
        List<Zone> touchedZones = new ArrayList<>();

        log.info("Starting CSV import for file: {}", upload.getFilename());

        try (Reader reader = new BufferedReader(new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8));
             CSVReaderHeaderAware csv = new CSVReaderHeaderAware(reader)) {
            Map<String, String> row;
            int lineNumber = 1;
            while ((row = csv.readMap()) != null) {
                lineNumber++;
                if (row.isEmpty()) {
                    continue;
                }

                String city = read(row, "city", "town", "location");
                String area = read(row, "area", "zone", "locality", "neighborhood", "address");

                // If missing, use defaults instead of skipping
                if (city == null) city = "Generic";
                if (area == null) area = "Area-" + lineNumber;

                Zone zone = zoneRepository.findByCityIgnoreCaseAndAreaIgnoreCase(city, area)
                        .orElse(Zone.builder().city(city).area(area).build());
                
                boolean isNew = zone.getId() == null;

                hydrateZone(zone, row, file.getOriginalFilename());
                zoneRepository.save(zone);
                touchedZones.add(zone);
                processed++;
                if (isNew) {
                    created++;
                } else {
                    updated++;
                }
            }

            log.info("Processed {} rows ({} created, {} updated). Refreshing metrics...", processed, created, updated);
            zoneService.refreshDerivedMetrics();
            if (!touchedZones.isEmpty()) {
                mlService.scoreZones(touchedZones);
            }

            upload.setRowsImported(processed);
            upload.setStatus("COMPLETED");
            csvUploadRepository.save(upload);
        } catch (Exception exception) {
            log.error("CSV import failed: ", exception);
            upload.setStatus("FAILED");
            upload.setErrorMessage(exception.getMessage());
            csvUploadRepository.save(upload);
            throw new IllegalStateException("Failed to import CSV: " + exception.getMessage(), exception);
        }

        return new AdminDtos.CsvImportResponse(
                upload.getId(),
                upload.getFilename(),
                processed,
                created,
                updated,
                upload.getStatus(),
                warnings
        );
    }

    private void hydrateZone(Zone zone, Map<String, String> row, String sourceFilename) {
        zone.setLatitude(readDecimal(row, "latitude", "lat", "LATITUDE"));
        zone.setLongitude(readDecimal(row, "longitude", "lng", "lon", "LONGITUDE"));
        zone.setPropertyType(defaultString(read(row, "property_type", "propertyType", "type", "House age"), zone.getPropertyType(), "Apartment"));
        
        // Match the Real_estate.csv headers
        zone.setBuyPrice(readDecimal(row, "buy_price", "buyPrice", "avg_buy_price", "price_per_sqft", "house price of unit area", "Price"));
        zone.setRentPrice(defaultDecimal(
                readDecimal(row, "rent_price", "rentPrice", "avg_rent"),
                zone.getRentPrice(),
                zone.getBuyPrice() == null ? null : zone.getBuyPrice().multiply(BigDecimal.valueOf(2.8))
        ));
        
        zone.setListings(readInteger(row, "listings", "listing_density", "listings_count", "Number of convenience stores"));
        zone.setUnderConstruction(readInteger(row, "under_construction", "underConstruction"));
        zone.setReadyToMove(readInteger(row, "ready_to_move", "readyToMove"));
        zone.setBuilderActivity(defaultString(read(row, "builder_activity", "builderActivity"), zone.getBuilderActivity(), "Medium"));
        zone.setDemandScore(readInteger(row, "demand_score", "demandScore", "search_demand"));
        zone.setPriceTrend12m(readDecimal(row, "price_trend_12m", "priceTrend12m"));
        zone.setPriceTrend24m(readDecimal(row, "price_trend_24m", "priceTrend24m"));
        
        zone.setDistanceMetro(readDecimal(row, "distance_metro", "distanceMetro", "distance to the nearest mrt station", "MRT Distance"));
        zone.setDistanceAirport(readDecimal(row, "distance_airport", "distanceAirport"));
        zone.setDistanceHighway(readDecimal(row, "distance_highway", "distanceHighway"));
        zone.setNewRoadScore(readDecimal(row, "new_road_score", "newRoadScore"));
        zone.setInfraScore(readDecimal(row, "infra_score", "infraScore"));
        zone.setDataSource(sourceFilename == null ? "uploaded-csv" : sourceFilename);
    }

    private String read(Map<String, String> row, String... keys) {
        for (String key : keys) {
            for (Map.Entry<String, String> entry : row.entrySet()) {
                if (entry.getKey() != null && entry.getKey().trim().equalsIgnoreCase(key)) {
                    String value = entry.getValue();
                    if (value != null && !value.isBlank()) {
                        return value.trim();
                    }
                }
            }
        }
        return null;
    }

    private BigDecimal readDecimal(Map<String, String> row, String... keys) {
        String value = read(row, keys);
        if (value == null) {
            return null;
        }
        try {
            return new BigDecimal(value.replace(",", ""));
        } catch (NumberFormatException ignored) {
            return null;
        }
    }

    private Integer readInteger(Map<String, String> row, String... keys) {
        String value = read(row, keys);
        if (value == null) {
            return null;
        }
        try {
            return Integer.parseInt(value.trim());
        } catch (NumberFormatException ignored) {
            try {
                return (int) Math.round(Double.parseDouble(value.trim()));
            } catch (NumberFormatException nested) {
                return null;
            }
        }
    }

    private String defaultString(String input, String existing, String fallback) {
        if (input != null && !input.isBlank()) {
            return input.trim();
        }
        if (existing != null && !existing.isBlank()) {
            return existing;
        }
        return fallback;
    }

    private BigDecimal defaultDecimal(BigDecimal input, BigDecimal existing, BigDecimal fallback) {
        if (input != null) {
            return input;
        }
        if (existing != null) {
            return existing;
        }
        return fallback;
    }
}
