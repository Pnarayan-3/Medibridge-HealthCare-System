package com.healthcare.healthcare_system.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.*;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.healthcare.healthcare_system.entity.Appointment;
import com.healthcare.healthcare_system.entity.DiagnosticCenter;
import com.healthcare.healthcare_system.entity.DiagnosticTest;
import com.healthcare.healthcare_system.exception.BadRequestException;
import com.healthcare.healthcare_system.exception.ResourceNotFoundException;
import com.healthcare.healthcare_system.repository.AppointmentRepository;
import com.healthcare.healthcare_system.repository.DiagnosticCenterRepository;
import com.healthcare.healthcare_system.repository.DiagnosticTestRepository;

@ExtendWith(MockitoExtension.class)
class DiagnosticCenterServiceImplTest {

    @Mock private DiagnosticCenterRepository diagnosticCenterRepository;
    @Mock private DiagnosticTestRepository diagnosticTestRepository;
    @Mock private AppointmentRepository appointmentRepository;

    @InjectMocks
    private DiagnosticCenterServiceImpl service;

    @Test
    void getAllDiagnosticCenters_ReturnsList() {
        when(diagnosticCenterRepository.findAll()).thenReturn(List.of(new DiagnosticCenter()));

        List<DiagnosticCenter> result = service.getAllDiagnosticCenters();

        assertEquals(1, result.size());
    }

    @Test
    void getDiagnosticCenterById_Found() {
        DiagnosticCenter center = new DiagnosticCenter();
        center.setId(1);
        when(diagnosticCenterRepository.findById(1)).thenReturn(Optional.of(center));

        DiagnosticCenter result = service.getDiagnosticCenterById(1);

        assertEquals(1, result.getId());
    }

    @Test
    void getDiagnosticCenterById_NotFound_Throws() {
        when(diagnosticCenterRepository.findById(99)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> service.getDiagnosticCenterById(99));
    }

    @Test
    void updateDiagnosticCenter_NullId_ThrowsBadRequest() {
        DiagnosticCenter center = new DiagnosticCenter();

        assertThrows(BadRequestException.class,
                () -> service.updateDiagnosticCenter(center));
    }

    @Test
    void updateDiagnosticCenter_NotFound_Throws() {
        DiagnosticCenter center = new DiagnosticCenter();
        center.setId(99);
        when(diagnosticCenterRepository.findById(99)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> service.updateDiagnosticCenter(center));
    }

    @Test
    void viewTestDetails_TestFoundInCenter() {
        DiagnosticCenter center = new DiagnosticCenter();
        DiagnosticTest test = new DiagnosticTest();
        test.setTestName("Blood Test");
        center.setTests(Set.of(test));
        when(diagnosticCenterRepository.findById(1)).thenReturn(Optional.of(center));

        DiagnosticTest result = service.viewTestDetails(1, "Blood Test");

        assertEquals("Blood Test", result.getTestName());
    }

    @Test
    void viewTestDetails_TestNotFoundInCenter_Throws() {
        DiagnosticCenter center = new DiagnosticCenter();
        DiagnosticTest test = new DiagnosticTest();
        test.setTestName("Blood Test");
        center.setTests(Set.of(test));
        when(diagnosticCenterRepository.findById(1)).thenReturn(Optional.of(center));

        assertThrows(ResourceNotFoundException.class,
                () -> service.viewTestDetails(1, "X-Ray"));
    }

    @Test
    void addTest_LinksCenterAndTest() {
        DiagnosticCenter center = new DiagnosticCenter();
        center.setId(1);
        center.setTests(new HashSet<>());
        DiagnosticTest test = new DiagnosticTest();
        test.setId(2);
        when(diagnosticCenterRepository.findById(1)).thenReturn(Optional.of(center));
        when(diagnosticTestRepository.findById(2)).thenReturn(Optional.of(test));
        when(diagnosticCenterRepository.save(center)).thenReturn(center);

        DiagnosticTest result = service.addTest(1, 2);

        assertNotNull(result);
        assertTrue(center.getTests().contains(test));
    }

    @Test
    void getDiagnosticCenter_ByName_NotFound_Throws() {
        when(diagnosticCenterRepository.findByName("Unknown")).thenReturn(null);

        assertThrows(ResourceNotFoundException.class,
                () -> service.getDiagnosticCenter("Unknown"));
    }

    @Test
    void removeDiagnosticCenter_Valid_Deletes() {
        DiagnosticCenter center = new DiagnosticCenter();
        center.setId(1);
        when(diagnosticCenterRepository.findById(1)).thenReturn(Optional.of(center));

        DiagnosticCenter result = service.removeDiagnosticCenter(1);

        assertNotNull(result);
        verify(diagnosticCenterRepository).delete(center);
    }
}
