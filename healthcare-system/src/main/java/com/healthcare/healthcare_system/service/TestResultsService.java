package com.healthcare.healthcare_system.service;

import java.util.List;
import java.util.Set;

import com.healthcare.healthcare_system.entity.Patient;
import com.healthcare.healthcare_system.entity.TestResult;

public interface TestResultsService {

    TestResult addTestResult(TestResult testResult);

    TestResult updateResult(TestResult testResult);

    TestResult removeTestResult(int id);

    Set<TestResult> viewResultsByPatient(Patient patient);

    List<TestResult> viewAllTest(String criteria);
}
