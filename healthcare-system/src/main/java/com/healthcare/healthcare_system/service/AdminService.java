package com.healthcare.healthcare_system.service;

import java.util.List;

import com.healthcare.healthcare_system.entity.Appointment;
import com.healthcare.healthcare_system.entity.DiagnosticCenter;
import com.healthcare.healthcare_system.entity.DiagnosticTest;
import com.healthcare.healthcare_system.entity.User;

public interface AdminService {

	User registerAdmin(String username, String password);
	
    Appointment approveAppointment(Integer appointmentId);

    Appointment rejectAppointment(Integer appointmentId);

    List<Appointment> viewAllAppointments();

    DiagnosticCenter addDiagnosticCenter(DiagnosticCenter diagnosticCenter);

    DiagnosticCenter updateDiagnosticCenter(DiagnosticCenter diagnosticCenter);

    DiagnosticCenter removeDiagnosticCenter(Integer centerId);

    DiagnosticTest addDiagnosticTest(DiagnosticTest diagnosticTest);

    DiagnosticTest updateDiagnosticTest(DiagnosticTest diagnosticTest);

    DiagnosticTest removeDiagnosticTest(Integer testId);
}


