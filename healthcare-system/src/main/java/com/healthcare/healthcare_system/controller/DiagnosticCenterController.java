package com.healthcare.healthcare_system.controller;

import java.security.Principal;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.healthcare.healthcare_system.dto.DiagnosticCenterDTO;
import com.healthcare.healthcare_system.entity.Appointment;
import com.healthcare.healthcare_system.entity.DiagnosticCenter;
import com.healthcare.healthcare_system.entity.DiagnosticTest;
import com.healthcare.healthcare_system.repository.DiagnosticTestRepository;
import com.healthcare.healthcare_system.service.DiagnosticCenterService;
import com.healthcare.healthcare_system.service.AuditLogService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/centers")
@Tag(name = "Diagnostic Center Controller", description = "APIs for managing diagnostic centers")
public class DiagnosticCenterController {

    @Autowired
    private DiagnosticCenterService diagnosticCenterService;

    @Autowired
    private DiagnosticTestRepository diagnosticTestRepository;

    @Autowired
    private AuditLogService auditLogService;

    private DiagnosticCenterDTO mapToDTO(DiagnosticCenter center) {
        if (center == null) {
            return null;
        }

        DiagnosticCenterDTO dto = new DiagnosticCenterDTO();
        dto.setId(center.getId());
        dto.setName(center.getName());
        dto.setContactNo(center.getContactNo());
        dto.setAddress(center.getAddress());
        dto.setContactEmail(center.getContactEmail());
        dto.setServicesOffered(center.getServicesOffered());

        if (center.getTests() != null) {
            Set<Integer> testIds = center.getTests()
                    .stream()
                    .map(DiagnosticTest::getId)
                    .collect(Collectors.toSet());
            dto.setTestIds(testIds);
        }

        return dto;
    }

    private DiagnosticCenter mapToEntity(DiagnosticCenterDTO dto) {
        DiagnosticCenter center = new DiagnosticCenter();
        center.setName(dto.getName());
        center.setContactNo(dto.getContactNo());
        center.setAddress(dto.getAddress());
        center.setContactEmail(dto.getContactEmail());
        center.setServicesOffered(dto.getServicesOffered());

        if (dto.getTestIds() != null && !dto.getTestIds().isEmpty()) {
            Set<DiagnosticTest> tests = new HashSet<>();
            for (Integer testId : dto.getTestIds()) {
                diagnosticTestRepository.findById(testId).ifPresent(tests::add);
            }
            center.setTests(tests);
        }

        return center;
    }

