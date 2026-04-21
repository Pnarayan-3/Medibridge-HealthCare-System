package com.healthcare.healthcare_system.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.healthcare.healthcare_system.entity.DiagnosticTest;
import com.healthcare.healthcare_system.exception.BadRequestException;
import com.healthcare.healthcare_system.exception.ResourceNotFoundException;
import com.healthcare.healthcare_system.repository.DiagnosticTestRepository;

@Service
public class TestServiceImpl implements TestService {

    @Autowired
    private DiagnosticTestRepository diagnosticTestRepository;

    @Override
    public DiagnosticTest addTest(DiagnosticTest test) {
        if (test == null) {
            throw new BadRequestException("Test cannot be null");
        }
        return diagnosticTestRepository.save(test);
    }

    @Override
    public DiagnosticTest updateTest(DiagnosticTest test) {
        if (test == null || test.getId() == null) {
            throw new BadRequestException("Test ID is required for update");
        }

        diagnosticTestRepository.findById(test.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Test not found with id: " + test.getId()));

        return diagnosticTestRepository.save(test);
    }

    @Override
    public DiagnosticTest removeTest(DiagnosticTest test) {
        if (test == null || test.getId() == null) {
            throw new BadRequestException("Test ID is required for delete");
        }

        DiagnosticTest existing = diagnosticTestRepository.findById(test.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Test not found with id: " + test.getId()));

        diagnosticTestRepository.delete(existing);
        return existing;
    }

    @Override
    public List<DiagnosticTest> viewAllTest(String criteria) {
        if (criteria == null || criteria.isBlank()) {
            return diagnosticTestRepository.findAll();
        }

        String keyword = criteria.trim().toLowerCase();

        return diagnosticTestRepository.findAll()
                .stream()
                .filter(test ->
                        (test.getTestName() != null && test.getTestName().toLowerCase().contains(keyword)) ||
                        (test.getNormalValue() != null && test.getNormalValue().toLowerCase().contains(keyword)) ||
                        (test.getUnits() != null && test.getUnits().toLowerCase().contains(keyword)))
                .toList();
    }
}