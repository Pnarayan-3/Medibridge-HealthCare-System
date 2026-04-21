package com.healthcare.healthcare_system.controller;

import java.util.List;
import java.util.stream.Collectors;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.healthcare.healthcare_system.dto.HealthPlanDTO;
import com.healthcare.healthcare_system.entity.HealthPlan;
import com.healthcare.healthcare_system.service.HealthPlanService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/health-plans")
@Tag(name = "Health Plan Controller", description = "APIs for managing health plans")
public class HealthPlanController {

    @Autowired
    private HealthPlanService healthPlanService;

    private HealthPlanDTO mapToDTO(HealthPlan plan) {
        if (plan == null) {
            return null;
        }
        HealthPlanDTO dto = new HealthPlanDTO();
        dto.setId(plan.getId());
        dto.setPlanName(plan.getPlanName());
        dto.setDescription(plan.getDescription());
        dto.setPrice(plan.getPrice());
        dto.setValidityDays(plan.getValidityDays());
        dto.setActive(plan.isActive());
        dto.setBenefits(plan.getBenefits());
        return dto;
    }

    private HealthPlan mapToEntity(HealthPlanDTO dto) {
        HealthPlan plan = new HealthPlan();
        plan.setPlanName(dto.getPlanName());
        plan.setDescription(dto.getDescription());
        plan.setPrice(dto.getPrice());
        plan.setValidityDays(dto.getValidityDays());
        plan.setActive(dto.isActive());
        plan.setBenefits(dto.getBenefits());
        return plan;
    }

    @GetMapping("/all")
    @Operation(summary = "Get all health plans", description = "Returns the list of all available health plans")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Health plans fetched successfully"),
        @ApiResponse(responseCode = "404", description = "No health plans found")
    })
    public List<HealthPlanDTO> getAllHealthPlans() {
        return healthPlanService.getAllHealthPlans()
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @PostMapping("/add")
    @Operation(summary = "Add health plan", description = "Creates a new health plan")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Health plan created successfully"),
        @ApiResponse(responseCode = "400", description = "Invalid input data")
    })
    public HealthPlanDTO addHealthPlan(@Valid @RequestBody HealthPlanDTO dto) {
        HealthPlan saved = healthPlanService.addHealthPlan(mapToEntity(dto));
        return mapToDTO(saved);
    }

    @PutMapping("/update")
    @Operation(summary = "Update health plan", description = "Updates an existing health plan")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Health plan updated successfully"),
        @ApiResponse(responseCode = "400", description = "Invalid input data"),
        @ApiResponse(responseCode = "404", description = "Health plan not found")
    })
    public HealthPlanDTO updateHealthPlan(@Valid @RequestBody HealthPlanDTO dto) {
        HealthPlan plan = mapToEntity(dto);
        plan.setId(dto.getId());
        HealthPlan updated = healthPlanService.updateHealthPlan(plan);
        return mapToDTO(updated);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get health plan by ID", description = "Returns a health plan by its ID")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Health plan fetched successfully"),
        @ApiResponse(responseCode = "404", description = "Health plan not found")
    })
    public HealthPlanDTO getHealthPlanById(@PathVariable Integer id) {
        return mapToDTO(healthPlanService.getHealthPlanById(id));
    }

    @DeleteMapping("/delete/{id}")
    @Operation(summary = "Delete health plan", description = "Deletes a health plan by ID")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Health plan deleted successfully"),
        @ApiResponse(responseCode = "404", description = "Health plan not found")
    })
    public String removeHealthPlan(@PathVariable Integer id) {
        healthPlanService.removeHealthPlan(id);
        return "Health Plan deleted successfully";
    }

    @GetMapping("/filter")
    @Operation(summary = "Filter health plans", description = "Filter health plans by name, price range, and validity range")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Filtered health plans returned successfully")
    })
    public List<HealthPlanDTO> filterHealthPlans(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice,
            @RequestParam(required = false) Integer minValidity,
            @RequestParam(required = false) Integer maxValidity) {
        return healthPlanService.filterHealthPlans(name, minPrice, maxPrice, minValidity, maxValidity)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @GetMapping("/name/{planName}")
    @Operation(summary = "Get health plan by name", description = "Returns a health plan by its name")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Health plan fetched successfully"),
        @ApiResponse(responseCode = "404", description = "Health plan not found")
    })
    public HealthPlanDTO getHealthPlanByName(@PathVariable String planName) {
        return mapToDTO(healthPlanService.getHealthPlanByName(planName));
    }
}