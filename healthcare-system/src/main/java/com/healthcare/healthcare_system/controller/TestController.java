package com.healthcare.healthcare_system.controller;

import java.util.List;
import java.util.stream.Collectors;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.healthcare.healthcare_system.dto.DiagnosticTestDTO;
import com.healthcare.healthcare_system.entity.DiagnosticTest;
import com.healthcare.healthcare_system.service.TestService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/test-catalog")
@Tag(name = "Test Controller", description = "APIs for test catalog management")
public class TestController {

    @Autowired
    private TestService testService;

    private DiagnosticTestDTO mapToDTO(DiagnosticTest test) {
        DiagnosticTestDTO dto = new DiagnosticTestDTO();
        dto.setId(test.getId());
        dto.setTestName(test.getTestName());
        dto.setTestPrice(test.getTestPrice());
        dto.setNormalValue(test.getNormalValue());
        dto.setUnits(test.getUnits());
        return dto;
    }

    private DiagnosticTest mapToEntity(DiagnosticTestDTO dto) {
        DiagnosticTest test = new DiagnosticTest();
        test.setTestName(dto.getTestName());
        test.setTestPrice(dto.getTestPrice());
        test.setNormalValue(dto.getNormalValue());
        test.setUnits(dto.getUnits());
        return test;
    }

    @PostMapping("/add")
    @Operation(summary = "Add test", description = "Adds a new diagnostic test")
    public DiagnosticTestDTO addTest(@Valid @RequestBody DiagnosticTestDTO dto) {
        return mapToDTO(testService.addTest(mapToEntity(dto)));
    }

    @PutMapping("/update")
    @Operation(summary = "Update test", description = "Updates a diagnostic test")
    public DiagnosticTestDTO updateTest(@Valid @RequestBody DiagnosticTestDTO dto) {
        DiagnosticTest test = mapToEntity(dto);
        test.setId(dto.getId());
        return mapToDTO(testService.updateTest(test));
    }

    @DeleteMapping("/delete")
    @Operation(summary = "Remove test", description = "Deletes a diagnostic test")
    public DiagnosticTestDTO removeTest(@Valid @RequestBody DiagnosticTestDTO dto) {
        return mapToDTO(testService.removeTest(mapToEntity(dto)));
    }

    @GetMapping("/search")
    @Operation(summary = "View all test", description = "Search tests by criteria")
    public List<DiagnosticTestDTO> viewAllTest(@RequestParam(required = false) String criteria) {
        return testService.viewAllTest(criteria)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }
}