package com.healthcare.healthcare_system.repository;

import java.util.List;
import java.util.HashSet;
import java.util.Set;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthcare.healthcare_system.entity.Patient;
import com.healthcare.healthcare_system.entity.TestResult;

public interface TestResultRepository extends JpaRepository<TestResult, Integer> {

    List<TestResult> findByAppointment_Patient_User_Username(String username);

    List<TestResult> findByAppointment_Patient_PatientId(Integer patientId);

    default TestResult addTestResult(TestResult tr) {
        return save(tr);
    }

    default TestResult updateResult(TestResult tr) {
        return save(tr);
    }

    default TestResult removeTestResult(int id) {
        TestResult existing = findById(id).orElse(null);
        if (existing != null) {
            delete(existing);
        }
        return existing;
    }

    default Set<TestResult> viewResultsByPatient(Patient patient) {
        if (patient == null || patient.getPatientId() == null) {
            return new HashSet<>();
        }
        return new HashSet<>(findByAppointment_Patient_PatientId(patient.getPatientId()));
    }
}