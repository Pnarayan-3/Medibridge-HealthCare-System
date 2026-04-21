package com.healthcare.healthcare_system.service;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.healthcare.healthcare_system.entity.Patient;
import com.healthcare.healthcare_system.entity.TestResult;
import com.healthcare.healthcare_system.exception.BadRequestException;
import com.healthcare.healthcare_system.exception.ResourceNotFoundException;
import com.healthcare.healthcare_system.repository.TestResultRepository;

@Service
public class TestResultServiceImpl implements TestResultsService {

    @Autowired
    private TestResultRepository testResultRepository;

    @Override
    public TestResult addTestResult(TestResult testResult) {
        if (testResult == null) {
            throw new BadRequestException("TestResult cannot be null");
        }

        return testResultRepository.save(testResult);
    }

    @Override
    public TestResult updateResult(TestResult testResult) {
        if (testResult == null || testResult.getId() == null) {
            throw new BadRequestException("TestResult ID is required for update");
        }

        testResultRepository.findById(testResult.getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "TestResult not found with id: " + testResult.getId()));

        return testResultRepository.save(testResult);
    }

    @Override
    public TestResult removeTestResult(int id) {
        TestResult testResult = testResultRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "TestResult not found with id: " + id));

        testResultRepository.delete(testResult);
        return testResult;
    }

    @Override
    public Set<TestResult> viewResultsByPatient(Patient patient) {
        if (patient == null || patient.getPatientId() == null) {
            throw new BadRequestException("Patient is required");
        }

        List<TestResult> results = testResultRepository.findByAppointment_Patient_PatientId(patient.getPatientId());

        if (results == null || results.isEmpty()) {
            throw new ResourceNotFoundException(
                    "No test results found for patient id: " + patient.getPatientId());
        }

        return new HashSet<>(results);
    }

    @Override
    public List<TestResult> viewAllTest(String criteria) {
        if (criteria == null || criteria.isBlank()) {
            return testResultRepository.findAll();
        }

        String keyword = criteria.trim().toLowerCase();

        List<TestResult> allResults = testResultRepository.findAll();

        return allResults.stream()
                .filter(tr ->
                        (tr.getCondition() != null && tr.getCondition().toLowerCase().contains(keyword))
                        || (tr.getAppointment() != null
                            && tr.getAppointment().getDiagnosticCenter() != null
                            && tr.getAppointment().getDiagnosticCenter().getName() != null
                            && tr.getAppointment().getDiagnosticCenter().getName().toLowerCase().contains(keyword)))
                .toList();
    }
}