package com.healthcare.healthcare_system.controller;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.healthcare.healthcare_system.dto.NotificationLogDTO;
import com.healthcare.healthcare_system.entity.NotificationLog;
import com.healthcare.healthcare_system.service.NotificationService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/notifications")
@Tag(name = "Notification Controller", description = "APIs for sending and viewing notifications")
public class NotificationController {

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private com.healthcare.healthcare_system.repository.NotificationLogRepository notificationLogRepository;

    private NotificationLogDTO mapToDTO(NotificationLog log) {
        if (log == null) {
            return null;
        }

        NotificationLogDTO dto = new NotificationLogDTO();
        dto.setId(log.getId());
        dto.setNotificationType(log.getNotificationType());
        dto.setRecipient(log.getRecipient());
        dto.setMessage(log.getMessage());
        dto.setSentAt(log.getSentAt());
        dto.setStatus(log.getStatus());

        if (log.getPatient() != null) {
            dto.setPatientId(log.getPatient().getPatientId());
        }

        if (log.getAppointment() != null) {
            dto.setAppointmentId(log.getAppointment().getId());
        }

        return dto;
    }

    @GetMapping("/all")
    @Operation(summary = "Get all notification logs", description = "Returns all notification logs in the system (admin)")
    public List<NotificationLogDTO> getAllNotificationLogs() {
        return notificationLogRepository.findAll()
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @PostMapping("/appointment-reminder/{patientId}/{appointmentId}")
    @Operation(summary = "Send appointment reminder", description = "Sends reminder for appointment")
    public String sendAppointmentReminder(@PathVariable Integer patientId,
                                          @PathVariable Integer appointmentId) {
        return notificationService.sendAppointmentReminder(patientId, appointmentId);
    }

    @PostMapping("/test-result/{patientId}")
    @Operation(summary = "Send test result notification", description = "Notifies patient about test results")
    public String sendTestResultNotification(@PathVariable Integer patientId) {
        return notificationService.sendTestResultNotification(patientId);
    }

    @PostMapping("/email")
    @Operation(summary = "Send email", description = "Sends an email notification")
    public String sendEmail(@RequestParam String email, @RequestParam String message) {
        return notificationService.sendEmail(email, message);
    }

    @PostMapping("/sms")
    @Operation(summary = "Send SMS", description = "Sends SMS notification")
    public String sendSMS(@RequestParam String phone, @RequestParam String message) {
        return notificationService.sendSMS(phone, message);
    }

    @GetMapping("/patient/{patientId}")
    @Operation(summary = "Get notifications by patient", description = "Fetch notification logs by patient")
    public List<NotificationLogDTO> getNotificationLogsByPatient(@PathVariable Integer patientId) {
        return notificationService.getNotificationLogsByPatient(patientId)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @GetMapping("/appointment/{appointmentId}")
    @Operation(summary = "Get notifications by appointment", description = "Fetch notification logs by appointment")
    public List<NotificationLogDTO> getNotificationLogsByAppointment(@PathVariable Integer appointmentId) {
        return notificationService.getNotificationLogsByAppointment(appointmentId)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }
}