package com.healthcare.healthcare_system.service;

import java.util.List;
import java.util.Set;

import com.healthcare.healthcare_system.entity.Appointment;

public interface AppointmentService {

    Appointment addAppointment(Appointment appointment);

    Appointment viewAppointment(int appointmentId);

    Appointment updateAppointment(Appointment appointment);

    Appointment removeAppointment(Appointment appointment);

    Set<Appointment> viewAppointments(String patientName);

    List<Appointment> viewAppointmentsByCenter(String centerName);

    List<Appointment> viewAppointmentsByStatus(String status);

    Appointment approveAppointment(Integer appointmentId);

    Appointment rejectAppointment(Integer appointmentId);

    Appointment rescheduleAppointment(Integer appointmentId, java.time.LocalDate newDate);
    
    List<Appointment> getAppointmentList(int centreId, String test, int status);
}