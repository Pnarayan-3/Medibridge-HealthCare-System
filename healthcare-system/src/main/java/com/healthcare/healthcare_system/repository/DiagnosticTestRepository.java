package com.healthcare.healthcare_system.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import com.healthcare.healthcare_system.entity.DiagnosticTest;

public interface DiagnosticTestRepository extends JpaRepository<DiagnosticTest, Integer> {
    DiagnosticTest findByTestName(String testName);
    List<DiagnosticTest> findByDiagnosticCenters_Id(Integer centerId);

    @Modifying
    @Transactional
    @Query(value = "DELETE FROM center_tests WHERE center_id = :centerId AND test_id = :testId", nativeQuery = true)
    int unlinkTestFromCenter(@Param("centerId") Integer centerId, @Param("testId") Integer testId);

    default List<DiagnosticTest> getAllTest() {
        return findAll();
    }

    default DiagnosticTest addNewTest(DiagnosticTest test) {
        return save(test);
    }

    default List<DiagnosticTest> getTestsOfDiagnosticCenter(int centerId) {
        return findByDiagnosticCenters_Id(centerId);
    }

    default DiagnosticTest updateTestDetail(DiagnosticTest test) {
        return save(test);
    }

    default DiagnosticTest removeTestFromDiagnosticCenter(int centerId, DiagnosticTest test) {
        if (test == null || test.getId() == null) {
            return null;
        }
        unlinkTestFromCenter(centerId, test.getId());
        return findById(test.getId()).orElse(null);
    }
}