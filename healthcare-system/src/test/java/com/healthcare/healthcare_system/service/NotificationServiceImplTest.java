package com.healthcare.healthcare_system.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import java.time.LocalDate;
import java.util.*;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;

import com.healthcare.healthcare_system.entity.Appointment;
import com.healthcare.healthcare_system.entity.NotificationLog;
import com.healthcare.healthcare_system.entity.Patient;
import com.healthcare.healthcare_system.entity.TestResult;
import com.healthcare.healthcare_system.exception.ResourceNotFoundException;
import com.healthcare.healthcare_system.repository.AppointmentRepository;
import com.healthcare.healthcare_system.repository.NotificationLogRepository;
import com.healthcare.healthcare_system.repository.PatientRepository;
import com.healthcare.healthcare_system.repository.TestResultRepository;

@ExtendWith(MockitoExtension.class)
class NotificationServiceImplTest {

    @Mock private PatientRepository patientRepository;
    @Mock private AppointmentRepository appointmentRepository;
    @Mock private TestResultRepository testResultRepository;
    @Mock private NotificationLogRepository notificationLogRepository;
    @Mock private JavaMailSender mailSender;

    @InjectMocks
    private NotificationServiceImpl service;

    @Test
    void sendAppointmentReminder_ViaEmail_Success() {
        Patient patient = new Patient();
        patient.setPatientId(1);
        patient.setName("John");
        patient.setEmail("john@test.com");

        Appointment appt = new Appointment();
        appt.setId(1);
        appt.setAppointmentDate(LocalDate.now().plusDays(1));

        when(patientRepository.findById(1)).thenReturn(Optional.of(patient));
        when(appointmentRepository.findById(1)).thenReturn(Optional.of(appt));
        doNothing().when(mailSender).send(any(SimpleMailMessage.class));
        when(notificationLogRepository.save(any(NotificationLog.class))).thenAnswer(inv -> inv.getArgument(0));

        String result = service.sendAppointmentReminder(1, 1);

        assertTrue(result.contains("Email sent to john@test.com"));
        verify(notificationLogRepository).save(any(NotificationLog.class));
    }

    @Test
    void sendAppointmentReminder_ViaSMS_WhenNoEmail() {
        Patient patient = new Patient();
        patient.setPatientId(1);
        patient.setName("John");
        patient.setPhoneNo("9876543210");

        Appointment appt = new Appointment();
        appt.setId(1);
        appt.setAppointmentDate(LocalDate.now());

        when(patientRepository.findById(1)).thenReturn(Optional.of(patient));
        when(appointmentRepository.findById(1)).thenReturn(Optional.of(appt));
        when(notificationLogRepository.save(any(NotificationLog.class))).thenAnswer(inv -> inv.getArgument(0));

        String result = service.sendAppointmentReminder(1, 1);

        assertTrue(result.contains("SMS sent to 9876543210"));
    }

    @Test
    void sendAppointmentReminder_PatientNotFound_Throws() {
        when(patientRepository.findById(99)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> service.sendAppointmentReminder(99, 1));
    }

    @Test
    void sendAppointmentReminder_AppointmentNotFound_Throws() {
        Patient patient = new Patient();
        when(patientRepository.findById(1)).thenReturn(Optional.of(patient));
        when(appointmentRepository.findById(99)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> service.sendAppointmentReminder(1, 99));
    }

    @Test
    void sendAppointmentReminder_NoContact_Throws() {
        Patient patient = new Patient();
        patient.setPatientId(1);
        Appointment appt = new Appointment();
        appt.setId(1);
        appt.setAppointmentDate(LocalDate.now());

        when(patientRepository.findById(1)).thenReturn(Optional.of(patient));
        when(appointmentRepository.findById(1)).thenReturn(Optional.of(appt));

        assertThrows(ResourceNotFoundException.class,
                () -> service.sendAppointmentReminder(1, 1));
    }

    @Test
    void sendTestResultNotification_Success() {
        Patient patient = new Patient();
        patient.setPatientId(1);
        patient.setEmail("john@test.com");
        TestResult tr = new TestResult();

        when(patientRepository.findById(1)).thenReturn(Optional.of(patient));
        when(testResultRepository.findByAppointment_Patient_PatientId(1)).thenReturn(List.of(tr));
        doNothing().when(mailSender).send(any(SimpleMailMessage.class));
        when(notificationLogRepository.save(any(NotificationLog.class))).thenAnswer(inv -> inv.getArgument(0));

        String result = service.sendTestResultNotification(1);

        assertTrue(result.contains("Email sent"));
    }

    @Test
    void sendTestResultNotification_NoResults_Throws() {
        Patient patient = new Patient();
        when(patientRepository.findById(1)).thenReturn(Optional.of(patient));
        when(testResultRepository.findByAppointment_Patient_PatientId(1)).thenReturn(List.of());

        assertThrows(ResourceNotFoundException.class,
                () -> service.sendTestResultNotification(1));
    }

    @Test
    void sendEmail_Success() {
        doNothing().when(mailSender).send(any(SimpleMailMessage.class));

        String result = service.sendEmail("test@test.com", "Hello");

        assertTrue(result.contains("Email sent to test@test.com"));
    }

    @Test
    void sendEmail_Failure_ThrowsRuntimeException() {
        doThrow(new RuntimeException("SMTP error")).when(mailSender).send(any(SimpleMailMessage.class));

        assertThrows(RuntimeException.class,
                () -> service.sendEmail("test@test.com", "Hello"));
    }

    @Test
    void getNotificationLogsByPatient_Empty_Throws() {
        when(notificationLogRepository.findByPatient_PatientId(99)).thenReturn(List.of());

        assertThrows(ResourceNotFoundException.class,
                () -> service.getNotificationLogsByPatient(99));
    }

    @Test
    void getNotificationLogsByAppointment_Empty_Throws() {
        when(notificationLogRepository.findByAppointment_Id(99)).thenReturn(List.of());

        assertThrows(ResourceNotFoundException.class,
                () -> service.getNotificationLogsByAppointment(99));
    }
}
