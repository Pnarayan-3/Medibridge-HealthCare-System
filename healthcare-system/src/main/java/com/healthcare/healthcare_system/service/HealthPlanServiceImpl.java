package com.healthcare.healthcare_system.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.healthcare.healthcare_system.entity.HealthPlan;
import com.healthcare.healthcare_system.exception.BadRequestException;
import com.healthcare.healthcare_system.exception.ResourceNotFoundException;
import com.healthcare.healthcare_system.repository.HealthPlanRepository;

@Service
public class HealthPlanServiceImpl implements HealthPlanService {

    @Autowired
    private HealthPlanRepository healthPlanRepository;

    @Override
    public List<HealthPlan> getAllHealthPlans() {
        return healthPlanRepository.findAll();
    }

    @Override
    public HealthPlan addHealthPlan(HealthPlan healthPlan) {
        return healthPlanRepository.save(healthPlan);
    }

    @Override
    public HealthPlan updateHealthPlan(HealthPlan healthPlan) {
        if (healthPlan.getId() == null) {
            throw new BadRequestException("Plan ID is required for update");
        }

        healthPlanRepository.findById(healthPlan.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Health plan not found with id: " + healthPlan.getId()));

        return healthPlanRepository.save(healthPlan);
    }

    @Override
    public HealthPlan getHealthPlanById(Integer planId) {
        return healthPlanRepository.findById(planId)
                .orElseThrow(() -> new ResourceNotFoundException("Health plan not found with id: " + planId));
    }
    
    @Override
    public HealthPlan removeHealthPlan(Integer planId) {
        HealthPlan plan = healthPlanRepository.findById(planId)
                .orElseThrow(() -> new ResourceNotFoundException("Health plan not found with id: " + planId));

        healthPlanRepository.delete(plan);
        return plan;
    }

    @Override
    public List<HealthPlan> filterHealthPlans(String name, Double minPrice, Double maxPrice, Integer minValidity, Integer maxValidity) {
        return healthPlanRepository.findAll().stream()
                .filter(p -> name == null || name.isBlank() || p.getPlanName().toLowerCase().contains(name.trim().toLowerCase()))
                .filter(p -> minPrice == null || p.getPrice() >= minPrice)
                .filter(p -> maxPrice == null || p.getPrice() <= maxPrice)
                .filter(p -> minValidity == null || p.getValidityDays() >= minValidity)
                .filter(p -> maxValidity == null || p.getValidityDays() <= maxValidity)
                .toList();
    }

    @Override
    public HealthPlan getHealthPlanByName(String planName) {
        HealthPlan plan = healthPlanRepository.findByPlanName(planName);
        if (plan == null) {
            throw new ResourceNotFoundException("Health plan not found with name: " + planName);
        }
        return plan;
    }
}