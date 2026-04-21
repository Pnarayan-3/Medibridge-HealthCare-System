package com.healthcare.healthcare_system.service;

import java.util.List;

import com.healthcare.healthcare_system.entity.DiagnosticTest;

public interface TestService {

    DiagnosticTest addTest(DiagnosticTest test);

    DiagnosticTest updateTest(DiagnosticTest test);

    DiagnosticTest removeTest(DiagnosticTest test);

    List<DiagnosticTest> viewAllTest(String criteria);
}