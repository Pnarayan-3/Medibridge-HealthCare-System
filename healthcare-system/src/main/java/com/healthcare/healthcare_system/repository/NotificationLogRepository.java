package com.healthcare.healthcare_system.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthcare.healthcare_system.entity.NotificationLog;

public interface NotificationLogRepository extends JpaRepository<NotificationLog, Integer> {

    List<NotificationLog> findByPatient_PatientId(Integer patientId);

    List<NotificationLog> findByAppointment_Id(Integer appointmentId);
}