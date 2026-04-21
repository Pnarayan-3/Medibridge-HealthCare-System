package com.healthcare.healthcare_system.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.healthcare.healthcare_system.entity.DiagnosticCenter;
import com.healthcare.healthcare_system.entity.DiagnosticTest;
import com.healthcare.healthcare_system.exception.BadRequestException;
import com.healthcare.healthcare_system.exception.ResourceNotFoundException;
import com.healthcare.healthcare_system.repository.DiagnosticCenterRepository;
import com.healthcare.healthcare_system.repository.DiagnosticTestRepository;

@Service
public class DiagnosticTestServiceImpl implements DiagnosticTestService {

    @Autowired
    private DiagnosticTestRepository diagnosticTestRepository;

    @Autowired
    private DiagnosticCenterRepository diagnosticCenterRepository;

    @Override
    public List<DiagnosticTest> getAllTest() {
        return diagnosticTestRepository.findAll();
    }

    @Override
    public DiagnosticTest addNewTest(DiagnosticTest diagnosticTest) {
        if (diagnosticTest == null) {
            throw new BadRequestException("Diagnostic test cannot be null");
        }
        return diagnosticTestRepository.save(diagnosticTest);
    }

    @Override
    public DiagnosticTest getDiagnosticTestById(Integer testId) {
        return diagnosticTestRepository.findById(testId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Diagnostic test not found with id: " + testId));
    }

    @Override
    public DiagnosticTest updateTestDetail(DiagnosticTest diagnosticTest) {
        if (diagnosticTest == null || diagnosticTest.getId() == null) {
            throw new BadRequestException("Test ID is required for update");
        }

        diagnosticTestRepository.findById(diagnosticTest.getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Diagnostic test not found with id: " + diagnosticTest.getId()));

        return diagnosticTestRepository.save(diagnosticTest);
    }

    @Override
    public DiagnosticTest removeTestFromDiagnosticCenter(int centerId, DiagnosticTest test) {
        if (test == null || test.getId() == null) {
            throw new BadRequestException("Test ID is required");
        }

        DiagnosticCenter center = diagnosticCenterRepository.findById(centerId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Diagnostic center not found with id: " + centerId));

        DiagnosticTest existingTest = diagnosticTestRepository.findById(test.getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Diagnostic test not found with id: " + test.getId()));

        if (center.getTests() == null || !center.getTests().contains(existingTest)) {
            throw new ResourceNotFoundException("Test is not associated with this center");
        }

        center.getTests().remove(existingTest);

        if (existingTest.getDiagnosticCenters() != null) {
            existingTest.getDiagnosticCenters().remove(center);
        }

        diagnosticCenterRepository.save(center);
        diagnosticTestRepository.save(existingTest);

        return existingTest;
    }

    @Override
    public DiagnosticTest removeDiagnosticTest(Integer testId) {
        DiagnosticTest test = diagnosticTestRepository.findById(testId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Diagnostic test not found with id: " + testId));

        diagnosticTestRepository.delete(test);
        return test;
    }

    @Override
    public DiagnosticTest viewTestByName(String testName) {
        DiagnosticTest test = diagnosticTestRepository.findByTestName(testName);
        if (test == null) {
            throw new ResourceNotFoundException(
                    "Diagnostic test not found with name: " + testName);
        }
        return test;
    }

    @Override
    public List<DiagnosticTest> getTestsOfDiagnosticCenter(int centerId) {
        List<DiagnosticTest> tests = diagnosticTestRepository.findByDiagnosticCenters_Id(centerId);

        if (tests == null || tests.isEmpty()) {
            throw new ResourceNotFoundException("No tests found for centerId: " + centerId);
        }

        return tests;
    }
}