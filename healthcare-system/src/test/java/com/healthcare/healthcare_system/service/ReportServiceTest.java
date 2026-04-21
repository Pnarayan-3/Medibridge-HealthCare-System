package com.healthcare.healthcare_system.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.healthcare.healthcare_system.entity.Appointment;
import com.healthcare.healthcare_system.entity.ProductOrder;
import com.healthcare.healthcare_system.entity.PurchasedHealthPlan;
import com.healthcare.healthcare_system.repository.AppointmentRepository;
import com.healthcare.healthcare_system.repository.ProductOrderRepository;
import com.healthcare.healthcare_system.repository.PurchasedHealthPlanRepository;

@ExtendWith(MockitoExtension.class)
class ReportServiceTest {

    @Mock private AppointmentRepository appointmentRepository;
    @Mock private ProductOrderRepository productOrderRepository;
    @Mock private PurchasedHealthPlanRepository purchasedHealthPlanRepository;

    @InjectMocks
    private ReportService service;

    @Test
    void generateMonthlyReport_WithData_ReturnsPdfBytes() {
        Appointment appt = new Appointment();
        appt.setId(1);
        appt.setAppointmentDate(LocalDate.of(2026, 4, 10));
        appt.setApprovalStatus(Appointment.ApprovalStatus.APPROVED);

        when(appointmentRepository.findByAppointmentDateBetween(any(LocalDate.class), any(LocalDate.class)))
                .thenReturn(List.of(appt));
        when(productOrderRepository.findByOrderedAtBetween(any(LocalDateTime.class), any(LocalDateTime.class)))
                .thenReturn(List.of());
        when(purchasedHealthPlanRepository.findByPurchaseDateBetween(any(LocalDate.class), any(LocalDate.class)))
                .thenReturn(List.of());

        byte[] result = service.generateMonthlyReport(2026, 4);

        assertNotNull(result);
        assertTrue(result.length > 0);
    }

    @Test
    void generateMonthlyReport_EmptyMonth_ReturnsPdfBytes() {
        when(appointmentRepository.findByAppointmentDateBetween(any(LocalDate.class), any(LocalDate.class)))
                .thenReturn(List.of());
        when(productOrderRepository.findByOrderedAtBetween(any(LocalDateTime.class), any(LocalDateTime.class)))
                .thenReturn(List.of());
        when(purchasedHealthPlanRepository.findByPurchaseDateBetween(any(LocalDate.class), any(LocalDate.class)))
                .thenReturn(List.of());

        byte[] result = service.generateMonthlyReport(2026, 1);

        assertNotNull(result);
        assertTrue(result.length > 0);
    }

    @Test
    void generateMonthlyReport_InvalidMonth_ThrowsException() {
        assertThrows(Exception.class,
                () -> service.generateMonthlyReport(2026, 13));
    }
}
