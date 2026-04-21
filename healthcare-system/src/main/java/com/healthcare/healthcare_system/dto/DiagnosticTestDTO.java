package com.healthcare.healthcare_system.dto;

import java.util.Set;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;

public class DiagnosticTestDTO {

    private Integer id;

    @NotBlank(message = "Test name is required")
    private String testName;

    @PositiveOrZero(message = "Test price must be zero or positive")
    private double testPrice;

    @NotBlank(message = "Normal value is required")
    private String normalValue;

    @NotBlank(message = "Units are required")
    private String units;

    private String description;

    private Set<Integer> centerIds;

    public DiagnosticTestDTO() {}

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getTestName() {
        return testName;
    }

    public void setTestName(String testName) {
        this.testName = testName;
    }

    public double getTestPrice() {
        return testPrice;
    }

    public void setTestPrice(double testPrice) {
        this.testPrice = testPrice;
    }

    public String getNormalValue() {
        return normalValue;
    }

    public void setNormalValue(String normalValue) {
        this.normalValue = normalValue;
    }

    public String getUnits() {
        return units;
    }

    public void setUnits(String units) {
        this.units = units;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Set<Integer> getCenterIds() {
        return centerIds;
    }

    public void setCenterIds(Set<Integer> centerIds) {
        this.centerIds = centerIds;
    }
}