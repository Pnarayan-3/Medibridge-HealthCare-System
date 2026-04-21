package com.healthcare.healthcare_system.controller;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.healthcare.healthcare_system.dto.TestResultDTO;
import com.healthcare.healthcare_system.entity.Appointment;
import com.healthcare.healthcare_system.entity.DiagnosticTest;
import com.healthcare.healthcare_system.entity.Patient;
import com.healthcare.healthcare_system.entity.TestResult;
import com.healthcare.healthcare_system.repository.AppointmentRepository;
import com.healthcare.healthcare_system.repository.DiagnosticTestRepository;
import com.healthcare.healthcare_system.repository.PatientRepository;
import com.healthcare.healthcare_system.service.TestResultsService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/test-results")
@Tag(name = "Test Result Controller", description = "APIs for managing test results")
public class TestResultController {

    @Autowired
    private TestResultsService testResultService;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private DiagnosticTestRepository diagnosticTestRepository;

    private TestResultDTO mapToDTO(TestResult tr) {
        if (tr == null) {
            return null;
        }

        TestResultDTO dto = new TestResultDTO();
        dto.setId(tr.getId());
        dto.setCondition(tr.getCondition());
        dto.setTestReading(tr.getTestReading());

        if (tr.getAppointment() != null) {
            dto.setAppointmentId(tr.getAppointment().getId());
            if (tr.getAppointment().getPatient() != null) {
                dto.setPatientName(tr.getAppointment().getPatient().getName());
            }
        }

        if (tr.getDiagnosticTest() != null) {
            dto.setTestId(tr.getDiagnosticTest().getId());
            dto.setTestName(tr.getDiagnosticTest().getTestName());
            dto.setNormalValue(tr.getDiagnosticTest().getNormalValue());
        }

        return dto;
    }

    private TestResult mapToEntity(TestResultDTO dto) {
        TestResult tr = new TestResult();
        tr.setCondition(dto.getCondition());
        tr.setTestReading(dto.getTestReading());

        if (dto.getAppointmentId() != null) {
            Appointment appointment = appointmentRepository.findById(dto.getAppointmentId()).orElse(null);
            tr.setAppointment(appointment);
        }

        if (dto.getTestId() != null) {
            DiagnosticTest diagnosticTest = diagnosticTestRepository.findById(dto.getTestId()).orElse(null);
            tr.setDiagnosticTest(diagnosticTest);
        }

        return tr;
    }

    @PostMapping("/add")
    @Operation(summary = "Add test result", description = "Creates a new test result")
    public TestResultDTO addTestResult(@Valid @RequestBody TestResultDTO dto) {
        TestResult saved = testResultService.addTestResult(mapToEntity(dto));
        return mapToDTO(saved);
    }

    @PutMapping("/update")
    @Operation(summary = "Update test result", description = "Updates an existing test result")
    public TestResultDTO updateResult(@Valid @RequestBody TestResultDTO dto) {
        TestResult tr = mapToEntity(dto);
        tr.setId(dto.getId());
        TestResult updated = testResultService.updateResult(tr);
        return mapToDTO(updated);
    }

    @DeleteMapping("/delete/{id}")
    @Operation(summary = "Delete test result", description = "Deletes a test result by ID")
    public TestResultDTO removeTestResult(@PathVariable Integer id) {
        TestResult removed = testResultService.removeTestResult(id);
        return mapToDTO(removed);
    }

    @GetMapping("/patient/{patientId}")
    @Operation(summary = "Get test results by patient", description = "Returns all test results for a patient")
    public Set<TestResultDTO> viewResultsByPatient(@PathVariable Integer patientId) {
        Patient patient = patientRepository.findById(patientId).orElse(null);
        return testResultService.viewResultsByPatient(patient)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toSet());
    }

    @GetMapping("/search")
    @Operation(summary = "View all test results by criteria", description = "Search test results by condition or center name")
    public List<TestResultDTO> viewAllTest(@RequestParam(required = false) String criteria) {
        return testResultService.viewAllTest(criteria)
                .stream()
                .map(this::mapToDTO)
                .toList();
    }
}