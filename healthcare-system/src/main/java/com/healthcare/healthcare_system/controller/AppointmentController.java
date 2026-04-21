package com.healthcare.healthcare_system.controller;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import java.time.LocalDateTime;
import java.security.Principal;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.healthcare.healthcare_system.dto.AppointmentDTO;
import com.healthcare.healthcare_system.entity.Appointment;
import com.healthcare.healthcare_system.entity.Appointment.ApprovalStatus;
import com.healthcare.healthcare_system.entity.DiagnosticCenter;
import com.healthcare.healthcare_system.entity.DiagnosticTest;
import com.healthcare.healthcare_system.entity.Payment;
import com.healthcare.healthcare_system.entity.Payment.PaymentStatus;

import com.healthcare.healthcare_system.entity.Patient;
import com.healthcare.healthcare_system.repository.DiagnosticCenterRepository;
import com.healthcare.healthcare_system.repository.DiagnosticTestRepository;

import com.healthcare.healthcare_system.repository.PatientRepository;
import com.healthcare.healthcare_system.repository.AppointmentRepository;
import com.healthcare.healthcare_system.service.AppointmentService;
import com.healthcare.healthcare_system.service.AuditLogService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/appointments")
@Tag(name = "Appointment Controller", description = "APIs for booking and managing appointments")
public class AppointmentController {

    @Autowired
    private AppointmentService appointmentService;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private DiagnosticCenterRepository diagnosticCenterRepository;



    @Autowired
    private DiagnosticTestRepository diagnosticTestRepository;

    @Autowired
    private AuditLogService auditLogService;

    private AppointmentDTO mapToDTO(Appointment appointment) {
        if (appointment == null) {
            return null;
        }

        AppointmentDTO dto = new AppointmentDTO();
        dto.setId(appointment.getId());
        dto.setAppointmentDate(appointment.getAppointmentDate());
        dto.setApprovalStatus(appointment.getApprovalStatus() != null ? appointment.getApprovalStatus().name() : null);

        if (appointment.getPatient() != null) {
            dto.setPatientId(appointment.getPatient().getPatientId());
            dto.setPatientName(appointment.getPatient().getName());
        }

        if (appointment.getDiagnosticCenter() != null) {
            dto.setCenterId(appointment.getDiagnosticCenter().getId());
        }

       

        if (appointment.getDiagnosticTests() != null) {
            Set<Integer> testIds = appointment.getDiagnosticTests()
                    .stream()
                    .map(DiagnosticTest::getId)
                    .collect(Collectors.toSet());
            dto.setTestIds(testIds);
        }

        if (appointment.getPayment() != null) {
            Payment p = appointment.getPayment();
            dto.setPaymentAmount(p.getAmount());
            dto.setPaymentMode(p.getPaymentMode());
            dto.setPaymentStatus(p.getPaymentStatus() != null ? p.getPaymentStatus().name() : null);
            dto.setTransactionRef(p.getTransactionRef());
            dto.setPaidAt(p.getPaidAt());
        }

        return dto;
    }

    private Appointment mapToEntity(AppointmentDTO dto) {
        Appointment appointment = new Appointment();
        appointment.setAppointmentDate(dto.getAppointmentDate());

        if (dto.getApprovalStatus() != null) {
            appointment.setApprovalStatus(ApprovalStatus.valueOf(dto.getApprovalStatus().toUpperCase()));
        }

        if (dto.getPatientId() != null) {
            Patient patient = patientRepository.findById(dto.getPatientId()).orElse(null);
            appointment.setPatient(patient);
        }

        if (dto.getCenterId() != null) {
            DiagnosticCenter center = diagnosticCenterRepository.findById(dto.getCenterId()).orElse(null);
            appointment.setDiagnosticCenter(center);
        }

        

        if (dto.getTestIds() != null && !dto.getTestIds().isEmpty()) {
            Set<DiagnosticTest> tests = new HashSet<>();
            for (Integer testId : dto.getTestIds()) {
                diagnosticTestRepository.findById(testId).ifPresent(tests::add);
            }
            appointment.setDiagnosticTests(tests);
        }

        return appointment;
    }

