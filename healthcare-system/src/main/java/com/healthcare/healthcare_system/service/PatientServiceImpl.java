package com.healthcare.healthcare_system.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.healthcare.healthcare_system.entity.Patient;
import com.healthcare.healthcare_system.entity.TestResult;
import com.healthcare.healthcare_system.exception.ResourceNotFoundException;
import com.healthcare.healthcare_system.repository.PatientRepository;
import com.healthcare.healthcare_system.repository.TestResultRepository;

@Service
public class PatientServiceImpl implements PatientService {

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private TestResultRepository testResultRepository;

    @Override
    public List<Patient> getAllPatients() {
        return patientRepository.findAll();
    }

    @Override
    public Patient registerPatient(Patient patient) {
        return patientRepository.save(patient);
    }

    @Override
    public Patient updatePatientDetails(Patient patient) {
        if (patient.getPatientId() == null) {
            throw new IllegalArgumentException("Patient ID is required for update");
        }

        Patient existingPatient = patientRepository.findById(patient.getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with id: " + patient.getPatientId()));

        return patientRepository.save(patient);
    }

    @Override
    public Patient viewPatient(String patientUserName) {
        Patient patient = patientRepository.findByUser_Username(patientUserName);
        if (patient == null) {
            throw new ResourceNotFoundException("Patient not found with username: " + patientUserName);
        }
        return patient;
    }

    @Override
    public List<TestResult> getAllTestResult(String patientUserName) {
        return testResultRepository.findByAppointment_Patient_User_Username(patientUserName);
    }

    @Override
    public TestResult viewTestResult(int testResultId) {
        return testResultRepository.findById(testResultId)
                .orElseThrow(() -> new ResourceNotFoundException("Test result not found with id: " + testResultId));
    }
}