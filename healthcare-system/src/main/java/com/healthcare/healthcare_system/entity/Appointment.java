package com.healthcare.healthcare_system.entity;

import java.time.LocalDate;
import java.util.Set;

import jakarta.persistence.*;

@Entity
@Table(name = "appointments")
public class Appointment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private LocalDate appointmentDate;

    @Enumerated(EnumType.STRING)
    private ApprovalStatus approvalStatus;

    @ManyToOne
    @JoinColumn(name = "patient_id")
    private Patient patient;

    @ManyToOne
    @JoinColumn(name = "center_id")
    private DiagnosticCenter diagnosticCenter;
    
    

    @ManyToMany
    @JoinTable(
        name = "appointment_tests",
        joinColumns = @JoinColumn(name = "appointment_id"),
        inverseJoinColumns = @JoinColumn(name = "test_id")
    )
    private Set<DiagnosticTest> diagnosticTests;

    // Add this later after creating TestResult
    
    @OneToMany(mappedBy = "appointment", cascade = CascadeType.ALL, orphanRemoval = true)
    private Set<TestResult> testResults;

    @OneToMany(mappedBy = "appointment", cascade = CascadeType.ALL, orphanRemoval = true)
    private Set<Prescription> prescriptions;

    @OneToMany(mappedBy = "appointment", cascade = CascadeType.ALL, orphanRemoval = true)
    private Set<NotificationLog> notificationLogs;

    @OneToOne(cascade = CascadeType.ALL)
    @JoinColumn(name = "payment_id")
    private Payment payment;
    

    public enum ApprovalStatus {
        PENDING,
        APPROVED,
        REJECTED
    }

    public Appointment() {
    }

    public Appointment(LocalDate appointmentDate, ApprovalStatus approvalStatus, Patient patient, DiagnosticCenter diagnosticCenter, Set<DiagnosticTest> diagnosticTests, Payment payment) {
        this.appointmentDate = appointmentDate;
        this.approvalStatus = approvalStatus;
        this.patient = patient;
        this.diagnosticCenter = diagnosticCenter;
        this.diagnosticTests = diagnosticTests;
        this.payment = payment;
    }

    public void setId(Integer id) {
        this.id = id;
    }
    
    public Integer getId() {
        return id;
    }

    public LocalDate getAppointmentDate() {
        return appointmentDate;
    }

    public void setAppointmentDate(LocalDate appointmentDate) {
        this.appointmentDate = appointmentDate;
    }

    public ApprovalStatus getApprovalStatus() {
        return approvalStatus;
    }

    public void setApprovalStatus(ApprovalStatus approvalStatus) {
        this.approvalStatus = approvalStatus;
    }

    public Patient getPatient() {
        return patient;
    }

    public void setPatient(Patient patient) {
        this.patient = patient;
    }

    public DiagnosticCenter getDiagnosticCenter() {
        return diagnosticCenter;
    }

    public void setDiagnosticCenter(DiagnosticCenter diagnosticCenter) {
        this.diagnosticCenter = diagnosticCenter;
    }

    public Set<DiagnosticTest> getDiagnosticTests() {
        return diagnosticTests;
    }

    public void setDiagnosticTests(Set<DiagnosticTest> diagnosticTests) {
        this.diagnosticTests = diagnosticTests;
    }

    public Payment getPayment() {
        return payment;
    }

    public void setPayment(Payment payment) {
        this.payment = payment;
    }

	
    
    
    
}