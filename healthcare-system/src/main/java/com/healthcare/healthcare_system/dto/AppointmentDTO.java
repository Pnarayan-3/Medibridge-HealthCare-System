package com.healthcare.healthcare_system.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Set;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

public class AppointmentDTO {

    private Integer id;

    @NotNull(message = "Appointment date is required")
    private LocalDate appointmentDate;

    private String approvalStatus;

    @NotNull(message = "Patient ID is required")
    private Integer patientId;

    private String patientName;

    @NotNull(message = "Center ID is required")
    private Integer centerId;

   

    @NotEmpty(message = "At least one test must be selected")
    private Set<Integer> testIds;

    // Payment fields
    private Double paymentAmount;
    private String paymentMode;
    private String paymentStatus;
    private String transactionRef;
    private LocalDateTime paidAt;

    public AppointmentDTO() {
    }

    public AppointmentDTO(Integer id, LocalDate appointmentDate, String approvalStatus,
                          Integer patientId, Integer centerId, Set<Integer> testIds) {
        this.id = id;
        this.appointmentDate = appointmentDate;
        this.approvalStatus = approvalStatus;
        this.patientId = patientId;
        this.centerId = centerId;
       
        this.testIds = testIds;
    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public LocalDate getAppointmentDate() {
        return appointmentDate;
    }

    public void setAppointmentDate(LocalDate appointmentDate) {
        this.appointmentDate = appointmentDate;
    }

    public String getApprovalStatus() {
        return approvalStatus;
    }

    public void setApprovalStatus(String approvalStatus) {
        this.approvalStatus = approvalStatus;
    }

    public Integer getPatientId() {
        return patientId;
    }

    public void setPatientId(Integer patientId) {
        this.patientId = patientId;
    }

    public String getPatientName() {
        return patientName;
    }

    public void setPatientName(String patientName) {
        this.patientName = patientName;
    }

    public Integer getCenterId() {
        return centerId;
    }

    public void setCenterId(Integer centerId) {
        this.centerId = centerId;
    }

   

    public Set<Integer> getTestIds() {
        return testIds;
    }

    public void setTestIds(Set<Integer> testIds) {
        this.testIds = testIds;
    }

    public Double getPaymentAmount() {
        return paymentAmount;
    }

    public void setPaymentAmount(Double paymentAmount) {
        this.paymentAmount = paymentAmount;
    }

    public String getPaymentMode() {
        return paymentMode;
    }

    public void setPaymentMode(String paymentMode) {
        this.paymentMode = paymentMode;
    }

    public String getPaymentStatus() {
        return paymentStatus;
    }

    public void setPaymentStatus(String paymentStatus) {
        this.paymentStatus = paymentStatus;
    }

    public String getTransactionRef() {
        return transactionRef;
    }

    public void setTransactionRef(String transactionRef) {
        this.transactionRef = transactionRef;
    }

    public LocalDateTime getPaidAt() {
        return paidAt;
    }

    public void setPaidAt(LocalDateTime paidAt) {
        this.paidAt = paidAt;
    }

}