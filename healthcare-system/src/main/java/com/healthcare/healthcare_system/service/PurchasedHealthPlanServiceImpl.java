package com.healthcare.healthcare_system.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.healthcare.healthcare_system.entity.HealthPlan;
import com.healthcare.healthcare_system.entity.Patient;
import com.healthcare.healthcare_system.entity.Payment;
import com.healthcare.healthcare_system.entity.PurchasedHealthPlan;
import com.healthcare.healthcare_system.exception.BadRequestException;
import com.healthcare.healthcare_system.exception.ResourceNotFoundException;
import com.healthcare.healthcare_system.repository.HealthPlanRepository;
import com.healthcare.healthcare_system.repository.PatientRepository;
import com.healthcare.healthcare_system.repository.PurchasedHealthPlanRepository;

@Service
public class PurchasedHealthPlanServiceImpl implements PurchasedHealthPlanService {

    @Autowired
    private PurchasedHealthPlanRepository purchasedHealthPlanRepository;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private HealthPlanRepository healthPlanRepository;

    @Override
    public PurchasedHealthPlan purchasePlan(Integer patientId, Integer planId, String paymentMode) {
        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with id: " + patientId));

        HealthPlan plan = healthPlanRepository.findById(planId)
                .orElseThrow(() -> new ResourceNotFoundException("Health plan not found with id: " + planId));

        if (!plan.isActive()) {
            throw new BadRequestException("Selected health plan is inactive");
        }

        Payment payment = new Payment();
        payment.setAmount(plan.getPrice());
        payment.setPaymentMode(paymentMode);
        payment.setTransactionRef(UUID.randomUUID().toString());
        payment.setPaidAt(LocalDateTime.now());
        payment.setPaymentStatus(Payment.PaymentStatus.SUCCESS);

        PurchasedHealthPlan purchasedPlan = new PurchasedHealthPlan();
        purchasedPlan.setPatient(patient);
        purchasedPlan.setHealthPlan(plan);
        purchasedPlan.setPurchaseDate(LocalDate.now());
        purchasedPlan.setStartDate(LocalDate.now());
        purchasedPlan.setEndDate(LocalDate.now().plusDays(plan.getValidityDays()));
        purchasedPlan.setStatus(PurchasedHealthPlan.SubscriptionStatus.ACTIVE);
        purchasedPlan.setPayment(payment);

        return purchasedHealthPlanRepository.save(purchasedPlan);
    }

    @Override
    public List<PurchasedHealthPlan> getPurchasedPlansByPatientId(Integer patientId) {
        List<PurchasedHealthPlan> plans = purchasedHealthPlanRepository.findByPatient_PatientId(patientId);
        if (plans == null || plans.isEmpty()) {
            throw new ResourceNotFoundException("No purchased plans found for patient id: " + patientId);
        }
        return plans;
    }

    @Override
    public List<PurchasedHealthPlan> getPurchasedPlansByUsername(String username) {
        List<PurchasedHealthPlan> plans = purchasedHealthPlanRepository.findByPatient_User_Username(username);
        if (plans == null || plans.isEmpty()) {
            throw new ResourceNotFoundException("No purchased plans found for username: " + username);
        }
        return plans;
    }

    @Override
    public PurchasedHealthPlan cancelPurchasedPlan(Integer purchasedPlanId) {
        PurchasedHealthPlan purchasedPlan = purchasedHealthPlanRepository.findById(purchasedPlanId)
                .orElseThrow(() -> new ResourceNotFoundException("Purchased plan not found with id: " + purchasedPlanId));

        purchasedPlan.setStatus(PurchasedHealthPlan.SubscriptionStatus.CANCELLED);
        return purchasedHealthPlanRepository.save(purchasedPlan);
    }
}