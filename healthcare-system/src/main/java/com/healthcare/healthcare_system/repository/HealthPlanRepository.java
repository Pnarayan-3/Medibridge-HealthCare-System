package com.healthcare.healthcare_system.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.healthcare.healthcare_system.entity.HealthPlan;

public interface HealthPlanRepository extends JpaRepository<HealthPlan, Integer> {
    HealthPlan findByPlanName(String planName);
}