package com.urbangrowth.service;

import com.urbangrowth.dto.AdminDtos;
import com.urbangrowth.model.JobRun;
import com.urbangrowth.model.Zone;
import com.urbangrowth.repository.JobRunRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.concurrent.atomic.AtomicReference;

@Service
@RequiredArgsConstructor
public class SchedulerService {

    private final JobRunRepository jobRunRepository;
    private final InfrastructureService infrastructureService;
    private final ZoneService zoneService;
    private final MlService mlService;
    private final DashboardService dashboardService;

    @Value("${app.jobs.daily-etl-cron}")
    private String dailyEtlCron;

    @Value("${app.jobs.weekly-retrain-cron}")
    private String weeklyRetrainCron;

    @Value("${app.jobs.cache-refresh-cron}")
    private String cacheRefreshCron;

    @Scheduled(cron = "${app.jobs.daily-etl-cron}")
    public void runDailyEtlScheduled() {
        runDailyEtl();
    }

    @Scheduled(cron = "${app.jobs.weekly-retrain-cron}")
    public void runWeeklyRetrainScheduled() {
        retrainModels();
    }

    @Scheduled(cron = "${app.jobs.cache-refresh-cron}")
    public void refreshDashboardCacheScheduled() {
        refreshCache();
    }

    public AdminDtos.TriggerResponse runDailyEtl() {
        AtomicReference<AdminDtos.TriggerResponse> responseRef = new AtomicReference<>();
        execute("daily-etl", () -> {
            int syncedProjects = infrastructureService.syncFromFeed();
            List<Zone> refreshedZones = zoneService.refreshDerivedMetrics();
            String modelVersion = mlService.scoreZones(refreshedZones);
            dashboardService.refreshAllCaches();
            responseRef.set(new AdminDtos.TriggerResponse(
                    "SUCCESS",
                    "Daily ETL synced " + syncedProjects + " projects and refreshed " + refreshedZones.size() + " zones.",
                    modelVersion
            ));
            return responseRef.get().message();
        });
        return responseRef.get();
    }

    public AdminDtos.TriggerResponse retrainModels() {
        AtomicReference<AdminDtos.TriggerResponse> responseRef = new AtomicReference<>();
        execute("weekly-ml-retrain", () -> {
            AdminDtos.TriggerResponse response = mlService.retrainAndRescoreAll();
            dashboardService.refreshAllCaches();
            responseRef.set(response);
            return response.message();
        });
        return responseRef.get();
    }

    public AdminDtos.TriggerResponse refreshCache() {
        AtomicReference<AdminDtos.TriggerResponse> responseRef = new AtomicReference<>();
        execute("dashboard-cache-refresh", () -> {
            dashboardService.refreshAllCaches();
            responseRef.set(new AdminDtos.TriggerResponse(
                    "SUCCESS",
                    "Dashboard cache refreshed using cron " + cacheRefreshCron + ".",
                    null
            ));
            return responseRef.get().message();
        });
        return responseRef.get();
    }

    private void execute(String jobName, JobExecutable executable) {
        JobRun jobRun = JobRun.builder()
                .jobName(jobName)
                .status("RUNNING")
                .startedAt(LocalDateTime.now())
                .build();
        jobRun = jobRunRepository.save(jobRun);

        try {
            String details = executable.run();
            jobRun.setStatus("SUCCESS");
            jobRun.setDetails(details);
        } catch (Exception exception) {
            jobRun.setStatus("FAILED");
            jobRun.setDetails(exception.getMessage());
            throw exception;
        } finally {
            jobRun.setFinishedAt(LocalDateTime.now());
            jobRunRepository.save(jobRun);
        }
    }

    @FunctionalInterface
    private interface JobExecutable {
        String run();
    }
}
