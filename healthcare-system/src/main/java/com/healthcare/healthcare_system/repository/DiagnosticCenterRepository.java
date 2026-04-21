package com.healthcare.healthcare_system.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import com.healthcare.healthcare_system.entity.Appointment;
import com.healthcare.healthcare_system.entity.DiagnosticCenter;
import com.healthcare.healthcare_system.entity.DiagnosticTest;

public interface DiagnosticCenterRepository extends JpaRepository<DiagnosticCenter, Integer> {
    DiagnosticCenter findByName(String name);

    @Query("SELECT t FROM DiagnosticCenter dc JOIN dc.tests t WHERE dc.id = :centerId AND LOWER(t.testName) = LOWER(:testName)")
    DiagnosticTest findTestDetailsByCenterAndName(@Param("centerId") Integer centerId,
                                                  @Param("testName") String testName);

    @Query("SELECT t FROM DiagnosticCenter dc JOIN dc.tests t WHERE dc.id = :centerId AND t.id = :testId")
    DiagnosticTest findTestByCenterAndId(@Param("centerId") Integer centerId,
                                         @Param("testId") Integer testId);

    @Modifying
    @Transactional
    @Query(value = "INSERT INTO center_tests (center_id, test_id) VALUES (:centerId, :testId)", nativeQuery = true)
    void linkTestToCenter(@Param("centerId") Integer centerId, @Param("testId") Integer testId);

    @Query("SELECT a FROM Appointment a WHERE a.diagnosticCenter.name = :centerName")
    List<Appointment> findAppointmentsByCenterName(@Param("centerName") String centerName);

    default List<DiagnosticCenter> getAllDiagnosticCenters() {
        return findAll();
    }

    default DiagnosticCenter addDiagnosticCenter(DiagnosticCenter diagnosticCenter) {
        return save(diagnosticCenter);
    }

    default DiagnosticCenter getDiagnosticCenterById(int diagnosticCenterId) {
        return findById(diagnosticCenterId).orElse(null);
    }

    default DiagnosticCenter updateDiagnosticCenter(DiagnosticCenter diagnosticCenter) {
        return save(diagnosticCenter);
    }

    default DiagnosticTest viewTestDetails(int diagnosticCenterId, String testName) {
        return findTestDetailsByCenterAndName(diagnosticCenterId, testName);
    }

    default DiagnosticTest addTest(int diagnosticCenterId, int testId) {
        linkTestToCenter(diagnosticCenterId, testId);
        return findTestByCenterAndId(diagnosticCenterId, testId);
    }

    default DiagnosticCenter getDiagnosticCenter(String centerName) {
        return findByName(centerName);
    }

    default DiagnosticCenter removeDiagnosticCenter(int id) {
        DiagnosticCenter existing = findById(id).orElse(null);
        if (existing != null) {
            delete(existing);
        }
        return existing;
    }

    default List<Appointment> getListOfAppointments(String centerName) {
        return findAppointmentsByCenterName(centerName);
    }
}