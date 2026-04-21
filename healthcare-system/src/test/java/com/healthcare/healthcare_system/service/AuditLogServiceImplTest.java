package com.healthcare.healthcare_system.service;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import java.util.*;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.healthcare.healthcare_system.entity.AuditLog;
import com.healthcare.healthcare_system.repository.AuditLogRepository;

import static org.junit.jupiter.api.Assertions.*;

@ExtendWith(MockitoExtension.class)
class AuditLogServiceImplTest {

    @Mock
    private AuditLogRepository auditLogRepository;

    @InjectMocks
    private AuditLogServiceImpl service;

    @Test
    void log_SavesAuditLogEntry() {
        when(auditLogRepository.save(any(AuditLog.class))).thenAnswer(inv -> inv.getArgument(0));

        service.log("CREATE", "PATIENT", "1", "Created patient", "admin", "ADMIN");

        verify(auditLogRepository).save(any(AuditLog.class));
    }

    @Test
    void getAllLogs_ReturnsList() {
        when(auditLogRepository.findAllByOrderByTimestampDesc()).thenReturn(List.of(new AuditLog()));

        List<AuditLog> result = service.getAllLogs();

        assertEquals(1, result.size());
    }

    @Test
    void getLogsByPerformer_ReturnsList() {
        when(auditLogRepository.findByPerformedByOrderByTimestampDesc("admin"))
                .thenReturn(List.of(new AuditLog()));

        List<AuditLog> result = service.getLogsByPerformer("admin");

        assertEquals(1, result.size());
    }

    @Test
    void getLogsByEntityType_ReturnsList() {
        when(auditLogRepository.findByEntityTypeOrderByTimestampDesc("APPOINTMENT"))
                .thenReturn(List.of(new AuditLog()));

        List<AuditLog> result = service.getLogsByEntityType("APPOINTMENT");

        assertEquals(1, result.size());
    }
}
