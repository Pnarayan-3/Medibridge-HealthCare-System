package com.healthcare.healthcare_system.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.healthcare.healthcare_system.entity.Patient;
import com.healthcare.healthcare_system.entity.TestResult;

public interface PatientRepository extends JpaRepository<Patient, Integer> {
    Patient findByPhoneNo(String phoneNo);
    Patient findByUser_Username(String username);

    @Query("SELECT tr FROM TestResult tr WHERE tr.appointment.patient.user.username = :patientUserName")
    List<TestResult> findAllTestResultsByPatientUserName(@Param("patientUserName") String patientUserName);

    @Query("SELECT tr FROM TestResult tr WHERE tr.id = :testResultId")
    Optional<TestResult> findTestResultByIdValue(@Param("testResultId") Integer testResultId);

    default Patient registerPatient(Patient patient) {
        return save(patient);
    }

    default Patient updatePatientDetails(Patient patient) {
        return save(patient);
    }

    default Patient viewPatient(String patientUserName) {
        return findByUser_Username(patientUserName);
    }

    default List<TestResult> getAllTestResult(String patientUserName) {
        return findAllTestResultsByPatientUserName(patientUserName);
    }

    default TestResult viewTestResult(int testResultId) {
        return findTestResultByIdValue(testResultId).orElse(null);
    }
}