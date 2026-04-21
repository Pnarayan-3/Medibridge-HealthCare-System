package com.healthcare.healthcare_system.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.healthcare.healthcare_system.entity.Appointment;
import com.healthcare.healthcare_system.entity.DiagnosticCenter;
import com.healthcare.healthcare_system.entity.DiagnosticTest;
import com.healthcare.healthcare_system.entity.User;
import com.healthcare.healthcare_system.exception.BadRequestException;
import com.healthcare.healthcare_system.exception.ResourceNotFoundException;
import com.healthcare.healthcare_system.repository.AppointmentRepository;
import com.healthcare.healthcare_system.repository.DiagnosticCenterRepository;
import com.healthcare.healthcare_system.repository.DiagnosticTestRepository;
import com.healthcare.healthcare_system.repository.NotificationLogRepository;
import com.healthcare.healthcare_system.repository.UserRepository;

@ExtendWith(MockitoExtension.class)
class AdminServiceImplTest {

    @Mock private UserRepository userRepository;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private AppointmentRepository appointmentRepository;
    @Mock private DiagnosticCenterRepository diagnosticCenterRepository;
    @Mock private DiagnosticTestRepository diagnosticTestRepository;
    @Mock private NotificationService notificationService;
    @Mock private NotificationLogRepository notificationLogRepository;

    @InjectMocks
    private AdminServiceImpl adminService;

    @Test
    void registerAdmin_ValidInput_CreatesAdminUser() {
        when(passwordEncoder.encode("pass123")).thenReturn("encoded");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));

        User result = adminService.registerAdmin("admin1", "pass123");

        assertEquals("admin1", result.getUsername());
        assertEquals(User.Role.ADMIN, result.getRole());
        verify(passwordEncoder).encode("pass123");
    }

    @Test
    void registerAdmin_BlankUsername_ThrowsBadRequest() {
        assertThrows(BadRequestException.class,
                () -> adminService.registerAdmin("", "pass123"));
    }

    @Test
    void registerAdmin_NullUsername_ThrowsBadRequest() {
        assertThrows(BadRequestException.class,
                () -> adminService.registerAdmin(null, "pass123"));
    }

    @Test
    void registerAdmin_BlankPassword_ThrowsBadRequest() {
        assertThrows(BadRequestException.class,
                () -> adminService.registerAdmin("admin1", ""));
    }

    @Test
    void approveAppointment_SetsStatusApproved() {
        Appointment appt = new Appointment();
        appt.setId(1);
        when(appointmentRepository.findById(1)).thenReturn(Optional.of(appt));
        when(appointmentRepository.save(appt)).thenReturn(appt);

        Appointment result = adminService.approveAppointment(1);

        assertEquals(Appointment.ApprovalStatus.APPROVED, result.getApprovalStatus());
    }

    @Test
    void approveAppointment_NotFound_ThrowsResourceNotFound() {
        when(appointmentRepository.findById(99)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> adminService.approveAppointment(99));
    }

    @Test
    void rejectAppointment_SetsStatusRejected() {
        Appointment appt = new Appointment();
        appt.setId(1);
        when(appointmentRepository.findById(1)).thenReturn(Optional.of(appt));
        when(appointmentRepository.save(appt)).thenReturn(appt);

        Appointment result = adminService.rejectAppointment(1);

        assertEquals(Appointment.ApprovalStatus.REJECTED, result.getApprovalStatus());
    }

    @Test
    void viewAllAppointments_ReturnsList() {
        List<Appointment> list = Arrays.asList(new Appointment(), new Appointment());
        when(appointmentRepository.findAll()).thenReturn(list);

        List<Appointment> result = adminService.viewAllAppointments();

        assertEquals(2, result.size());
    }

    @Test
    void addDiagnosticCenter_Saves() {
        DiagnosticCenter center = new DiagnosticCenter();
        when(diagnosticCenterRepository.save(center)).thenReturn(center);

        DiagnosticCenter result = adminService.addDiagnosticCenter(center);

        assertNotNull(result);
        verify(diagnosticCenterRepository).save(center);
    }

    @Test
    void removeDiagnosticCenter_NotFound_ThrowsException() {
        when(diagnosticCenterRepository.findById(99)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> adminService.removeDiagnosticCenter(99));
    }

    @Test
    void removeDiagnosticTest_NotFound_ThrowsException() {
        when(diagnosticTestRepository.findById(99)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> adminService.removeDiagnosticTest(99));
    }
}
