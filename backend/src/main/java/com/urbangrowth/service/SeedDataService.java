package com.urbangrowth.service;

import com.opencsv.CSVReaderHeaderAware;
import com.urbangrowth.model.Zone;
import com.urbangrowth.model.User;
import com.urbangrowth.repository.InfrastructureProjectRepository;
import com.urbangrowth.repository.PredictionRepository;
import com.urbangrowth.repository.UserRepository;
import com.urbangrowth.repository.ZoneRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.core.io.ClassPathResource;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.boot.context.event.ApplicationReadyEvent;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.Reader;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.Map;

@Component
@RequiredArgsConstructor
@Slf4j
public class SeedDataService {

    private final UserRepository userRepository;
    private final ZoneRepository zoneRepository;
    private final InfrastructureProjectRepository infrastructureProjectRepository;
    private final PredictionRepository predictionRepository;
    private final PasswordEncoder passwordEncoder;
    private final InfrastructureService infrastructureService;
    private final ZoneService zoneService;
    private final MlService mlService;

    @EventListener(ApplicationReadyEvent.class)
    public void seedIfNeeded() {
        log.info("Checking data seed status...");
        seedUsers();

        if (infrastructureProjectRepository.count() == 0) {
            log.info("Seeding infrastructure projects...");
            infrastructureService.syncFromFeed();
        }

        if (zoneRepository.count() == 0) {
            log.info("Seeding zones from CSV...");
            loadSeedZones();
        }

        zoneService.refreshDerivedMetrics();

        if (predictionRepository.count() == 0 && zoneRepository.count() > 0) {
            log.info("Generating heuristic base predictions...");
            mlService.applyHeuristicBaseline(zoneRepository.findAll(), "bootstrap-v1");
        }
        log.info("Seeding process complete. Current stats: {} zones, {} users.", zoneRepository.count(), userRepository.count());
    }

    private void seedUsers() {
        if (!userRepository.existsByUsernameIgnoreCase("admin")) {
            userRepository.save(User.builder()
                    .username("admin")
                    .email("admin@urbangrowth.in")
                    .fullName("Urban Growth Admin")
                    .organization("UrbanGrowth Labs")
                    .role("ADMIN")
                    .passwordHash(passwordEncoder.encode("admin123"))
                    .build());
            log.info("Created default admin user.");
        }

        if (!userRepository.existsByUsernameIgnoreCase("investor")) {
            userRepository.save(User.builder()
                    .username("investor")
                    .email("investor@urbangrowth.in")
                    .fullName("Demo Investor")
                    .organization("Capital Desk")
                    .role("INVESTOR")
                    .passwordHash(passwordEncoder.encode("investor123"))
                    .build());
            log.info("Created default investor user.");
        }
    }

    private void loadSeedZones() {
        ClassPathResource resource = new ClassPathResource("seed-zones.csv");
        if (!resource.exists()) {
            log.warn("Seed zone file 'seed-zones.csv' is missing from classpath.");
            return;
        }

        try (Reader reader = new BufferedReader(new InputStreamReader(resource.getInputStream(), StandardCharsets.UTF_8));
             CSVReaderHeaderAware csv = new CSVReaderHeaderAware(reader)) {
            Map<String, String> row;
            int count = 0;
            while ((row = csv.readMap()) != null) {
                Zone zone = Zone.builder()
                        .city(row.get("city"))
                        .area(row.get("area"))
                        .latitude(new BigDecimal(row.get("latitude")))
                        .longitude(new BigDecimal(row.get("longitude")))
                        .propertyType(row.get("property_type"))
                        .buyPrice(new BigDecimal(row.get("buy_price")))
                        .rentPrice(new BigDecimal(row.get("rent_price")))
                        .listings(Integer.parseInt(row.get("listings")))
                        .underConstruction(Integer.parseInt(row.get("under_construction")))
                        .readyToMove(Integer.parseInt(row.get("ready_to_move")))
                        .builderActivity(row.get("builder_activity"))
                        .demandScore(Integer.parseInt(row.get("demand_score")))
                        .priceTrend12m(new BigDecimal(row.get("price_trend_12m")))
                        .priceTrend24m(new BigDecimal(row.get("price_trend_24m")))
                        .distanceMetro(new BigDecimal(row.get("distance_metro")))
                        .distanceAirport(new BigDecimal(row.get("distance_airport")))
                        .distanceHighway(new BigDecimal(row.get("distance_highway")))
                        .dataSource(row.getOrDefault("data_source", "seed-zones"))
                        .build();
                zoneRepository.save(zone);
                count++;
            }
            log.info("Successfully imported {} zones from seed CSV.", count);
        } catch (Exception exception) {
            log.error("Failed to seed default zones: ", exception);
        }
    }
}
