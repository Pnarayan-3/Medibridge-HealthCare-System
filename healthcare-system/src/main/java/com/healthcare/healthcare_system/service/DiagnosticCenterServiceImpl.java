package com.healthcare.healthcare_system.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.healthcare.healthcare_system.entity.Appointment;
import com.healthcare.healthcare_system.entity.DiagnosticCenter;
import com.healthcare.healthcare_system.entity.DiagnosticTest;
import com.healthcare.healthcare_system.exception.BadRequestException;
import com.healthcare.healthcare_system.exception.ResourceNotFoundException;
import com.healthcare.healthcare_system.repository.AppointmentRepository;
import com.healthcare.healthcare_system.repository.DiagnosticCenterRepository;
import com.healthcare.healthcare_system.repository.DiagnosticTestRepository;

@Service
@Transactional
public class DiagnosticCenterServiceImpl implements DiagnosticCenterService {

    @Autowired
    private DiagnosticCenterRepository diagnosticCenterRepository;

    @Autowired
    private DiagnosticTestRepository diagnosticTestRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Override
    public List<DiagnosticCenter> getAllDiagnosticCenters() {
        return diagnosticCenterRepository.findAll();
    }

    @Override
    public DiagnosticCenter addDiagnosticCenter(DiagnosticCenter diagnosticCenter) {
        return diagnosticCenterRepository.save(diagnosticCenter);
    }

    @Override
    public DiagnosticCenter getDiagnosticCenterById(int diagnosticCenterId) {
        return diagnosticCenterRepository.findById(diagnosticCenterId)
                .orElseThrow(() -> new ResourceNotFoundException("Diagnostic center not found with id: " + diagnosticCenterId));
    }

    @Override
    public DiagnosticCenter updateDiagnosticCenter(DiagnosticCenter diagnosticCenter) {
        if (diagnosticCenter.getId() == null) {
            throw new BadRequestException("Center ID is required for update");
        }

        diagnosticCenterRepository.findById(diagnosticCenter.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Diagnostic center not found with id: " + diagnosticCenter.getId()));

        return diagnosticCenterRepository.save(diagnosticCenter);
    }

    @Override
    public DiagnosticTest viewTestDetails(int diagnosticCenterId, String testName) {
        DiagnosticCenter center = diagnosticCenterRepository.findById(diagnosticCenterId)
                .orElseThrow(() -> new ResourceNotFoundException("Diagnostic center not found with id: " + diagnosticCenterId));

        if (center.getTests() == null) {
            throw new ResourceNotFoundException("No tests found for center id: " + diagnosticCenterId);
        }

        for (DiagnosticTest test : center.getTests()) {
            if (test.getTestName() != null && test.getTestName().equalsIgnoreCase(testName)) {
                return test;
            }
        }

        throw new ResourceNotFoundException("Test not found with name: " + testName + " in center id: " + diagnosticCenterId);
    }
    @Override
    public DiagnosticTest addTest(int diagnosticCenterId, int testId) {
        DiagnosticCenter center = diagnosticCenterRepository.findById(diagnosticCenterId)
                .orElseThrow(() -> new ResourceNotFoundException("Diagnostic center not found with id: " + diagnosticCenterId));

        DiagnosticTest test = diagnosticTestRepository.findById(testId)
                .orElseThrow(() -> new ResourceNotFoundException("Diagnostic test not found with id: " + testId));

        if (center.getTests() == null) {
            center.setTests(new java.util.HashSet<>());
        }

        center.getTests().add(test);
        diagnosticCenterRepository.save(center);
        return test;
    }

    @Override
    public DiagnosticCenter getDiagnosticCenter(String centerName) {
        DiagnosticCenter center = diagnosticCenterRepository.findByName(centerName);
        if (center == null) {
            throw new ResourceNotFoundException("Diagnostic center not found with name: " + centerName);
        }
        return center;
    }

    @Override
    public DiagnosticCenter removeDiagnosticCenter(int id) {
        DiagnosticCenter center = diagnosticCenterRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Diagnostic center not found with id: " + id));

        diagnosticCenterRepository.delete(center);
        return center;
    }

    @Override
    public List<Appointment> getListOfAppointments(String centerName) {
        List<Appointment> appointments = appointmentRepository.findByDiagnosticCenter_Name(centerName);
        return appointments != null ? appointments : new ArrayList<>();
    }
}