package com.healthcare.healthcare_system.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.time.LocalDate;
import java.util.*;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.healthcare.healthcare_system.entity.Appointment;
import com.healthcare.healthcare_system.entity.Appointment.ApprovalStatus;
import com.healthcare.healthcare_system.entity.DiagnosticCenter;
import com.healthcare.healthcare_system.entity.DiagnosticTest;
import com.healthcare.healthcare_system.entity.Patient;
import com.healthcare.healthcare_system.entity.Payment;
import com.healthcare.healthcare_system.exception.BadRequestException;
import com.healthcare.healthcare_system.exception.ResourceNotFoundException;
import com.healthcare.healthcare_system.repository.AppointmentRepository;

@ExtendWith(MockitoExtension.class)
class AppointmentServiceImplTest {

    @Mock
    private AppointmentRepository appointmentRepository;

    @InjectMocks
    private AppointmentServiceImpl appointmentService;

    private Appointment createValidAppointment() {
        Appointment appt = new Appointment();
        appt.setPatient(new Patient());
        appt.setDiagnosticCenter(new DiagnosticCenter());
        appt.setDiagnosticTests(Set.of(new DiagnosticTest()));
        return appt;
    }

    @Test
    void addAppointment_ValidData_SavesWithPendingStatus() {
        Appointment appt = createValidAppointment();
        when(appointmentRepository.save(appt)).thenReturn(appt);

        Appointment result = appointmentService.addAppointment(appt);

        assertEquals(ApprovalStatus.PENDING, result.getApprovalStatus());
        verify(appointmentRepository).save(appt);
    }

    @Test
    void addAppointment_NullPatient_ThrowsBadRequest() {
        Appointment appt = createValidAppointment();
        appt.setPatient(null);

        assertThrows(BadRequestException.class,
                () -> appointmentService.addAppointment(appt));
    }

    @Test
    void addAppointment_NullCenter_ThrowsBadRequest() {
        Appointment appt = createValidAppointment();
        appt.setDiagnosticCenter(null);

        assertThrows(BadRequestException.class,
                () -> appointmentService.addAppointment(appt));
    }

    @Test
    void addAppointment_EmptyTests_ThrowsBadRequest() {
        Appointment appt = createValidAppointment();
        appt.setDiagnosticTests(new HashSet<>());

        assertThrows(BadRequestException.class,
                () -> appointmentService.addAppointment(appt));
    }

    @Test
    void viewAppointment_Found_ReturnsAppointment() {
        Appointment appt = new Appointment();
        appt.setId(1);
        when(appointmentRepository.findById(1)).thenReturn(Optional.of(appt));

        Appointment result = appointmentService.viewAppointment(1);

        assertEquals(1, result.getId());
    }

    @Test
    void viewAppointment_NotFound_ThrowsResourceNotFound() {
        when(appointmentRepository.findById(99)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> appointmentService.viewAppointment(99));
    }

    @Test
    void updateAppointment_NullId_ThrowsBadRequest() {
        Appointment appt = new Appointment();

        assertThrows(BadRequestException.class,
                () -> appointmentService.updateAppointment(appt));
    }

    @Test
    void updateAppointment_NotFound_ThrowsResourceNotFound() {
        Appointment appt = new Appointment();
        appt.setId(99);
        when(appointmentRepository.findById(99)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> appointmentService.updateAppointment(appt));
    }

    @Test
    void removeAppointment_Valid_DeletesAndReturns() {
        Appointment appt = new Appointment();
        appt.setId(1);
        when(appointmentRepository.findById(1)).thenReturn(Optional.of(appt));

        Appointment result = appointmentService.removeAppointment(appt);

        assertNotNull(result);
        verify(appointmentRepository).delete(appt);
    }

    @Test
    void removeAppointment_NullAppointment_ThrowsBadRequest() {
        assertThrows(BadRequestException.class,
                () -> appointmentService.removeAppointment(null));
    }

    @Test
    void approveAppointment_SetsApproved() {
        Appointment appt = new Appointment();
        appt.setId(1);
        when(appointmentRepository.findById(1)).thenReturn(Optional.of(appt));
        when(appointmentRepository.save(appt)).thenReturn(appt);

        Appointment result = appointmentService.approveAppointment(1);

        assertEquals(ApprovalStatus.APPROVED, result.getApprovalStatus());
    }

    @Test
    void rejectAppointment_SetsRejected() {
        Appointment appt = new Appointment();
        appt.setId(1);
        when(appointmentRepository.findById(1)).thenReturn(Optional.of(appt));
        when(appointmentRepository.save(appt)).thenReturn(appt);

        Appointment result = appointmentService.rejectAppointment(1);

        assertEquals(ApprovalStatus.REJECTED, result.getApprovalStatus());
    }

    @Test
    void rescheduleAppointment_ValidFutureDate_Reschedules() {
        Appointment appt = new Appointment();
        appt.setId(1);
        LocalDate futureDate = LocalDate.now().plusDays(7);
        when(appointmentRepository.findById(1)).thenReturn(Optional.of(appt));
        when(appointmentRepository.save(appt)).thenReturn(appt);

        Appointment result = appointmentService.rescheduleAppointment(1, futureDate);

        assertEquals(futureDate, result.getAppointmentDate());
        assertEquals(ApprovalStatus.PENDING, result.getApprovalStatus());
    }

    @Test
    void rescheduleAppointment_PastDate_ThrowsBadRequest() {
        Appointment appt = new Appointment();
        appt.setId(1);
        when(appointmentRepository.findById(1)).thenReturn(Optional.of(appt));

        assertThrows(BadRequestException.class,
                () -> appointmentService.rescheduleAppointment(1, LocalDate.now().minusDays(1)));
    }

    @Test
    void rescheduleAppointment_PaidAppointment_ThrowsBadRequest() {
        Appointment appt = new Appointment();
        appt.setId(1);
        Payment payment = new Payment();
        payment.setPaymentStatus(Payment.PaymentStatus.SUCCESS);
        appt.setPayment(payment);
        when(appointmentRepository.findById(1)).thenReturn(Optional.of(appt));

        assertThrows(BadRequestException.class,
                () -> appointmentService.rescheduleAppointment(1, LocalDate.now().plusDays(7)));
    }

    @Test
    void viewAppointmentsByStatus_InvalidStatus_ThrowsBadRequest() {
        assertThrows(BadRequestException.class,
                () -> appointmentService.viewAppointmentsByStatus("INVALID"));
    }
}
