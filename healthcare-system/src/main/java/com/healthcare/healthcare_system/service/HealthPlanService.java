package com.healthcare.healthcare_system.service;

import java.util.List;

import com.healthcare.healthcare_system.entity.HealthPlan;

public interface HealthPlanService {

    List<HealthPlan> getAllHealthPlans();

    HealthPlan addHealthPlan(HealthPlan healthPlan);

    HealthPlan updateHealthPlan(HealthPlan healthPlan);

    HealthPlan getHealthPlanById(Integer planId);

    HealthPlan removeHealthPlan(Integer planId);

    HealthPlan getHealthPlanByName(String planName);

    List<HealthPlan> filterHealthPlans(String name, Double minPrice, Double maxPrice, Integer minValidity, Integer maxValidity);
}