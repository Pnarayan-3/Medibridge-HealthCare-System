package com.healthcare.healthcare_system.repository;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import com.healthcare.healthcare_system.entity.PurchasedHealthPlan;
import com.healthcare.healthcare_system.entity.PurchasedHealthPlan.SubscriptionStatus;

public interface PurchasedHealthPlanRepository extends JpaRepository<PurchasedHealthPlan, Integer> {
    List<PurchasedHealthPlan> findByPatient_PatientId(Integer patientId);
    List<PurchasedHealthPlan> findByPatient_User_Username(String username);
    List<PurchasedHealthPlan> findByStatusAndEndDateBefore(SubscriptionStatus status, LocalDate date);
    List<PurchasedHealthPlan> findByPurchaseDateBetween(LocalDate start, LocalDate end);
}