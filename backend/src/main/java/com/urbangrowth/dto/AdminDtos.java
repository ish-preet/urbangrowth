package com.urbangrowth.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.List;

public final class AdminDtos {
    private AdminDtos() {
    }

    public record CsvImportResponse(
            String uploadId,
            String filename,
            int rowsProcessed,
            int created,
            int updated,
            String status,
            List<String> warnings
    ) {
    }

    public record ProjectRequest(
            @NotBlank @Size(max = 200) String name,
            @NotBlank @Size(max = 50) String type,
            @NotBlank @Size(max = 30) String status,
            @NotBlank @Size(max = 50) String city,
            @Size(max = 50) String budget,
            @Size(max = 20) String estimatedCompletion,
            @Size(max = 20) String impactLevel,
            String description,
            @Size(max = 120) String sourceName,
            @Size(max = 255) String sourceUrl
    ) {
    }

    public record ProjectResponse(
            String id,
            String name,
            String type,
            String status,
            String city,
            String budget,
            String estimatedCompletion,
            String impactLevel,
            String description,
            String sourceName,
            String sourceUrl,
            BigDecimal impactScore
    ) {
    }

    public record UploadResponse(
            String id,
            String filename,
            Integer rowsImported,
            String status,
            String errorMessage,
            String uploadedAt
    ) {
    }

    public record JobResponse(
            String id,
            String jobName,
            String status,
            String details,
            String startedAt,
            String finishedAt
    ) {
    }

    public record AdminOverviewResponse(
            long zoneCount,
            long projectCount,
            long uploadCount,
            long jobCount,
            List<UploadResponse> recentUploads,
            List<JobResponse> recentJobs
    ) {
    }

    public record TriggerResponse(
            String status,
            String message,
            String modelVersion
    ) {
    }
}
