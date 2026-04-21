package com.healthcare.healthcare_system.dto;

import java.util.List;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public class HealthPlanDTO {

    private Integer id;

    @NotBlank(message = "Plan name is required")
    @Size(max = 100, message = "Plan name must not exceed 100 characters")
    private String planName;

    @NotBlank(message = "Description is required")
    @Size(max = 1000, message = "Description must not exceed 1000 characters")
    private String description;

    @Positive(message = "Price must be greater than 0")
    private double price;

    @NotNull(message = "Validity days is required")
    @Positive(message = "Validity days must be greater than 0")
    private Integer validityDays;

    private boolean active;

    @NotNull(message = "Benefits list cannot be null")
    @Size(min = 1, message = "At least one benefit must be provided")
    private List<String> benefits;

    public HealthPlanDTO() {
    }

    public HealthPlanDTO(Integer id, String planName, String description,
                         double price, Integer validityDays,
                         boolean active, List<String> benefits) {
        this.id = id;
        this.planName = planName;
        this.description = description;
        this.price = price;
        this.validityDays = validityDays;
        this.active = active;
        this.benefits = benefits;
    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getPlanName() {
        return planName;
    }

    public void setPlanName(String planName) {
        this.planName = planName;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public double getPrice() {
        return price;
    }

    public void setPrice(double price) {
        this.price = price;
    }

    public Integer getValidityDays() {
        return validityDays;
    }

    public void setValidityDays(Integer validityDays) {
        this.validityDays = validityDays;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }

    public List<String> getBenefits() {
        return benefits;
    }

    public void setBenefits(List<String> benefits) {
        this.benefits = benefits;
    }
}