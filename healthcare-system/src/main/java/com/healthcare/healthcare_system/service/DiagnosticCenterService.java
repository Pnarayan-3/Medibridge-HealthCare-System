package com.healthcare.healthcare_system.service;

import java.util.List;

import com.healthcare.healthcare_system.entity.Appointment;
import com.healthcare.healthcare_system.entity.DiagnosticCenter;
import com.healthcare.healthcare_system.entity.DiagnosticTest;

public interface DiagnosticCenterService {

    List<DiagnosticCenter> getAllDiagnosticCenters();

    DiagnosticCenter addDiagnosticCenter(DiagnosticCenter diagnosticCenter);

    DiagnosticCenter getDiagnosticCenterById(int diagnosticCenterId);

    DiagnosticCenter updateDiagnosticCenter(DiagnosticCenter diagnosticCenter);

    DiagnosticTest viewTestDetails(int diagnosticCenterId, String testName);

    DiagnosticTest addTest(int diagnosticCenterId, int testId);

    DiagnosticCenter getDiagnosticCenter(String centerName);

    DiagnosticCenter removeDiagnosticCenter(int id);

    List<Appointment> getListOfAppointments(String centerName);
}