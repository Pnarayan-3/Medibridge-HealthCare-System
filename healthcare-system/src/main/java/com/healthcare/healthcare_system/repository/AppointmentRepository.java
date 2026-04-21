package com.healthcare.healthcare_system.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.LinkedHashSet;
import java.util.Set;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.healthcare.healthcare_system.entity.Appointment;
import com.healthcare.healthcare_system.entity.Appointment.ApprovalStatus;

public interface AppointmentRepository extends JpaRepository<Appointment, Integer> {

    List<Appointment> findByAppointmentDateBetween(LocalDate start, LocalDate end);

    List<Appointment> findByPatient_User_Username(String username);

    List<Appointment> findByDiagnosticCenter_Name(String centerName);

    List<Appointment> findByApprovalStatus(ApprovalStatus approvalStatus);

        @Query("SELECT DISTINCT a " +
          "FROM Appointment a " +
          "JOIN a.diagnosticTests t " +
          "WHERE a.diagnosticCenter.id = :centerId " +
          "AND LOWER(t.testName) = LOWER(:testName) " +
          "AND a.approvalStatus = :status")
    List<Appointment> findAppointmentsByCenterTestAndStatus(
            @Param("centerId") Integer centerId,
            @Param("testName") String testName,
            @Param("status") ApprovalStatus status
    );

    default Appointment addAppointment(Appointment appointment) {
        return save(appointment);
    }

    default Set<Appointment> viewAppointments(String patientName) {
        return new LinkedHashSet<>(findByPatient_User_Username(patientName));
    }

    default Appointment viewAppointment(int appointmentId) {
        return findById(appointmentId).orElse(null);
    }

    default Appointment updateAppointment(Appointment appointment) {
        return save(appointment);
    }

    default List<Appointment> getAppointmentList(int centreId, String test, int status) {
        ApprovalStatus approvalStatus = ApprovalStatus.values()[status];
        return findAppointmentsByCenterTestAndStatus(centreId, test, approvalStatus);
    }

    default Appointment removeAppointment(Appointment appointment) {
        if (appointment == null || appointment.getId() == null) {
            return null;
        }
        Appointment existing = findById(appointment.getId()).orElse(null);
        if (existing != null) {
            delete(existing);
        }
        return existing;
    }
}