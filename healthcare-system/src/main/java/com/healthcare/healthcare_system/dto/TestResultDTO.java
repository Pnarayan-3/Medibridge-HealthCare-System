package com.healthcare.healthcare_system.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public class TestResultDTO {

    private Integer id;

    @NotBlank(message = "Condition is required")
    @Schema(description = "Result condition/diagnosis", example = "Positive")
    private String condition;

    @NotNull(message = "Test reading is required")
    @Positive(message = "Test reading must be positive")
    @Schema(description = "Measured test reading", example = "98.6")
    private Double testReading;

    @NotNull(message = "Appointment ID is required")
    @Schema(description = "Linked appointment ID", example = "1")
    private Integer appointmentId;

    @Schema(description = "Linked diagnostic test ID", example = "1")
    private Integer testId;

    @Schema(description = "Test name from diagnostic test")
    private String testName;

    @Schema(description = "Normal value range from diagnostic test")
    private String normalValue;

    @Schema(description = "Patient name from linked appointment")
    private String patientName;

    public TestResultDTO() {
    }

    public TestResultDTO(Integer id, String condition, Double testReading, Integer appointmentId) {
        this.id = id;
        this.condition = condition;
        this.testReading = testReading;
        this.appointmentId = appointmentId;
    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getCondition() {
        return condition;
    }

    public void setCondition(String condition) {
        this.condition = condition;
    }

    public Double getTestReading() {
        return testReading;
    }

    public void setTestReading(Double testReading) {
        this.testReading = testReading;
    }

    public Integer getAppointmentId() {
        return appointmentId;
    }

    public void setAppointmentId(Integer appointmentId) {
        this.appointmentId = appointmentId;
    }

    public Integer getTestId() {
        return testId;
    }

    public void setTestId(Integer testId) {
        this.testId = testId;
    }

    public String getTestName() {
        return testName;
    }

    public void setTestName(String testName) {
        this.testName = testName;
    }

    public String getNormalValue() {
        return normalValue;
    }

    public void setNormalValue(String normalValue) {
        this.normalValue = normalValue;
    }

    public String getPatientName() {
        return patientName;
    }

    public void setPatientName(String patientName) {
        this.patientName = patientName;
    }
}