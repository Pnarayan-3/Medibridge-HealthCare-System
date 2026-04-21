package com.healthcare.healthcare_system.controller;

import java.io.PrintWriter;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.healthcare.healthcare_system.dto.AuditLogDTO;
import com.healthcare.healthcare_system.entity.AuditLog;
import com.healthcare.healthcare_system.service.AuditLogService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletResponse;

@RestController
@RequestMapping("/admin/audit-logs")
@Tag(name = "Audit Log Controller", description = "APIs for viewing and exporting admin audit logs")
public class AuditLogController {

    @Autowired
    private AuditLogService auditLogService;

    private AuditLogDTO mapToDTO(AuditLog log) {
        AuditLogDTO dto = new AuditLogDTO();
        dto.setId(log.getId());
        dto.setAction(log.getAction());
        dto.setEntityType(log.getEntityType());
        dto.setEntityId(log.getEntityId());
        dto.setDetails(log.getDetails());
        dto.setPerformedBy(log.getPerformedBy());
        dto.setRole(log.getRole());
        dto.setTimestamp(log.getTimestamp());
        return dto;
    }

    @GetMapping
    @Operation(summary = "Get all audit logs", description = "Returns all audit log entries ordered by most recent")
    public List<AuditLogDTO> getAllLogs() {
        return auditLogService.getAllLogs().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @GetMapping("/export")
    @Operation(summary = "Export audit logs as CSV", description = "Downloads all audit logs as a CSV file")
    public void exportCsv(HttpServletResponse response) throws Exception {
        response.setContentType("text/csv");
        response.setHeader("Content-Disposition", "attachment; filename=\"audit-logs.csv\"");

        List<AuditLog> logs = auditLogService.getAllLogs();

        PrintWriter writer = response.getWriter();
        writer.println("ID,Action,Entity Type,Entity ID,Details,Performed By,Role,Timestamp");

        for (AuditLog log : logs) {
            writer.println(String.join(",",
                    String.valueOf(log.getId()),
                    escapeCsv(log.getAction()),
                    escapeCsv(log.getEntityType()),
                    escapeCsv(log.getEntityId()),
                    escapeCsv(log.getDetails()),
                    escapeCsv(log.getPerformedBy()),
                    escapeCsv(log.getRole()),
                    log.getTimestamp() != null ? log.getTimestamp().toString() : ""
            ));
        }

        writer.flush();
    }

    private String escapeCsv(String value) {
        if (value == null) return "";
        if (value.contains(",") || value.contains("\"") || value.contains("\n")) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }
}
