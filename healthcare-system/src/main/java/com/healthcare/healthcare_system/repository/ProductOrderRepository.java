package com.healthcare.healthcare_system.repository;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import com.healthcare.healthcare_system.entity.ProductOrder;

public interface ProductOrderRepository extends JpaRepository<ProductOrder, Integer> {
    List<ProductOrder> findByPatientPatientId(Integer patientId);
    List<ProductOrder> findByOrderedAtBetween(LocalDateTime start, LocalDateTime end);
}
