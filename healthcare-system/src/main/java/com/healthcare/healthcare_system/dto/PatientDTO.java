package com.healthcare.healthcare_system.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public class PatientDTO {

    private Integer patientId;

    @NotBlank(message = "Name is required")
    @Schema(description = "Patient full name", example = "Rahul")
    private String name;

    @NotBlank(message = "Phone number is required")
    @Pattern(regexp = "^[0-9]{10}$", message = "Phone number must be exactly 10 digits")
    @Schema(description = "Patient phone number", example = "9876543210")
    private String phoneNo;

    @Min(value = 1, message = "Age must be greater than 0")
    @Schema(description = "Patient age", example = "21")
    private int age;

    @NotBlank(message = "Gender is required")
    @Schema(description = "Patient gender", example = "Male")
    private String gender;

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    @Schema(description = "Patient email for notifications", example = "rahul@gmail.com")
    private String email;

    @NotNull(message = "User ID is required")
    @Schema(description = "Linked user ID", example = "1")
    private Integer userId;

    @Schema(description = "Blood group", example = "O+")
    private String bloodGroup;

    @Schema(description = "Height in cm", example = "170.0")
    private Double heightCm;

    @Schema(description = "Weight in kg", example = "65.0")
    private Double weightKg;

    @Schema(description = "Calculated BMI", example = "22.5")
    private Double bmi;

    @Schema(description = "Existing medical conditions", example = "Diabetes, Hypertension")
    private String existingConditions;

    @Schema(description = "Past surgeries", example = "Appendectomy (2020)")
    private String pastSurgeries;

    @Schema(description = "Known allergies", example = "Penicillin, Peanuts")
    private String allergies;

    public PatientDTO() {
    }

    public PatientDTO(Integer patientId, String name, String phoneNo, int age, String gender, String email, Integer userId) {
        this.patientId = patientId;
        this.name = name;
        this.phoneNo = phoneNo;
        this.age = age;
        this.gender = gender;
        this.email = email;
        this.userId = userId;
    }

    public Integer getPatientId() {
        return patientId;
    }

    public void setPatientId(Integer patientId) {
        this.patientId = patientId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getPhoneNo() {
        return phoneNo;
    }

    public void setPhoneNo(String phoneNo) {
        this.phoneNo = phoneNo;
    }

    public int getAge() {
        return age;
    }

    public void setAge(int age) {
        this.age = age;
    }

    public String getGender() {
        return gender;
    }

    public void setGender(String gender) {
        this.gender = gender;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public Integer getUserId() {
        return userId;
    }

    public void setUserId(Integer userId) {
        this.userId = userId;
    }

    public String getBloodGroup() {
        return bloodGroup;
    }

    public void setBloodGroup(String bloodGroup) {
        this.bloodGroup = bloodGroup;
    }

    public Double getHeightCm() {
        return heightCm;
    }

    public void setHeightCm(Double heightCm) {
        this.heightCm = heightCm;
    }

    public Double getWeightKg() {
        return weightKg;
    }

    public void setWeightKg(Double weightKg) {
        this.weightKg = weightKg;
    }

    public Double getBmi() {
        return bmi;
    }

    public void setBmi(Double bmi) {
        this.bmi = bmi;
    }

    public String getExistingConditions() {
        return existingConditions;
    }

    public void setExistingConditions(String existingConditions) {
        this.existingConditions = existingConditions;
    }

    public String getPastSurgeries() {
        return pastSurgeries;
    }

    public void setPastSurgeries(String pastSurgeries) {
        this.pastSurgeries = pastSurgeries;
    }

    public String getAllergies() {
        return allergies;
    }

    public void setAllergies(String allergies) {
        this.allergies = allergies;
    }
}