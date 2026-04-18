package com.urbangrowth.controller;

import com.urbangrowth.dto.AdminDtos;
import com.urbangrowth.service.InfrastructureService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/infrastructure")
@RequiredArgsConstructor
public class InfrastructureController {

    private final InfrastructureService infrastructureService;

    @GetMapping("/projects")
    public ResponseEntity<List<AdminDtos.ProjectResponse>> getProjects(
            @RequestParam(required = false) String city
    ) {
        return ResponseEntity.ok(infrastructureService.getProjects(city));
    }
}
