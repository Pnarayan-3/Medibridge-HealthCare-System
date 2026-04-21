package com.healthcare.healthcare_system.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthcare.healthcare_system.entity.Prescription;

public interface PrescriptionRepository extends JpaRepository<Prescription, Integer> {

    List<Prescription> findByPatient_PatientId(Integer patientId);

    List<Prescription> findByAppointment_Id(Integer appointmentId);
}