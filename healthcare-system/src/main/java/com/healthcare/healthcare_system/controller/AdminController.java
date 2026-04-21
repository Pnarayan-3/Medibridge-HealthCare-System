package com.healthcare.healthcare_system.controller;

import java.security.Principal;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.healthcare.healthcare_system.entity.Appointment;
import com.healthcare.healthcare_system.entity.DiagnosticCenter;
import com.healthcare.healthcare_system.entity.DiagnosticTest;
import com.healthcare.healthcare_system.entity.User;
import com.healthcare.healthcare_system.service.AdminService;
import com.healthcare.healthcare_system.service.AuditLogService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.NotBlank;

@RestController
@RequestMapping("/admin")
@Tag(name = "Admin Controller", description = "APIs for admin operations like approval and management")
public class AdminController {

    @Autowired
    private AdminService adminService;

    @Autowired
    private AuditLogService auditLogService;
    
    @PostMapping("/register")
    @Operation(summary = "Register admin", description = "Creates an admin user")
    public User registerAdmin(
            @Parameter(description = "Admin username", example = "admin")
            @RequestParam @NotBlank(message = "Username is required") String username,

            @Parameter(description = "Admin password", example = "admin123")
            @RequestParam @NotBlank(message = "Password is required") String password) {

        return adminService.registerAdmin(username, password);
    }

    @PutMapping("/approve/{id}")
    @Operation(summary = "Approve appointment", description = "Marks an appointment as approved")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Appointment approved successfully"),
        @ApiResponse(responseCode = "404", description = "Appointment not found")
    })
    public String approveAppointment(@PathVariable Integer id, Principal principal) {
        adminService.approveAppointment(id);
        auditLogService.log("APPROVE", "APPOINTMENT", String.valueOf(id), "Approved appointment #" + id, principal.getName(), "ADMIN");
        return "Appointment approved successfully";
    }

    @PutMapping("/reject/{id}")
    @Operation(summary = "Reject appointment", description = "Marks an appointment as rejected")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Appointment rejected successfully"),
        @ApiResponse(responseCode = "404", description = "Appointment not found")
    })
    public String rejectAppointment(@PathVariable Integer id, Principal principal) {
        adminService.rejectAppointment(id);
        auditLogService.log("REJECT", "APPOINTMENT", String.valueOf(id), "Rejected appointment #" + id, principal.getName(), "ADMIN");
        return "Appointment rejected successfully";
    }

    @GetMapping("/appointments")
    @Operation(summary = "View all appointments", description = "Returns all appointments in the system")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Appointments fetched successfully")
    })
    public List<Appointment> viewAllAppointments() {
        return adminService.viewAllAppointments();
    }

    @PostMapping("/center/add")
    @Operation(summary = "Add diagnostic center", description = "Creates a new diagnostic center")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Diagnostic center created successfully"),
        @ApiResponse(responseCode = "400", description = "Invalid input data")
    })
    public DiagnosticCenter addDiagnosticCenter(@RequestBody DiagnosticCenter center, Principal principal) {
        DiagnosticCenter saved = adminService.addDiagnosticCenter(center);
        auditLogService.log("CREATE", "DIAGNOSTIC_CENTER", String.valueOf(saved.getId()), "Created center: " + saved.getName(), principal.getName(), "ADMIN");
        return saved;
    }

    @PutMapping("/center/update")
    @Operation(summary = "Update diagnostic center", description = "Updates an existing diagnostic center")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Diagnostic center updated successfully"),
        @ApiResponse(responseCode = "404", description = "Diagnostic center not found")
    })
    public DiagnosticCenter updateDiagnosticCenter(@RequestBody DiagnosticCenter center, Principal principal) {
        DiagnosticCenter updated = adminService.updateDiagnosticCenter(center);
        auditLogService.log("UPDATE", "DIAGNOSTIC_CENTER", String.valueOf(updated.getId()), "Updated center: " + updated.getName(), principal.getName(), "ADMIN");
        return updated;
    }

    @DeleteMapping("/center/delete/{id}")
    @Operation(summary = "Delete diagnostic center", description = "Deletes a diagnostic center by ID")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Diagnostic center deleted successfully"),
        @ApiResponse(responseCode = "404", description = "Diagnostic center not found")
    })
    public DiagnosticCenter removeDiagnosticCenter(@PathVariable Integer id, Principal principal) {
        DiagnosticCenter removed = adminService.removeDiagnosticCenter(id);
        auditLogService.log("DELETE", "DIAGNOSTIC_CENTER", String.valueOf(id), "Deleted center #" + id, principal.getName(), "ADMIN");
        return removed;
    }

    @PostMapping("/test/add")
    @Operation(summary = "Add diagnostic test", description = "Creates a new diagnostic test")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Diagnostic test created successfully"),
        @ApiResponse(responseCode = "400", description = "Invalid input data")
    })
    public DiagnosticTest addDiagnosticTest(@RequestBody DiagnosticTest test, Principal principal) {
        DiagnosticTest saved = adminService.addDiagnosticTest(test);
        auditLogService.log("CREATE", "DIAGNOSTIC_TEST", String.valueOf(saved.getId()), "Created test: " + saved.getTestName(), principal.getName(), "ADMIN");
        return saved;
    }

    @PutMapping("/test/update")
    @Operation(summary = "Update diagnostic test", description = "Updates an existing diagnostic test")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Diagnostic test updated successfully"),
        @ApiResponse(responseCode = "404", description = "Diagnostic test not found")
    })
    public DiagnosticTest updateDiagnosticTest(@RequestBody DiagnosticTest test, Principal principal) {
        DiagnosticTest updated = adminService.updateDiagnosticTest(test);
        auditLogService.log("UPDATE", "DIAGNOSTIC_TEST", String.valueOf(updated.getId()), "Updated test: " + updated.getTestName(), principal.getName(), "ADMIN");
        return updated;
    }

    @DeleteMapping("/test/delete/{id}")
    @Operation(summary = "Delete diagnostic test", description = "Deletes a diagnostic test by ID")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Diagnostic test deleted successfully"),
        @ApiResponse(responseCode = "404", description = "Diagnostic test not found")
    })
    public DiagnosticTest removeDiagnosticTest(@PathVariable Integer id, Principal principal) {
        DiagnosticTest removed = adminService.removeDiagnosticTest(id);
        auditLogService.log("DELETE", "DIAGNOSTIC_TEST", String.valueOf(id), "Deleted test #" + id, principal.getName(), "ADMIN");
        return removed;
    }
}