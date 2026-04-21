package com.healthcare.healthcare_system.service;

import java.util.List;
import com.healthcare.healthcare_system.entity.PurchasedHealthPlan;

public interface PurchasedHealthPlanService {

    PurchasedHealthPlan purchasePlan(Integer patientId, Integer planId, String paymentMode);

    List<PurchasedHealthPlan> getPurchasedPlansByPatientId(Integer patientId);

    List<PurchasedHealthPlan> getPurchasedPlansByUsername(String username);

    PurchasedHealthPlan cancelPurchasedPlan(Integer purchasedPlanId);
}