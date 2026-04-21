package com.healthcare.healthcare_system.dto;

import java.time.LocalDate;
import java.util.List;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

public class PrescriptionDTO {

    private Integer id;

    @NotNull(message = "Prescription date is required")
    private LocalDate prescriptionDate;

    @NotBlank(message = "Diagnosis is required")
    private String diagnosis;

    private String notes;

    @NotEmpty(message = "Medicines list cannot be empty")
    private List<String> medicines;

    @NotNull(message = "Patient ID is required")
    private Integer patientId;

    private String patientName;

    @NotNull(message = "Appointment ID is required")
    private Integer appointmentId;

   

    public PrescriptionDTO() {
    }

    public PrescriptionDTO(Integer id, LocalDate prescriptionDate, String diagnosis, String notes,
                           List<String> medicines, Integer patientId, Integer appointmentId) {
        this.id = id;
        this.prescriptionDate = prescriptionDate;
        this.diagnosis = diagnosis;
        this.notes = notes;
        this.medicines = medicines;
        this.patientId = patientId;
        this.appointmentId = appointmentId;
    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public LocalDate getPrescriptionDate() {
        return prescriptionDate;
    }

    public void setPrescriptionDate(LocalDate prescriptionDate) {
        this.prescriptionDate = prescriptionDate;
    }

    public String getDiagnosis() {
        return diagnosis;
    }

    public void setDiagnosis(String diagnosis) {
        this.diagnosis = diagnosis;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public List<String> getMedicines() {
        return medicines;
    }

    public void setMedicines(List<String> medicines) {
        this.medicines = medicines;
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

    public Integer getAppointmentId() {
        return appointmentId;
    }

    public void setAppointmentId(Integer appointmentId) {
        this.appointmentId = appointmentId;
    }

    
}