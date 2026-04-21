package com.healthcare.healthcare_system.service;

import java.util.List;

import com.healthcare.healthcare_system.entity.Patient;
import com.healthcare.healthcare_system.entity.TestResult;

public interface PatientService {

    List<Patient> getAllPatients();

    Patient registerPatient(Patient patient);

    Patient updatePatientDetails(Patient patient);

    Patient viewPatient(String patientUserName);

    List<TestResult> getAllTestResult(String patientUserName);

    TestResult viewTestResult(int testResultId);
}