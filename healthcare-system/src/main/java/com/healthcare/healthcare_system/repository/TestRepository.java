package com.healthcare.healthcare_system.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.healthcare.healthcare_system.entity.DiagnosticTest;

public interface TestRepository extends JpaRepository<DiagnosticTest, Integer> {

    @Query("SELECT t FROM DiagnosticTest t " +
           "WHERE (:criteria IS NULL OR :criteria = '' " +
           "OR LOWER(t.testName) LIKE LOWER(CONCAT('%', :criteria, '%')) " +
           "OR LOWER(t.units) LIKE LOWER(CONCAT('%', :criteria, '%')) " +
           "OR LOWER(t.normalValue) LIKE LOWER(CONCAT('%', :criteria, '%')))")
    List<DiagnosticTest> searchAllTest(@Param("criteria") String criteria);

    default DiagnosticTest addTest(DiagnosticTest test) {
        return save(test);
    }

    default DiagnosticTest updateTest(DiagnosticTest test) {
        return save(test);
    }

    default DiagnosticTest removeTest(DiagnosticTest test) {
        if (test == null || test.getId() == null) {
            return null;
        }
        DiagnosticTest existing = findById(test.getId()).orElse(null);
        if (existing != null) {
            delete(existing);
        }
        return existing;
    }

    default List<DiagnosticTest> viewAllTest(String criteria) {
        return searchAllTest(criteria);
    }
}
