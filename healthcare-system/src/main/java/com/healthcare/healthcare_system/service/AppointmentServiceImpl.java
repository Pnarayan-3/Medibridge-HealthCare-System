package com.healthcare.healthcare_system.service;

import java.util.List;
import java.util.LinkedHashSet;
import java.util.Set;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.healthcare.healthcare_system.entity.Appointment;
import com.healthcare.healthcare_system.entity.Appointment.ApprovalStatus;
import com.healthcare.healthcare_system.exception.BadRequestException;
import com.healthcare.healthcare_system.exception.ResourceNotFoundException;
import com.healthcare.healthcare_system.repository.AppointmentRepository;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Service
@Transactional
public class AppointmentServiceImpl implements AppointmentService {

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Override
    public Appointment addAppointment(Appointment appointment) {
        if (appointment.getPatient() == null) {
            throw new BadRequestException("Patient is required for booking an appointment");
        }
        if (appointment.getDiagnosticCenter() == null) {
            throw new BadRequestException("Diagnostic center is required for booking an appointment");
        }
        if (appointment.getDiagnosticTests() == null || appointment.getDiagnosticTests().isEmpty()) {
            throw new BadRequestException("At least one test is required");
        }

        if (appointment.getApprovalStatus() == null) {
            appointment.setApprovalStatus(ApprovalStatus.PENDING);
        }

        return appointmentRepository.save(appointment);
    }

    @Override
    public Appointment viewAppointment(int appointmentId) {
        return appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with id: " + appointmentId));
    }

    @Override
    public Appointment updateAppointment(Appointment appointment) {
        if (appointment.getId() == null) {
            throw new BadRequestException("Appointment ID is required for update");
        }

        appointmentRepository.findById(appointment.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with id: " + appointment.getId()));

        return appointmentRepository.save(appointment);
    }

    @Override
    public Appointment removeAppointment(Appointment appointment) {
        if (appointment == null || appointment.getId() == null) {
            throw new BadRequestException("Appointment ID is required for delete");
        }

        Appointment existing = appointmentRepository.findById(appointment.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with id: " + appointment.getId()));

        appointmentRepository.delete(existing);
        return existing;
    }

    @Override
    public Set<Appointment> viewAppointments(String patientName) {
        return new LinkedHashSet<>(appointmentRepository.findByPatient_User_Username(patientName));
    }

    @Override
    public List<Appointment> viewAppointmentsByCenter(String centerName) {
        return appointmentRepository.findByDiagnosticCenter_Name(centerName);
    }

    @Override
    public List<Appointment> viewAppointmentsByStatus(String status) {
        try {
            ApprovalStatus approvalStatus = ApprovalStatus.valueOf(status.toUpperCase());
            return appointmentRepository.findByApprovalStatus(approvalStatus);
        } catch (Exception e) {
            throw new BadRequestException("Invalid appointment status: " + status);
        }
    }

    @Override
    public Appointment approveAppointment(Integer appointmentId) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with id: " + appointmentId));

        appointment.setApprovalStatus(ApprovalStatus.APPROVED);
        return appointmentRepository.save(appointment);
    }

    @Override
    public Appointment rejectAppointment(Integer appointmentId) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with id: " + appointmentId));

        appointment.setApprovalStatus(ApprovalStatus.REJECTED);
        return appointmentRepository.save(appointment);
    }

    @Override
    public Appointment rescheduleAppointment(Integer appointmentId, LocalDate newDate) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with id: " + appointmentId));

        if (appointment.getPayment() != null
                && appointment.getPayment().getPaymentStatus() == com.healthcare.healthcare_system.entity.Payment.PaymentStatus.SUCCESS) {
            throw new BadRequestException("Cannot reschedule a paid appointment.");
        }

        if (newDate.isBefore(LocalDate.now())) {
            throw new BadRequestException("New appointment date cannot be in the past.");
        }

        appointment.setAppointmentDate(newDate);
        appointment.setApprovalStatus(ApprovalStatus.PENDING);
        return appointmentRepository.save(appointment);
    }

    @Override
    public List<Appointment> getAppointmentList(int centreId, String test, int status) {
        ApprovalStatus approvalStatus;
        try {
            approvalStatus = ApprovalStatus.values()[status];
        } catch (Exception e) {
            throw new IllegalArgumentException("Invalid status: " + status);
        }

        List<Appointment> appointments =
                appointmentRepository.findAppointmentsByCenterTestAndStatus(
                        centreId,
                        test,
                        approvalStatus
                );

        if (appointments == null || appointments.isEmpty()) {
            throw new ResourceNotFoundException(
                    "No appointments found for centerId: " + centreId +
                    ", testName: " + test +
                    ", status: " + status
            );
        }

        return appointments;
    }
}