    @PostMapping("/book")
    @Operation(summary = "Book appointment", description = "Creates a new appointment for a patient")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Appointment booked successfully"),
        @ApiResponse(responseCode = "400", description = "Invalid request data")
    })
    public AppointmentDTO addAppointment(@Valid @RequestBody AppointmentDTO dto, Principal principal) {
        Appointment saved = appointmentService.addAppointment(mapToEntity(dto));
        auditLogService.log("CREATE", "APPOINTMENT", String.valueOf(saved.getId()), "Booked appointment #" + saved.getId(), principal.getName(), "USER");
        return mapToDTO(saved);
    }

    @GetMapping("/all")
    @Operation(summary = "Get all appointments", description = "Returns all appointments in the system (admin)")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Appointments fetched successfully")
    })
    public List<AppointmentDTO> getAllAppointments() {
        return appointmentRepository.findAll()
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get appointment by ID", description = "Returns appointment details by appointment ID")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Appointment fetched successfully"),
        @ApiResponse(responseCode = "404", description = "Appointment not found")
    })
    public AppointmentDTO viewAppointment(@PathVariable Integer id) {
        Appointment appointment = appointmentService.viewAppointment(id);
        return mapToDTO(appointment);
    }

    @PutMapping("/update")
    @Operation(summary = "Update appointment", description = "Updates an existing appointment")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Appointment updated successfully"),
        @ApiResponse(responseCode = "400", description = "Invalid request data"),
        @ApiResponse(responseCode = "404", description = "Appointment not found")
    })
    public AppointmentDTO updateAppointment(@Valid @RequestBody AppointmentDTO dto, Principal principal) {
        Appointment appointment = mapToEntity(dto);
        appointment.setId(dto.getId());
        Appointment updated = appointmentService.updateAppointment(appointment);
        auditLogService.log("UPDATE", "APPOINTMENT", String.valueOf(updated.getId()), "Updated appointment #" + updated.getId(), principal.getName(), principal.getName().equals("admin") ? "ADMIN" : "USER");
        return mapToDTO(updated);
    }

    @DeleteMapping("/delete/{id}")
    @Operation(summary = "Delete appointment", description = "Deletes an appointment by ID")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Appointment deleted successfully"),
        @ApiResponse(responseCode = "404", description = "Appointment not found")
    })
    public String removeAppointment(@PathVariable Integer id, Principal principal) {
        Appointment appointment = new Appointment();
        appointment.setId(id);
        appointmentService.removeAppointment(appointment);
        auditLogService.log("DELETE", "APPOINTMENT", String.valueOf(id), "Deleted appointment #" + id, principal.getName(), principal.getName().equals("admin") ? "ADMIN" : "USER");
        return "Appointment deleted successfully";
    }

    @PutMapping("/reschedule/{id}")
    @Operation(summary = "Reschedule appointment", description = "Changes appointment date and resets status to PENDING")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Appointment rescheduled successfully"),
        @ApiResponse(responseCode = "400", description = "Cannot reschedule this appointment"),
        @ApiResponse(responseCode = "404", description = "Appointment not found")
    })
    public AppointmentDTO rescheduleAppointment(@PathVariable Integer id,
                                                @RequestParam String newDate,
                                                Principal principal) {
        java.time.LocalDate parsedDate = java.time.LocalDate.parse(newDate);
        Appointment rescheduled = appointmentService.rescheduleAppointment(id, parsedDate);
        auditLogService.log("RESCHEDULE", "APPOINTMENT", String.valueOf(id),
                "Rescheduled appointment #" + id + " to " + newDate,
                principal.getName(), principal.getName().equals("admin") ? "ADMIN" : "USER");
        return mapToDTO(rescheduled);
    }

    @GetMapping("/patient/{username}")
    @Operation(summary = "Get appointments by patient", description = "Returns appointments for a given username")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Appointments fetched successfully"),
        @ApiResponse(responseCode = "404", description = "No appointments found")
    })
    public List<AppointmentDTO> viewAppointments(@PathVariable String username) {
        return appointmentService.viewAppointments(username)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @GetMapping("/center/{centerName}")
    @Operation(summary = "Get appointments by center", description = "Returns appointments for a diagnostic center")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Appointments fetched successfully"),
        @ApiResponse(responseCode = "404", description = "No appointments found")
    })
    public List<AppointmentDTO> viewAppointmentsByCenter(@PathVariable String centerName) {
        return appointmentService.viewAppointmentsByCenter(centerName)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @GetMapping("/status/{status}")
    @Operation(summary = "Get appointments by status", description = "Returns appointments filtered by approval status")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Appointments fetched successfully"),
        @ApiResponse(responseCode = "400", description = "Invalid status value"),
        @ApiResponse(responseCode = "404", description = "No appointments found")
    })
    public List<AppointmentDTO> viewAppointmentsByStatus(@PathVariable String status) {
        return appointmentService.viewAppointmentsByStatus(status)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @PutMapping("/approve/{id}")
    @Operation(summary = "Approve appointment", description = "Marks an appointment as approved")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Appointment approved successfully"),
        @ApiResponse(responseCode = "404", description = "Appointment not found")
    })
    public AppointmentDTO approveAppointment(@PathVariable Integer id, Principal principal) {
        Appointment approved = appointmentService.approveAppointment(id);
        auditLogService.log("APPROVE", "APPOINTMENT", String.valueOf(id), "Approved appointment #" + id, principal.getName(), "ADMIN");
        return mapToDTO(approved);
    }

    @PutMapping("/reject/{id}")
    @Operation(summary = "Reject appointment", description = "Marks an appointment as rejected")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Appointment rejected successfully"),
        @ApiResponse(responseCode = "404", description = "Appointment not found")
    })
    public AppointmentDTO rejectAppointment(@PathVariable Integer id, Principal principal) {
        Appointment rejected = appointmentService.rejectAppointment(id);
        auditLogService.log("REJECT", "APPOINTMENT", String.valueOf(id), "Rejected appointment #" + id, principal.getName(), "ADMIN");
        return mapToDTO(rejected);
    }

    @PutMapping("/pay/{id}")
    @Operation(summary = "Pay for appointment", description = "Records payment for an approved appointment. Amount is auto-calculated from test prices.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Payment recorded successfully"),
        @ApiResponse(responseCode = "400", description = "Appointment not approved or already paid"),
        @ApiResponse(responseCode = "404", description = "Appointment not found")
    })
    public AppointmentDTO payForAppointment(@PathVariable Integer id, @RequestBody AppointmentDTO dto, Principal principal) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Appointment not found with id: " + id));

        if (appointment.getApprovalStatus() != ApprovalStatus.APPROVED) {
            throw new RuntimeException("Cannot pay for an appointment that is not approved.");
        }
        if (appointment.getPayment() != null && appointment.getPayment().getPaymentStatus() == PaymentStatus.SUCCESS) {
            throw new RuntimeException("Appointment is already paid.");
        }

        // Calculate total from test prices
        double totalAmount = 0;
        if (appointment.getDiagnosticTests() != null) {
            for (DiagnosticTest test : appointment.getDiagnosticTests()) {
                totalAmount += test.getTestPrice();
            }
        }

        Payment payment = new Payment();
        payment.setAmount(totalAmount);
        payment.setPaymentMode(dto.getPaymentMode() != null ? dto.getPaymentMode() : "ONLINE");
        payment.setTransactionRef("TXN-APPT-" + id + "-" + System.currentTimeMillis());
        payment.setPaidAt(LocalDateTime.now());
        payment.setPaymentStatus(PaymentStatus.SUCCESS);

        appointment.setPayment(payment);
        Appointment saved = appointmentRepository.save(appointment);
        auditLogService.log("PAYMENT", "APPOINTMENT", String.valueOf(id), "Payment recorded for appointment #" + id + " — ₹" + totalAmount, principal.getName(), "USER");
        return mapToDTO(saved);
    }

    @GetMapping("/filter-advanced")
    @Operation(summary = "Advanced filter appointments",
               description = "Get appointments by center ID, test name and status")
    public List<AppointmentDTO> getAppointmentList(
            @RequestParam Integer centerId,
            @RequestParam String testName,
            @RequestParam Integer status) {

        return appointmentService.getAppointmentList(centerId, testName, status)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }
}