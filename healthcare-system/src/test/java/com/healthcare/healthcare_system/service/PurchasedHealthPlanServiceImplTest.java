package com.healthcare.healthcare_system.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import java.util.*;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.healthcare.healthcare_system.entity.HealthPlan;
import com.healthcare.healthcare_system.entity.Patient;
import com.healthcare.healthcare_system.entity.PurchasedHealthPlan;
import com.healthcare.healthcare_system.exception.BadRequestException;
import com.healthcare.healthcare_system.exception.ResourceNotFoundException;
import com.healthcare.healthcare_system.repository.HealthPlanRepository;
import com.healthcare.healthcare_system.repository.PatientRepository;
import com.healthcare.healthcare_system.repository.PurchasedHealthPlanRepository;

@ExtendWith(MockitoExtension.class)
class PurchasedHealthPlanServiceImplTest {

    @Mock private PurchasedHealthPlanRepository purchasedHealthPlanRepository;
    @Mock private PatientRepository patientRepository;
    @Mock private HealthPlanRepository healthPlanRepository;

    @InjectMocks
    private PurchasedHealthPlanServiceImpl service;

    @Test
    void purchasePlan_Valid_CreatesWithPayment() {
        Patient patient = new Patient();
        patient.setPatientId(1);
        HealthPlan plan = new HealthPlan();
        plan.setId(1);
        plan.setPrice(2500);
        plan.setActive(true);
        plan.setValidityDays(365);

        when(patientRepository.findById(1)).thenReturn(Optional.of(patient));
        when(healthPlanRepository.findById(1)).thenReturn(Optional.of(plan));
        when(purchasedHealthPlanRepository.save(any(PurchasedHealthPlan.class)))
                .thenAnswer(inv -> inv.getArgument(0));

        PurchasedHealthPlan result = service.purchasePlan(1, 1, "UPI");

        assertNotNull(result);
        assertNotNull(result.getPayment());
        assertEquals(2500, result.getPayment().getAmount());
        assertEquals(PurchasedHealthPlan.SubscriptionStatus.ACTIVE, result.getStatus());
    }

    @Test
    void purchasePlan_PatientNotFound_Throws() {
        when(patientRepository.findById(99)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> service.purchasePlan(99, 1, "UPI"));
    }

    @Test
    void purchasePlan_PlanNotFound_Throws() {
        Patient patient = new Patient();
        when(patientRepository.findById(1)).thenReturn(Optional.of(patient));
        when(healthPlanRepository.findById(99)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> service.purchasePlan(1, 99, "UPI"));
    }

    @Test
    void purchasePlan_InactivePlan_ThrowsBadRequest() {
        Patient patient = new Patient();
        HealthPlan plan = new HealthPlan();
        plan.setActive(false);
        when(patientRepository.findById(1)).thenReturn(Optional.of(patient));
        when(healthPlanRepository.findById(1)).thenReturn(Optional.of(plan));

        assertThrows(BadRequestException.class,
                () -> service.purchasePlan(1, 1, "UPI"));
    }

    @Test
    void getPurchasedPlansByPatientId_Found() {
        List<PurchasedHealthPlan> list = List.of(new PurchasedHealthPlan());
        when(purchasedHealthPlanRepository.findByPatient_PatientId(1)).thenReturn(list);

        List<PurchasedHealthPlan> result = service.getPurchasedPlansByPatientId(1);

        assertEquals(1, result.size());
    }

    @Test
    void getPurchasedPlansByPatientId_Empty_Throws() {
        when(purchasedHealthPlanRepository.findByPatient_PatientId(99)).thenReturn(List.of());

        assertThrows(ResourceNotFoundException.class,
                () -> service.getPurchasedPlansByPatientId(99));
    }

    @Test
    void getPurchasedPlansByUsername_Empty_Throws() {
        when(purchasedHealthPlanRepository.findByPatient_User_Username("unknown")).thenReturn(List.of());

        assertThrows(ResourceNotFoundException.class,
                () -> service.getPurchasedPlansByUsername("unknown"));
    }

    @Test
    void cancelPurchasedPlan_Valid_SetsCancelled() {
        PurchasedHealthPlan plan = new PurchasedHealthPlan();
        when(purchasedHealthPlanRepository.findById(1)).thenReturn(Optional.of(plan));
        when(purchasedHealthPlanRepository.save(plan)).thenReturn(plan);

        PurchasedHealthPlan result = service.cancelPurchasedPlan(1);

        assertEquals(PurchasedHealthPlan.SubscriptionStatus.CANCELLED, result.getStatus());
    }
}
