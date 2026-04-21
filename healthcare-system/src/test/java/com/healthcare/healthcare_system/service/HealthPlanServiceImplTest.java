package com.healthcare.healthcare_system.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.*;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.healthcare.healthcare_system.entity.HealthPlan;
import com.healthcare.healthcare_system.exception.BadRequestException;
import com.healthcare.healthcare_system.exception.ResourceNotFoundException;
import com.healthcare.healthcare_system.repository.HealthPlanRepository;

@ExtendWith(MockitoExtension.class)
class HealthPlanServiceImplTest {

    @Mock
    private HealthPlanRepository healthPlanRepository;

    @InjectMocks
    private HealthPlanServiceImpl service;

    @Test
    void getAllHealthPlans_ReturnsList() {
        when(healthPlanRepository.findAll()).thenReturn(List.of(new HealthPlan()));

        assertEquals(1, service.getAllHealthPlans().size());
    }

    @Test
    void addHealthPlan_Saves() {
        HealthPlan plan = new HealthPlan();
        when(healthPlanRepository.save(plan)).thenReturn(plan);

        HealthPlan result = service.addHealthPlan(plan);

        assertNotNull(result);
    }

    @Test
    void updateHealthPlan_NullId_ThrowsBadRequest() {
        HealthPlan plan = new HealthPlan();

        assertThrows(BadRequestException.class,
                () -> service.updateHealthPlan(plan));
    }

    @Test
    void updateHealthPlan_NotFound_Throws() {
        HealthPlan plan = new HealthPlan();
        plan.setId(99);
        when(healthPlanRepository.findById(99)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> service.updateHealthPlan(plan));
    }

    @Test
    void getHealthPlanById_Found() {
        HealthPlan plan = new HealthPlan();
        plan.setId(1);
        when(healthPlanRepository.findById(1)).thenReturn(Optional.of(plan));

        HealthPlan result = service.getHealthPlanById(1);

        assertEquals(1, result.getId());
    }

    @Test
    void getHealthPlanById_NotFound_Throws() {
        when(healthPlanRepository.findById(99)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> service.getHealthPlanById(99));
    }

    @Test
    void removeHealthPlan_Valid_Deletes() {
        HealthPlan plan = new HealthPlan();
        plan.setId(1);
        when(healthPlanRepository.findById(1)).thenReturn(Optional.of(plan));

        HealthPlan result = service.removeHealthPlan(1);

        assertNotNull(result);
        verify(healthPlanRepository).delete(plan);
    }

    @Test
    void filterHealthPlans_ByNameAndPrice() {
        HealthPlan p1 = new HealthPlan();
        p1.setPlanName("Cardiac Care Plan");
        p1.setPrice(2000);
        p1.setValidityDays(365);

        HealthPlan p2 = new HealthPlan();
        p2.setPlanName("Basic Plan");
        p2.setPrice(500);
        p2.setValidityDays(180);

        when(healthPlanRepository.findAll()).thenReturn(List.of(p1, p2));

        List<HealthPlan> result = service.filterHealthPlans("Cardiac", 1000.0, 3000.0, null, null);

        assertEquals(1, result.size());
        assertEquals("Cardiac Care Plan", result.get(0).getPlanName());
    }

    @Test
    void getHealthPlanByName_NotFound_Throws() {
        when(healthPlanRepository.findByPlanName("Unknown")).thenReturn(null);

        assertThrows(ResourceNotFoundException.class,
                () -> service.getHealthPlanByName("Unknown"));
    }
}
