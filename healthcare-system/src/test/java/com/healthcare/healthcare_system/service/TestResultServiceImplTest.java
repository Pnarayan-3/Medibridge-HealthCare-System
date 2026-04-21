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
import com.healthcare.healthcare_system.entity.Patient;
import com.healthcare.healthcare_system.entity.TestResult;
import com.healthcare.healthcare_system.exception.BadRequestException;
import com.healthcare.healthcare_system.exception.ResourceNotFoundException;
import com.healthcare.healthcare_system.repository.TestResultRepository;

@ExtendWith(MockitoExtension.class)
class TestResultServiceImplTest {

    @Mock
    private TestResultRepository testResultRepository;

    @InjectMocks
    private TestResultServiceImpl service;

    @Test
    void addTestResult_Null_ThrowsBadRequest() {
        assertThrows(BadRequestException.class,
                () -> service.addTestResult(null));
    }

    @Test
    void addTestResult_Valid_Saves() {
        TestResult tr = new TestResult();
        when(testResultRepository.save(tr)).thenReturn(tr);

        TestResult result = service.addTestResult(tr);

        assertNotNull(result);
    }

    @Test
    void updateResult_NullTestResult_ThrowsBadRequest() {
        assertThrows(BadRequestException.class,
                () -> service.updateResult(null));
    }

    @Test
    void updateResult_NullId_ThrowsBadRequest() {
        TestResult tr = new TestResult();

        assertThrows(BadRequestException.class,
                () -> service.updateResult(tr));
    }

    @Test
    void updateResult_NotFound_Throws() {
        TestResult tr = new TestResult();
        tr.setId(99);
        when(testResultRepository.findById(99)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> service.updateResult(tr));
    }

    @Test
    void removeTestResult_NotFound_Throws() {
        when(testResultRepository.findById(99)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> service.removeTestResult(99));
    }

    @Test
    void removeTestResult_Valid_DeletesAndReturns() {
        TestResult tr = new TestResult();
        tr.setId(1);
        when(testResultRepository.findById(1)).thenReturn(Optional.of(tr));

        TestResult result = service.removeTestResult(1);

        assertNotNull(result);
        verify(testResultRepository).delete(tr);
    }

    @Test
    void viewResultsByPatient_NullPatient_ThrowsBadRequest() {
        assertThrows(BadRequestException.class,
                () -> service.viewResultsByPatient(null));
    }

    @Test
    void viewResultsByPatient_EmptyResults_ThrowsResourceNotFound() {
        Patient patient = new Patient();
        patient.setPatientId(1);
        when(testResultRepository.findByAppointment_Patient_PatientId(1)).thenReturn(List.of());

        assertThrows(ResourceNotFoundException.class,
                () -> service.viewResultsByPatient(patient));
    }

    @Test
    void viewResultsByPatient_Valid_ReturnsSet() {
        Patient patient = new Patient();
        patient.setPatientId(1);
        TestResult tr = new TestResult();
        when(testResultRepository.findByAppointment_Patient_PatientId(1)).thenReturn(List.of(tr));

        Set<TestResult> result = service.viewResultsByPatient(patient);

        assertEquals(1, result.size());
    }

    @Test
    void viewAllTest_NoCriteria_ReturnsAll() {
        when(testResultRepository.findAll()).thenReturn(List.of(new TestResult()));

        List<TestResult> result = service.viewAllTest(null);

        assertEquals(1, result.size());
    }

    @Test
    void viewAllTest_WithCriteria_FiltersResults() {
        TestResult tr1 = new TestResult();
        tr1.setCondition("Diabetes");
        Appointment appt = new Appointment();
        DiagnosticCenter center = new DiagnosticCenter();
        center.setName("Apollo");
        appt.setDiagnosticCenter(center);
        tr1.setAppointment(appt);

        TestResult tr2 = new TestResult();
        tr2.setCondition("Normal");
        tr2.setAppointment(new Appointment());

        when(testResultRepository.findAll()).thenReturn(List.of(tr1, tr2));

        List<TestResult> result = service.viewAllTest("diabetes");

        assertEquals(1, result.size());
    }
}
