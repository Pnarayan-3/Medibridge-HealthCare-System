package com.healthcare.healthcare_system.controller;

import java.security.Principal;
import java.util.List;
import java.util.stream.Collectors;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.healthcare.healthcare_system.dto.PrescriptionDTO;
import com.healthcare.healthcare_system.entity.Appointment;

import com.healthcare.healthcare_system.entity.Patient;
import com.healthcare.healthcare_system.entity.Prescription;
import com.healthcare.healthcare_system.repository.AppointmentRepository;

import com.healthcare.healthcare_system.repository.PatientRepository;
import com.healthcare.healthcare_system.service.PrescriptionService;
import com.healthcare.healthcare_system.service.AuditLogService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/prescriptions")
@Tag(name = "Prescription Controller", description = "APIs for managing prescriptions")
public class PrescriptionController {

    @Autowired
    private PrescriptionService prescriptionService;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private com.healthcare.healthcare_system.repository.PrescriptionRepository prescriptionRepository;

    @Autowired
    private AuditLogService auditLogService;



    private PrescriptionDTO mapToDTO(Prescription prescription) {
        if (prescription == null) {
            return null;
        }

        PrescriptionDTO dto = new PrescriptionDTO();
        dto.setId(prescription.getId());
        dto.setPrescriptionDate(prescription.getPrescriptionDate());
        dto.setDiagnosis(prescription.getDiagnosis());
        dto.setNotes(prescription.getNotes());
        dto.setMedicines(prescription.getMedicines());

        if (prescription.getPatient() != null) {
            dto.setPatientId(prescription.getPatient().getPatientId());
            dto.setPatientName(prescription.getPatient().getName());
        }

        if (prescription.getAppointment() != null) {
            dto.setAppointmentId(prescription.getAppointment().getId());
        }

      

        return dto;
    }

    private Prescription mapToEntity(PrescriptionDTO dto) {
        Prescription prescription = new Prescription();
        prescription.setPrescriptionDate(dto.getPrescriptionDate());
        prescription.setDiagnosis(dto.getDiagnosis());
        prescription.setNotes(dto.getNotes());
        prescription.setMedicines(dto.getMedicines());

        if (dto.getPatientId() != null) {
            Patient patient = patientRepository.findById(dto.getPatientId()).orElse(null);
            prescription.setPatient(patient);
        }

        if (dto.getAppointmentId() != null) {
            Appointment appointment = appointmentRepository.findById(dto.getAppointmentId()).orElse(null);
            prescription.setAppointment(appointment);
        }

       

        return prescription;
    }

    @GetMapping("/all")
    @Operation(summary = "Get all prescriptions", description = "Returns all prescriptions in the system (admin)")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Prescriptions fetched successfully")
    })
    public List<PrescriptionDTO> getAllPrescriptions() {
        return prescriptionRepository.findAll()
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @PostMapping("/add")
    @Operation(summary = "Create prescription", description = "Creates a new prescription for a patient appointment")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Prescription created successfully"),
        @ApiResponse(responseCode = "400", description = "Invalid input data")
    })
    public PrescriptionDTO createPrescription(@Valid @RequestBody PrescriptionDTO dto, Principal principal) {
        Prescription saved = prescriptionService.createPrescription(mapToEntity(dto));
        auditLogService.log("CREATE", "PRESCRIPTION", String.valueOf(saved.getId()), "Created prescription #" + saved.getId() + " for patient #" + dto.getPatientId(), principal.getName(), "ADMIN");
        return mapToDTO(saved);
    }

    @GetMapping("/patient/{patientId}")
    @Operation(summary = "Get prescriptions by patient", description = "Returns all prescriptions for a patient")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Prescriptions fetched successfully"),
        @ApiResponse(responseCode = "404", description = "No prescriptions found")
    })
    public List<PrescriptionDTO> getPrescriptionsByPatient(@PathVariable Integer patientId) {
        return prescriptionService.getPrescriptionsByPatient(patientId)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @PutMapping("/update")
    @Operation(summary = "Update prescription", description = "Updates an existing prescription")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Prescription updated successfully"),
        @ApiResponse(responseCode = "400", description = "Invalid input data"),
        @ApiResponse(responseCode = "404", description = "Prescription not found")
    })
    public PrescriptionDTO updatePrescription(@Valid @RequestBody PrescriptionDTO dto, Principal principal) {
        Prescription prescription = mapToEntity(dto);
        prescription.setId(dto.getId());
        Prescription updated = prescriptionService.updatePrescription(prescription);
        auditLogService.log("UPDATE", "PRESCRIPTION", String.valueOf(updated.getId()), "Updated prescription #" + updated.getId(), principal.getName(), "ADMIN");
        return mapToDTO(updated);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get prescription by ID", description = "Returns prescription details by prescription ID")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Prescription fetched successfully"),
        @ApiResponse(responseCode = "404", description = "Prescription not found")
    })
    public PrescriptionDTO getPrescriptionById(@PathVariable Integer id) {
        return mapToDTO(prescriptionService.getPrescriptionById(id));
    }

    @GetMapping("/download/{id}")
    @Operation(summary = "Download prescription", description = "Returns prescription data for download/preview")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Prescription returned successfully"),
        @ApiResponse(responseCode = "404", description = "Prescription not found")
    })
    public PrescriptionDTO downloadPrescription(@PathVariable Integer id) {
        return mapToDTO(prescriptionService.downloadPrescription(id));
    }
}