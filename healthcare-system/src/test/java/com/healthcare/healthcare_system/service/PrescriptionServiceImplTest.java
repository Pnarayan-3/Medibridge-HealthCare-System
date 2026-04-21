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
import com.healthcare.healthcare_system.entity.Patient;
import com.healthcare.healthcare_system.entity.Prescription;
import com.healthcare.healthcare_system.exception.BadRequestException;
import com.healthcare.healthcare_system.exception.ResourceNotFoundException;
import com.healthcare.healthcare_system.repository.PrescriptionRepository;

@ExtendWith(MockitoExtension.class)
class PrescriptionServiceImplTest {

    @Mock
    private PrescriptionRepository prescriptionRepository;

    @InjectMocks
    private PrescriptionServiceImpl service;

    @Test
    void createPrescription_Valid_Saves() {
        Prescription p = new Prescription();
        p.setPatient(new Patient());
        p.setAppointment(new Appointment());
        when(prescriptionRepository.save(p)).thenReturn(p);

        Prescription result = service.createPrescription(p);

        assertNotNull(result);
        verify(prescriptionRepository).save(p);
    }

    @Test
    void createPrescription_NullPatient_ThrowsBadRequest() {
        Prescription p = new Prescription();
        p.setAppointment(new Appointment());

        assertThrows(BadRequestException.class,
                () -> service.createPrescription(p));
    }

    @Test
    void createPrescription_NullAppointment_ThrowsBadRequest() {
        Prescription p = new Prescription();
        p.setPatient(new Patient());

        assertThrows(BadRequestException.class,
                () -> service.createPrescription(p));
    }

    @Test
    void getPrescriptionsByPatient_ReturnsList() {
        when(prescriptionRepository.findByPatient_PatientId(1)).thenReturn(List.of(new Prescription()));

        List<Prescription> result = service.getPrescriptionsByPatient(1);

        assertEquals(1, result.size());
    }

    @Test
    void updatePrescription_NullId_ThrowsBadRequest() {
        Prescription p = new Prescription();

        assertThrows(BadRequestException.class,
                () -> service.updatePrescription(p));
    }

    @Test
    void getPrescriptionById_Found() {
        Prescription p = new Prescription();
        p.setId(1);
        when(prescriptionRepository.findById(1)).thenReturn(Optional.of(p));

        Prescription result = service.getPrescriptionById(1);

        assertEquals(1, result.getId());
    }

    @Test
    void getPrescriptionById_NotFound_Throws() {
        when(prescriptionRepository.findById(99)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> service.getPrescriptionById(99));
    }
}