    @GetMapping("/all")
    @Operation(summary = "Get all diagnostic centers", description = "Returns all available diagnostic centers")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Diagnostic centers fetched successfully"),
        @ApiResponse(responseCode = "404", description = "No diagnostic centers found")
    })
    public List<DiagnosticCenterDTO> getAllDiagnosticCenters() {
        return diagnosticCenterService.getAllDiagnosticCenters()
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @PostMapping("/add")
    @Operation(summary = "Add diagnostic center", description = "Creates a new diagnostic center")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Diagnostic center created successfully"),
        @ApiResponse(responseCode = "400", description = "Invalid input data")
    })
    public DiagnosticCenterDTO addDiagnosticCenter(@Valid @RequestBody DiagnosticCenterDTO dto, Principal principal) {
        DiagnosticCenter saved = diagnosticCenterService.addDiagnosticCenter(mapToEntity(dto));
        auditLogService.log("CREATE", "DIAGNOSTIC_CENTER", String.valueOf(saved.getId()), "Created center: " + saved.getName(), principal.getName(), "ADMIN");
        return mapToDTO(saved);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get diagnostic center by ID", description = "Returns a diagnostic center by its ID")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Diagnostic center fetched successfully"),
        @ApiResponse(responseCode = "404", description = "Diagnostic center not found")
    })
    public DiagnosticCenterDTO getDiagnosticCenterById(@PathVariable Integer id) {
        return mapToDTO(diagnosticCenterService.getDiagnosticCenterById(id));
    }

    @PutMapping("/update")
    @Operation(summary = "Update diagnostic center", description = "Updates an existing diagnostic center")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Diagnostic center updated successfully"),
        @ApiResponse(responseCode = "400", description = "Invalid input data"),
        @ApiResponse(responseCode = "404", description = "Diagnostic center not found")
    })
    public DiagnosticCenterDTO updateDiagnosticCenter(@Valid @RequestBody DiagnosticCenterDTO dto, Principal principal) {
        // Fetch the existing managed entity so JPA properly tracks the ManyToMany relationship
        DiagnosticCenter existing = diagnosticCenterService.getDiagnosticCenterById(dto.getId());
        existing.setName(dto.getName());
        existing.setContactNo(dto.getContactNo());
        existing.setAddress(dto.getAddress());
        existing.setContactEmail(dto.getContactEmail());
        existing.setServicesOffered(dto.getServicesOffered());

        // Update test associations (center is the owning side)
        if (dto.getTestIds() != null) {
            Set<DiagnosticTest> tests = new HashSet<>();
            for (Integer testId : dto.getTestIds()) {
                diagnosticTestRepository.findById(testId).ifPresent(tests::add);
            }
            existing.setTests(tests);
        } else {
            existing.setTests(new HashSet<>());
        }

        DiagnosticCenter updated = diagnosticCenterService.updateDiagnosticCenter(existing);
        auditLogService.log("UPDATE", "DIAGNOSTIC_CENTER", String.valueOf(updated.getId()), "Updated center: " + updated.getName(), principal.getName(), "ADMIN");
        return mapToDTO(updated);
    }

    @GetMapping("/test/{centerId}/{testName}")
    @Operation(summary = "Get test details inside a center", description = "Returns a test by center ID and test name")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Test fetched successfully"),
        @ApiResponse(responseCode = "404", description = "Center or test not found")
    })
    public DiagnosticTest viewTestDetails(@PathVariable Integer centerId, @PathVariable String testName) {
        return diagnosticCenterService.viewTestDetails(centerId, testName);
    }

    @PutMapping("/{centerId}/add-test/{testId}")
    @Operation(summary = "Attach test to center", description = "Adds a diagnostic test to a center")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Test attached successfully"),
        @ApiResponse(responseCode = "404", description = "Center or test not found")
    })
    public String addTest(@PathVariable Integer centerId, @PathVariable Integer testId) {
        diagnosticCenterService.addTest(centerId, testId);
        return "Test attached to center successfully";
    }

    @GetMapping("/name/{centerName}")
    @Operation(summary = "Get diagnostic center by name", description = "Returns a diagnostic center by its name")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Diagnostic center fetched successfully"),
        @ApiResponse(responseCode = "404", description = "Diagnostic center not found")
    })
    public DiagnosticCenterDTO getDiagnosticCenter(@PathVariable String centerName) {
        return mapToDTO(diagnosticCenterService.getDiagnosticCenter(centerName));
    }

    @DeleteMapping("/delete/{id}")
    @Operation(summary = "Delete diagnostic center", description = "Deletes a diagnostic center by ID")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Diagnostic center deleted successfully"),
        @ApiResponse(responseCode = "404", description = "Diagnostic center not found")
    })
    public String removeDiagnosticCenter(@PathVariable Integer id, Principal principal) {
        diagnosticCenterService.removeDiagnosticCenter(id);
        auditLogService.log("DELETE", "DIAGNOSTIC_CENTER", String.valueOf(id), "Deleted center #" + id, principal.getName(), "ADMIN");
        return "Diagnostic Center deleted successfully";
    }

    @GetMapping("/appointments/{centerName}")
    @Operation(summary = "Get appointments by center", description = "Returns appointments for a given center name")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Appointments fetched successfully"),
        @ApiResponse(responseCode = "404", description = "No appointments found")
    })
    public List<Appointment> getListOfAppointments(@PathVariable String centerName) {
        return diagnosticCenterService.getListOfAppointments(centerName);
    }
}