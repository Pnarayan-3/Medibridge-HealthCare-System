package com.healthcare.healthcare_system.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import com.healthcare.healthcare_system.entity.Appointment;
import com.healthcare.healthcare_system.entity.NotificationLog;
import com.healthcare.healthcare_system.entity.Patient;
import com.healthcare.healthcare_system.entity.TestResult;
import com.healthcare.healthcare_system.exception.ResourceNotFoundException;
import com.healthcare.healthcare_system.repository.AppointmentRepository;
import com.healthcare.healthcare_system.repository.NotificationLogRepository;
import com.healthcare.healthcare_system.repository.PatientRepository;
import com.healthcare.healthcare_system.repository.TestResultRepository;

@Service
public class NotificationServiceImpl implements NotificationService {

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private TestResultRepository testResultRepository;

    @Autowired
    private NotificationLogRepository notificationLogRepository;

    @Autowired
    private JavaMailSender mailSender;

    @Override
    public String sendAppointmentReminder(Integer patientId, Integer appointmentId) {
        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with id: " + patientId));

        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with id: " + appointmentId));

        String message = "Reminder: Appointment #" + appointmentId + " is scheduled on "
                + appointment.getAppointmentDate() + " for patient " + patient.getName();

        String recipient;
        String result;

        if (patient.getEmail() != null && !patient.getEmail().isBlank()) {
            recipient = patient.getEmail();
            result = sendEmail(recipient, message);
        } else if (patient.getPhoneNo() != null && !patient.getPhoneNo().isBlank()) {
            recipient = patient.getPhoneNo();
            result = sendSMS(recipient, message);
        } else {
            throw new ResourceNotFoundException("No valid contact found for patient id: " + patientId);
        }

        NotificationLog log = new NotificationLog(
                "APPOINTMENT_REMINDER",
                recipient,
                message,
                LocalDateTime.now(),
                "SENT"
        );
        log.setPatient(patient);
        log.setAppointment(appointment);
        notificationLogRepository.save(log);

        return result;
    }

    @Override
    public String sendTestResultNotification(Integer patientId) {
        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with id: " + patientId));

        List<TestResult> results = testResultRepository.findByAppointment_Patient_PatientId(patientId);

        if (results == null || results.isEmpty()) {
            throw new ResourceNotFoundException("No test results found for patient id: " + patientId);
        }

        String message = "Your test results are available. Please check your account.";

        String recipient;
        String result;

        if (patient.getEmail() != null && !patient.getEmail().isBlank()) {
            recipient = patient.getEmail();
            result = sendEmail(recipient, message);
        } else if (patient.getPhoneNo() != null && !patient.getPhoneNo().isBlank()) {
            recipient = patient.getPhoneNo();
            result = sendSMS(recipient, message);
        } else {
            throw new ResourceNotFoundException("No valid contact found for patient id: " + patientId);
        }

        NotificationLog log = new NotificationLog(
                "TEST_RESULT",
                recipient,
                message,
                LocalDateTime.now(),
                "SENT"
        );
        log.setPatient(patient);
        notificationLogRepository.save(log);

        return result;
    }

    @Override
    public String sendEmail(String email, String message) {
        try {
            SimpleMailMessage mailMessage = new SimpleMailMessage();
            mailMessage.setTo(email);
            mailMessage.setSubject("MediBridge Notification");
            mailMessage.setText(message);
            mailMessage.setFrom("YOUR_GMAIL_ADDRESS@gmail.com");

            mailSender.send(mailMessage);
            return "Email sent to " + email + " | Message: " + message;
        } catch (Exception ex) {
            throw new RuntimeException("Failed to send email: " + ex.getMessage(), ex);
        }
    }

    @Override
    public String sendSMS(String phone, String message) {
        return "SMS sent to " + phone + " | Message: " + message;
    }

    @Override
    public List<NotificationLog> getNotificationLogsByPatient(Integer patientId) {
        List<NotificationLog> logs = notificationLogRepository.findByPatient_PatientId(patientId);
        if (logs == null || logs.isEmpty()) {
            throw new ResourceNotFoundException("No notification logs found for patient id: " + patientId);
        }
        return logs;
    }

    @Override
    public List<NotificationLog> getNotificationLogsByAppointment(Integer appointmentId) {
        List<NotificationLog> logs = notificationLogRepository.findByAppointment_Id(appointmentId);
        if (logs == null || logs.isEmpty()) {
            throw new ResourceNotFoundException("No notification logs found for appointment id: " + appointmentId);
        }
        return logs;
    }
}