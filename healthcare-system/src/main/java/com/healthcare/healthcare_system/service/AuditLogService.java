package com.healthcare.healthcare_system.service;

import java.util.List;

import com.healthcare.healthcare_system.entity.AuditLog;

public interface AuditLogService {

    void log(String action, String entityType, String entityId, String details, String performedBy, String role);

    List<AuditLog> getAllLogs();

    List<AuditLog> getLogsByPerformer(String performedBy);

    List<AuditLog> getLogsByEntityType(String entityType);
}
