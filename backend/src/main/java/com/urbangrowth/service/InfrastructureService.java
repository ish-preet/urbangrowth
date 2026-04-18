package com.urbangrowth.service;

import com.opencsv.CSVReaderHeaderAware;
import com.urbangrowth.dto.AdminDtos;
import com.urbangrowth.model.InfrastructureProject;
import com.urbangrowth.repository.InfrastructureProjectRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.ResourceLoader;
import org.springframework.stereotype.Service;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.Reader;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.nio.charset.StandardCharsets;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class InfrastructureService {

    private final InfrastructureProjectRepository infrastructureProjectRepository;
    private final ResourceLoader resourceLoader;

    @Value("${app.infrastructure.feed-path:classpath:feeds/public-infrastructure-feed.csv}")
    private String feedPath;

    public List<AdminDtos.ProjectResponse> getProjects(String city) {
        return getProjectEntities(city).stream()
                .sorted(Comparator.comparing(this::impactWeight).reversed().thenComparing(InfrastructureProject::getCity))
                .map(this::toResponse)
                .toList();
    }

    public List<InfrastructureProject> getProjectEntities(String city) {
        if (city == null || city.isBlank()) {
            return infrastructureProjectRepository.findAll();
        }
        return infrastructureProjectRepository.findByCityIgnoreCase(city.trim());
    }

    public AdminDtos.ProjectResponse createProject(AdminDtos.ProjectRequest request) {
        InfrastructureProject existing = infrastructureProjectRepository
                .findByNameIgnoreCaseAndCityIgnoreCase(request.name(), request.city())
                .orElse(InfrastructureProject.builder().build());

        hydrateProject(existing, request);
        return toResponse(infrastructureProjectRepository.save(existing));
    }

    public AdminDtos.ProjectResponse updateProject(Long id, AdminDtos.ProjectRequest request) {
        InfrastructureProject project = infrastructureProjectRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Infrastructure project not found."));
        hydrateProject(project, request);
        return toResponse(infrastructureProjectRepository.save(project));
    }

    public int syncFromFeed() {
        Resource resource = resourceLoader.getResource(feedPath);
        if (!resource.exists()) {
            throw new IllegalStateException("Infrastructure feed not found at " + feedPath);
        }

        int processed = 0;

        try (Reader reader = new BufferedReader(new InputStreamReader(resource.getInputStream(), StandardCharsets.UTF_8));
             CSVReaderHeaderAware csv = new CSVReaderHeaderAware(reader)) {
            Map<String, String> row;
            while ((row = csv.readMap()) != null) {
                if (row.isEmpty()) {
                    continue;
                }
                String name = read(row, "name");
                String city = read(row, "city");
                if (name == null || city == null) {
                    continue;
                }

                InfrastructureProject project = infrastructureProjectRepository
                        .findByNameIgnoreCaseAndCityIgnoreCase(name, city)
                        .orElse(InfrastructureProject.builder().build());

                hydrateProject(project, new AdminDtos.ProjectRequest(
                        name,
                        read(row, "type", "project_type", "type"),
                        defaultString(read(row, "status"), "Planned"),
                        city,
                        read(row, "budget"),
                        read(row, "estimated_completion", "estimatedCompletion"),
                        defaultString(read(row, "impact_level", "impactLevel"), "Medium"),
                        read(row, "description"),
                        read(row, "source_name", "sourceName"),
                        read(row, "source_url", "sourceUrl")
                ));

                infrastructureProjectRepository.save(project);
                processed++;
            }
        } catch (Exception exception) {
            throw new IllegalStateException("Failed to sync infrastructure feed.", exception);
        }

        return processed;
    }

    public double impactWeight(InfrastructureProject project) {
        String impactLevel = project.getImpactLevel() == null ? "" : project.getImpactLevel().toLowerCase(Locale.ENGLISH);
        return switch (impactLevel) {
            case "very high" -> 95;
            case "high" -> 76;
            case "low" -> 36;
            default -> 56;
        };
    }

    private void hydrateProject(InfrastructureProject project, AdminDtos.ProjectRequest request) {
        project.setName(request.name().trim());
        project.setType(request.type().trim());
        project.setStatus(request.status().trim());
        project.setCity(request.city().trim());
        project.setBudget(blankToNull(request.budget()));
        project.setEstimatedCompletion(blankToNull(request.estimatedCompletion()));
        project.setImpactLevel(blankToNull(request.impactLevel()));
        project.setDescription(blankToNull(request.description()));
        project.setSourceName(blankToNull(request.sourceName()));
        project.setSourceUrl(blankToNull(request.sourceUrl()));
    }

    private AdminDtos.ProjectResponse toResponse(InfrastructureProject project) {
        return new AdminDtos.ProjectResponse(
                project.getId(),
                project.getName(),
                project.getType(),
                project.getStatus(),
                project.getCity(),
                project.getBudget(),
                project.getEstimatedCompletion(),
                project.getImpactLevel(),
                project.getDescription(),
                project.getSourceName(),
                project.getSourceUrl(),
                BigDecimal.valueOf(impactWeight(project)).setScale(2, RoundingMode.HALF_UP)
        );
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

    private String defaultString(String value, String fallback) {
        return value == null || value.isBlank() ? fallback : value;
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
