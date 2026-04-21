package com.healthcare.healthcare_system.controller;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.healthcare.healthcare_system.dto.PurchasedHealthPlanDTO;
import com.healthcare.healthcare_system.entity.PurchasedHealthPlan;
import com.healthcare.healthcare_system.service.PurchasedHealthPlanService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/subscriptions")
@Tag(name = "Purchased Health Plan Controller", description = "APIs for managing purchased health plans")
public class PurchasedHealthPlanController {

    @Autowired
    private PurchasedHealthPlanService purchasedHealthPlanService;

    @Autowired
    private com.healthcare.healthcare_system.repository.PurchasedHealthPlanRepository purchasedHealthPlanRepository;

    private PurchasedHealthPlanDTO mapToDTO(PurchasedHealthPlan plan) {
        if (plan == null) return null;

        PurchasedHealthPlanDTO dto = new PurchasedHealthPlanDTO();
        dto.setId(plan.getId());

        if (plan.getPatient() != null) {
            dto.setPatientId(plan.getPatient().getPatientId());
        }

        if (plan.getHealthPlan() != null) {
            dto.setHealthPlanId(plan.getHealthPlan().getId());
            dto.setHealthPlanName(plan.getHealthPlan().getPlanName());
        }

        dto.setPurchaseDate(plan.getPurchaseDate());
        dto.setStartDate(plan.getStartDate());
        dto.setEndDate(plan.getEndDate());
        dto.setStatus(plan.getStatus() != null ? plan.getStatus().name() : null);

        if (plan.getPayment() != null) {
            dto.setPaymentId(plan.getPayment().getId());
            dto.setPaymentAmount(plan.getPayment().getAmount());
            dto.setPaymentMode(plan.getPayment().getPaymentMode());
            dto.setPaymentStatus(plan.getPayment().getPaymentStatus() != null
                    ? plan.getPayment().getPaymentStatus().name() : null);
            dto.setTransactionRef(plan.getPayment().getTransactionRef());
            dto.setPaidAt(plan.getPayment().getPaidAt());
        }

        return dto;
    }

    @GetMapping("/all")
    @Operation(summary = "Get all purchased plans", description = "Returns all purchased plans in the system (admin)")
    public List<PurchasedHealthPlanDTO> getAllPurchasedPlans() {
        return purchasedHealthPlanRepository.findAll()
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @PostMapping("/purchase/{patientId}/{planId}")
    @Operation(summary = "Purchase health plan", description = "Allows a patient to purchase a health plan")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Plan purchased successfully"),
        @ApiResponse(responseCode = "400", description = "Invalid request"),
        @ApiResponse(responseCode = "404", description = "Patient or plan not found")
    })
    public PurchasedHealthPlanDTO purchasePlan(
            @PathVariable Integer patientId,
            @PathVariable Integer planId,
            @RequestParam(defaultValue = "CARD") String paymentMode) {

        PurchasedHealthPlan saved =
                purchasedHealthPlanService.purchasePlan(patientId, planId, paymentMode);

        return mapToDTO(saved);
    }

    @GetMapping("/patient/{patientId}")
    @Operation(summary = "Get plans by patient ID", description = "Fetch all purchased plans for a given patient")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Plans fetched successfully"),
        @ApiResponse(responseCode = "404", description = "No plans found")
    })
    public List<PurchasedHealthPlanDTO> getPurchasedPlansByPatientId(@PathVariable Integer patientId) {
        return purchasedHealthPlanService.getPurchasedPlansByPatientId(patientId)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @GetMapping("/user/{username}")
    @Operation(summary = "Get plans by username", description = "Fetch all purchased plans for a given username")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Plans fetched successfully"),
        @ApiResponse(responseCode = "404", description = "No plans found")
    })
    public List<PurchasedHealthPlanDTO> getPurchasedPlansByUsername(@PathVariable String username) {
        return purchasedHealthPlanService.getPurchasedPlansByUsername(username)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @PutMapping("/cancel/{id}")
    @Operation(summary = "Cancel purchased plan", description = "Cancels a purchased health plan")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Plan cancelled successfully"),
        @ApiResponse(responseCode = "404", description = "Plan not found")
    })
    public PurchasedHealthPlanDTO cancelPurchasedPlan(@PathVariable Integer id) {
        PurchasedHealthPlan cancelled =
                purchasedHealthPlanService.cancelPurchasedPlan(id);

        return mapToDTO(cancelled);
    }
}