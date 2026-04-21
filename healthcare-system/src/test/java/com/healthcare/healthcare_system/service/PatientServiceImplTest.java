package com.healthcare.healthcare_system.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.*;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.healthcare.healthcare_system.entity.Patient;
import com.healthcare.healthcare_system.entity.TestResult;
import com.healthcare.healthcare_system.exception.ResourceNotFoundException;
import com.healthcare.healthcare_system.repository.PatientRepository;
import com.healthcare.healthcare_system.repository.TestResultRepository;

@ExtendWith(MockitoExtension.class)
class PatientServiceImplTest {

    @Mock private PatientRepository patientRepository;
    @Mock private TestResultRepository testResultRepository;

    @InjectMocks
    private PatientServiceImpl service;

    @Test
    void getAllPatients_ReturnsList() {
        when(patientRepository.findAll()).thenReturn(List.of(new Patient()));

        assertEquals(1, service.getAllPatients().size());
    }

    @Test
    void registerPatient_SavesAndReturns() {
        Patient patient = new Patient();
        when(patientRepository.save(patient)).thenReturn(patient);

        Patient result = service.registerPatient(patient);

        assertNotNull(result);
        verify(patientRepository).save(patient);
    }

    @Test
    void updatePatientDetails_NullId_ThrowsIllegalArgument() {
        Patient patient = new Patient();

        assertThrows(IllegalArgumentException.class,
                () -> service.updatePatientDetails(patient));
    }

    @Test
    void updatePatientDetails_NotFound_ThrowsResourceNotFound() {
        Patient patient = new Patient();
        patient.setPatientId(99);
        when(patientRepository.findById(99)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> service.updatePatientDetails(patient));
    }

    @Test
    void viewPatient_Found_Returns() {
        Patient patient = new Patient();
        patient.setName("John");
        when(patientRepository.findByUser_Username("john")).thenReturn(patient);

        Patient result = service.viewPatient("john");

        assertEquals("John", result.getName());
    }

    @Test
    void viewPatient_NotFound_Throws() {
        when(patientRepository.findByUser_Username("unknown")).thenReturn(null);

        assertThrows(ResourceNotFoundException.class,
                () -> service.viewPatient("unknown"));
    }

    @Test
    void viewTestResult_NotFound_Throws() {
        when(testResultRepository.findById(99)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> service.viewTestResult(99));
    }
}
