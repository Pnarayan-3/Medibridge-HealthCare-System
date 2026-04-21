package com.healthcare.healthcare_system.service;

import java.util.List;

import com.healthcare.healthcare_system.entity.DiagnosticTest;

public interface DiagnosticTestService {

    List<DiagnosticTest> getAllTest();

    DiagnosticTest addNewTest(DiagnosticTest diagnosticTest);

    DiagnosticTest getDiagnosticTestById(Integer testId);

    DiagnosticTest updateTestDetail(DiagnosticTest diagnosticTest);

    DiagnosticTest removeTestFromDiagnosticCenter(int centerId, DiagnosticTest test);

    DiagnosticTest removeDiagnosticTest(Integer testId);

    DiagnosticTest viewTestByName(String testName);
    
    List<DiagnosticTest> getTestsOfDiagnosticCenter(int centerId);
}