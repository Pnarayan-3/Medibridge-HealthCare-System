package com.healthcare.healthcare_system.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.healthcare.healthcare_system.entity.Prescription;
import com.healthcare.healthcare_system.exception.BadRequestException;
import com.healthcare.healthcare_system.exception.ResourceNotFoundException;
import com.healthcare.healthcare_system.repository.PrescriptionRepository;

@Service
public class PrescriptionServiceImpl implements PrescriptionService {

    @Autowired
    private PrescriptionRepository prescriptionRepository;

    @Override
    public Prescription createPrescription(Prescription prescription) {
        if (prescription.getPatient() == null) {
            throw new BadRequestException("Patient is required");
        }
        if (prescription.getAppointment() == null) {
            throw new BadRequestException("Appointment is required");
        }
       

        return prescriptionRepository.save(prescription);
    }

    @Override
    public List<Prescription> getPrescriptionsByPatient(Integer patientId) {
        return prescriptionRepository.findByPatient_PatientId(patientId);
    }

    @Override
    public Prescription updatePrescription(Prescription prescription) {
        if (prescription.getId() == null) {
            throw new BadRequestException("Prescription ID is required for update");
        }

        prescriptionRepository.findById(prescription.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Prescription not found with id: " + prescription.getId()));

        return prescriptionRepository.save(prescription);
    }

    @Override
    public Prescription getPrescriptionById(Integer prescriptionId) {
        return prescriptionRepository.findById(prescriptionId)
                .orElseThrow(() -> new ResourceNotFoundException("Prescription not found with id: " + prescriptionId));
    }

    @Override
    public Prescription downloadPrescription(Integer prescriptionId) {
        return prescriptionRepository.findById(prescriptionId)
                .orElseThrow(() -> new ResourceNotFoundException("Prescription not found with id: " + prescriptionId));
    }
}