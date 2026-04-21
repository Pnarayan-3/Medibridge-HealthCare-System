package com.healthcare.healthcare_system.service;

import java.util.List;

import com.healthcare.healthcare_system.entity.NotificationLog;

public interface NotificationService {

    String sendAppointmentReminder(Integer patientId, Integer appointmentId);

    String sendTestResultNotification(Integer patientId);

    String sendEmail(String email, String message);

    String sendSMS(String phone, String message);

    List<NotificationLog> getNotificationLogsByPatient(Integer patientId);

    List<NotificationLog> getNotificationLogsByAppointment(Integer appointmentId);
}