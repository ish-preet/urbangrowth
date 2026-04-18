package com.urbangrowth.controller;

import com.urbangrowth.dto.DashboardDtos;
import com.urbangrowth.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping
    public ResponseEntity<DashboardDtos.DashboardResponse> getDashboard(
            @RequestParam(required = false) String city
    ) {
        return ResponseEntity.ok(dashboardService.getDashboard(city));
    }
}
