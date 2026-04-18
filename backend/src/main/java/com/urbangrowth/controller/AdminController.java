package com.urbangrowth.controller;

import com.urbangrowth.dto.AdminDtos;
import com.urbangrowth.model.CsvUpload;
import com.urbangrowth.model.JobRun;
import com.urbangrowth.repository.CsvUploadRepository;
import com.urbangrowth.repository.JobRunRepository;
import com.urbangrowth.repository.InfrastructureProjectRepository;
import com.urbangrowth.repository.ZoneRepository;
import com.urbangrowth.service.CsvImportService;
import com.urbangrowth.service.InfrastructureService;
import com.urbangrowth.service.SchedulerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.format.DateTimeFormatter;
import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private static final DateTimeFormatter ISO = DateTimeFormatter.ISO_LOCAL_DATE_TIME;

    private final CsvImportService csvImportService;
    private final InfrastructureService infrastructureService;
    private final SchedulerService schedulerService;
    private final ZoneRepository zoneRepository;
    private final InfrastructureProjectRepository infrastructureProjectRepository;
    private final CsvUploadRepository csvUploadRepository;
    private final JobRunRepository jobRunRepository;

    @GetMapping("/overview")
    public ResponseEntity<AdminDtos.AdminOverviewResponse> overview() {
        return ResponseEntity.ok(new AdminDtos.AdminOverviewResponse(
                zoneRepository.count(),
                infrastructureProjectRepository.count(),
                csvUploadRepository.count(),
                jobRunRepository.count(),
                toUploadResponses(csvUploadRepository.findTop10ByOrderByUploadedAtDesc()),
                toJobResponses(jobRunRepository.findTop10ByOrderByStartedAtDesc())
        ));
    }

    @GetMapping("/uploads")
    public ResponseEntity<List<AdminDtos.UploadResponse>> uploads() {
        return ResponseEntity.ok(toUploadResponses(csvUploadRepository.findTop10ByOrderByUploadedAtDesc()));
    }

    @GetMapping("/jobs")
    public ResponseEntity<List<AdminDtos.JobResponse>> jobs() {
        return ResponseEntity.ok(toJobResponses(jobRunRepository.findTop10ByOrderByStartedAtDesc()));
    }

    @PostMapping("/imports/zones")
    public ResponseEntity<AdminDtos.CsvImportResponse> importZones(
            @RequestPart("file") MultipartFile file,
            Authentication authentication
    ) {
        return ResponseEntity.ok(csvImportService.importZones(file, authentication.getName()));
    }

    @PostMapping("/projects")
    public ResponseEntity<AdminDtos.ProjectResponse> createProject(
            @Valid @RequestBody AdminDtos.ProjectRequest request
    ) {
        return ResponseEntity.ok(infrastructureService.createProject(request));
    }

    @PutMapping("/projects/{id}")
    public ResponseEntity<AdminDtos.ProjectResponse> updateProject(
            @PathVariable String id,
            @Valid @RequestBody AdminDtos.ProjectRequest request
    ) {
        return ResponseEntity.ok(infrastructureService.updateProject(id, request));
    }

    @PostMapping("/etl/run")
    public ResponseEntity<AdminDtos.TriggerResponse> runEtl() {
        return ResponseEntity.ok(schedulerService.runDailyEtl());
    }

    @PostMapping("/ml/retrain")
    public ResponseEntity<AdminDtos.TriggerResponse> retrain() {
        return ResponseEntity.ok(schedulerService.retrainModels());
    }

    @PostMapping("/cache/refresh")
    public ResponseEntity<AdminDtos.TriggerResponse> refreshCache() {
        return ResponseEntity.ok(schedulerService.refreshCache());
    }

    private List<AdminDtos.UploadResponse> toUploadResponses(List<CsvUpload> uploads) {
        return uploads.stream()
                .map(upload -> new AdminDtos.UploadResponse(
                        upload.getId(),
                        upload.getFilename(),
                        upload.getRowsImported(),
                        upload.getStatus(),
                        upload.getErrorMessage(),
                        upload.getUploadedAt() == null ? null : upload.getUploadedAt().format(ISO)
                ))
                .toList();
    }

    private List<AdminDtos.JobResponse> toJobResponses(List<JobRun> jobRuns) {
        return jobRuns.stream()
                .map(job -> new AdminDtos.JobResponse(
                        job.getId(),
                        job.getJobName(),
                        job.getStatus(),
                        job.getDetails(),
                        job.getStartedAt() == null ? null : job.getStartedAt().format(ISO),
                        job.getFinishedAt() == null ? null : job.getFinishedAt().format(ISO)
                ))
                .toList();
    }
}
