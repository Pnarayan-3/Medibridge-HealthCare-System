package com.healthcare.healthcare_system.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.healthcare.healthcare_system.entity.Appointment;
import com.healthcare.healthcare_system.entity.DiagnosticCenter;
import com.healthcare.healthcare_system.entity.DiagnosticTest;
import com.healthcare.healthcare_system.entity.NotificationLog;
import com.healthcare.healthcare_system.entity.Patient;
import com.healthcare.healthcare_system.entity.User;
import com.healthcare.healthcare_system.entity.User.Role;
import com.healthcare.healthcare_system.exception.BadRequestException;
import com.healthcare.healthcare_system.exception.ResourceNotFoundException;
import com.healthcare.healthcare_system.repository.AppointmentRepository;
import com.healthcare.healthcare_system.repository.DiagnosticCenterRepository;
import com.healthcare.healthcare_system.repository.DiagnosticTestRepository;
import com.healthcare.healthcare_system.repository.NotificationLogRepository;
import com.healthcare.healthcare_system.repository.UserRepository;

@Service
public class AdminServiceImpl implements AdminService {
	
	@Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public User registerAdmin(String username, String password) {
        if (username == null || username.isBlank()) {
            throw new BadRequestException("Username is required");
        }
        if (password == null || password.isBlank()) {
            throw new BadRequestException("Password is required");
        }

        User admin = new User();
        admin.setUsername(username);
        admin.setPassword(passwordEncoder.encode(password));
        admin.setRole(Role.ADMIN);

        return userRepository.save(admin);
    }
	
    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private DiagnosticCenterRepository diagnosticCenterRepository;

    @Autowired
    private DiagnosticTestRepository diagnosticTestRepository;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private NotificationLogRepository notificationLogRepository;

    @Override
    public Appointment approveAppointment(Integer appointmentId) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with id: " + appointmentId));

        appointment.setApprovalStatus(Appointment.ApprovalStatus.APPROVED);
        Appointment saved = appointmentRepository.save(appointment);

        sendAppointmentStatusEmail(saved, "APPROVED");

        return saved;
    }

    @Override
    public Appointment rejectAppointment(Integer appointmentId) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with id: " + appointmentId));

        appointment.setApprovalStatus(Appointment.ApprovalStatus.REJECTED);
        Appointment saved = appointmentRepository.save(appointment);

        sendAppointmentStatusEmail(saved, "REJECTED");

        return saved;
    }

    private void sendAppointmentStatusEmail(Appointment appointment, String status) {
        try {
            Patient patient = appointment.getPatient();
            if (patient == null || patient.getEmail() == null || patient.getEmail().isBlank()) return;

            String centerName = appointment.getDiagnosticCenter() != null
                    ? appointment.getDiagnosticCenter().getName() : "N/A";

            String message = "Dear " + patient.getName() + ",\n\n"
                    + "Your appointment #" + appointment.getId() + " scheduled on "
                    + appointment.getAppointmentDate() + " at " + centerName
                    + " has been " + status + ".\n\n"
                    + (status.equals("APPROVED")
                        ? "Please make sure to arrive on time. You can pay for the appointment from your dashboard."
                        : "If you have any questions, please contact us or book a new appointment.")
                    + "\n\nThank you,\nMediBridge Team";

            notificationService.sendEmail(patient.getEmail(), message);

            NotificationLog log = new NotificationLog(
                    "APPOINTMENT_" + status,
                    patient.getEmail(),
                    message,
                    java.time.LocalDateTime.now(),
                    "SENT"
            );
            log.setPatient(patient);
            log.setAppointment(appointment);
            notificationLogRepository.save(log);
        } catch (Exception e) {
            // Log failure but don't block the approval/rejection
        }
    }

    @Override
    public List<Appointment> viewAllAppointments() {
        return appointmentRepository.findAll();
    }

    @Override
    public DiagnosticCenter addDiagnosticCenter(DiagnosticCenter diagnosticCenter) {
        return diagnosticCenterRepository.save(diagnosticCenter);
    }

    @Override
    public DiagnosticCenter updateDiagnosticCenter(DiagnosticCenter diagnosticCenter) {
        return diagnosticCenterRepository.save(diagnosticCenter);
    }

    @Override
    public DiagnosticCenter removeDiagnosticCenter(Integer centerId) {
        DiagnosticCenter center = diagnosticCenterRepository.findById(centerId)
                .orElseThrow(() -> new ResourceNotFoundException("Diagnostic center not found with id: " + centerId));

        diagnosticCenterRepository.delete(center);
        return center;
    }

    @Override
    public DiagnosticTest addDiagnosticTest(DiagnosticTest diagnosticTest) {
        return diagnosticTestRepository.save(diagnosticTest);
    }

    @Override
    public DiagnosticTest updateDiagnosticTest(DiagnosticTest diagnosticTest) {
        return diagnosticTestRepository.save(diagnosticTest);
    }

    @Override
    public DiagnosticTest removeDiagnosticTest(Integer testId) {
        DiagnosticTest test = diagnosticTestRepository.findById(testId)
                .orElseThrow(() -> new ResourceNotFoundException("Diagnostic test not found with id: " + testId));

        diagnosticTestRepository.delete(test);
        return test;
    }
}