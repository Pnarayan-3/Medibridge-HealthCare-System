package com.healthcare.healthcare_system.controller;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.healthcare.healthcare_system.dto.DiagnosticTestDTO;
import com.healthcare.healthcare_system.entity.DiagnosticCenter;
import com.healthcare.healthcare_system.entity.DiagnosticTest;
import com.healthcare.healthcare_system.repository.DiagnosticCenterRepository;
import com.healthcare.healthcare_system.service.DiagnosticTestService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/tests")
@Tag(name = "Diagnostic Test Controller", description = "APIs for managing diagnostic tests")
public class DiagnosticTestController {

    @Autowired
    private DiagnosticTestService diagnosticTestService;

    @Autowired
    private DiagnosticCenterRepository diagnosticCenterRepository;

    private DiagnosticTestDTO mapToDTO(DiagnosticTest test) {
        if (test == null) return null;

        DiagnosticTestDTO dto = new DiagnosticTestDTO();
        dto.setId(test.getId());
        dto.setTestName(test.getTestName());
        dto.setTestPrice(test.getTestPrice());
        dto.setNormalValue(test.getNormalValue());
        dto.setUnits(test.getUnits());
        dto.setDescription(test.getDescription());

        if (test.getDiagnosticCenters() != null) {
            dto.setCenterIds(
                test.getDiagnosticCenters()
                    .stream()
                    .map(DiagnosticCenter::getId)
                    .collect(Collectors.toSet())
            );
        }

        return dto;
    }

    private DiagnosticTest mapToEntity(DiagnosticTestDTO dto) {
        DiagnosticTest test = new DiagnosticTest();
        test.setTestName(dto.getTestName());
        test.setTestPrice(dto.getTestPrice());
        test.setNormalValue(dto.getNormalValue());
        test.setUnits(dto.getUnits());
        test.setDescription(dto.getDescription());

        if (dto.getCenterIds() != null && !dto.getCenterIds().isEmpty()) {
            Set<DiagnosticCenter> centers = new HashSet<>();
            for (Integer centerId : dto.getCenterIds()) {
                diagnosticCenterRepository.findById(centerId).ifPresent(centers::add);
            }
            test.setDiagnosticCenters(centers);
        }

        return test;
    }

    @GetMapping("/all")
    @Operation(summary = "Get all tests", description = "Returns all diagnostic tests")
    public List<DiagnosticTestDTO> getAllTest() {
        return diagnosticTestService.getAllTest()
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @PostMapping("/add")
    @Operation(summary = "Add test", description = "Creates a new diagnostic test")
    public DiagnosticTestDTO addNewTest(@Valid @RequestBody DiagnosticTestDTO dto) {
        DiagnosticTest test = new DiagnosticTest();
        test.setTestName(dto.getTestName());
        test.setTestPrice(dto.getTestPrice());
        test.setNormalValue(dto.getNormalValue());
        test.setUnits(dto.getUnits());
        test.setDescription(dto.getDescription());

        DiagnosticTest saved = diagnosticTestService.addNewTest(test);

        // Link test to selected centers (center is the owning side)
        if (dto.getCenterIds() != null && !dto.getCenterIds().isEmpty()) {
            for (Integer centerId : dto.getCenterIds()) {
                diagnosticCenterRepository.findById(centerId).ifPresent(center -> {
                    center.getTests().add(saved);
                    diagnosticCenterRepository.save(center);
                });
            }
        }

        return mapToDTO(diagnosticTestService.getDiagnosticTestById(saved.getId()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get test by ID", description = "Returns test details by ID")
    public DiagnosticTestDTO getDiagnosticTestById(@PathVariable Integer id) {
        return mapToDTO(diagnosticTestService.getDiagnosticTestById(id));
    }

    @PutMapping("/update")
    @Operation(summary = "Update test", description = "Updates an existing diagnostic test")
    public DiagnosticTestDTO updateTestDetail(@Valid @RequestBody DiagnosticTestDTO dto) {
        DiagnosticTest test = new DiagnosticTest();
        test.setId(dto.getId());
        test.setTestName(dto.getTestName());
        test.setTestPrice(dto.getTestPrice());
        test.setNormalValue(dto.getNormalValue());
        test.setUnits(dto.getUnits());
        test.setDescription(dto.getDescription());

        DiagnosticTest saved = diagnosticTestService.updateTestDetail(test);

        // Update center associations (center is the owning side of the ManyToMany)
        Set<Integer> newCenterIds = dto.getCenterIds() != null ? dto.getCenterIds() : new HashSet<>();

        // Remove test from centers that are no longer selected
        List<DiagnosticCenter> allCenters = diagnosticCenterRepository.findAll();
        for (DiagnosticCenter center : allCenters) {
            boolean currentlyLinked = center.getTests().stream().anyMatch(t -> t.getId().equals(saved.getId()));
            boolean shouldBeLinked = newCenterIds.contains(center.getId());
            if (currentlyLinked && !shouldBeLinked) {
                center.getTests().removeIf(t -> t.getId().equals(saved.getId()));
                diagnosticCenterRepository.save(center);
            } else if (!currentlyLinked && shouldBeLinked) {
                center.getTests().add(saved);
                diagnosticCenterRepository.save(center);
            }
        }

        return mapToDTO(diagnosticTestService.getDiagnosticTestById(saved.getId()));
    }

    @DeleteMapping("/delete/{id}")
    @Operation(summary = "Delete test", description = "Deletes a diagnostic test")
    public String removeDiagnosticTest(@PathVariable Integer id) {
        diagnosticTestService.removeDiagnosticTest(id);
        return "Diagnostic Test deleted successfully";
    }

    @GetMapping("/name/{testName}")
    @Operation(summary = "Get test by name", description = "Returns test by name")
    public DiagnosticTestDTO viewTestByName(@PathVariable String testName) {
        return mapToDTO(diagnosticTestService.viewTestByName(testName));
    }

    @GetMapping("/center/{centerId}")
    @Operation(summary = "Get tests by center",
               description = "Fetch all diagnostic tests for a center")
    public List<DiagnosticTestDTO> getTestsByCenter(@PathVariable Integer centerId) {

        return diagnosticTestService.getTestsOfDiagnosticCenter(centerId)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }
    @DeleteMapping("/center/{centerId}/remove-test")
    @Operation(summary = "Remove test from center", description = "Removes a test from a diagnostic center")
    public String removeTestFromDiagnosticCenter(@PathVariable Integer centerId,
                                                 @RequestBody DiagnosticTestDTO dto) {
        DiagnosticTest test = new DiagnosticTest();
        test.setId(dto.getId());
        diagnosticTestService.removeTestFromDiagnosticCenter(centerId, test);
        return "Test removed from center successfully";
    }
    
}