package com.healthcare.healthcare_system.service;

import java.util.List;

import com.healthcare.healthcare_system.entity.Prescription;

public interface PrescriptionService {

    Prescription createPrescription(Prescription prescription);

    List<Prescription> getPrescriptionsByPatient(Integer patientId);

    Prescription updatePrescription(Prescription prescription);

    Prescription getPrescriptionById(Integer prescriptionId);

    Prescription downloadPrescription(Integer prescriptionId);
}