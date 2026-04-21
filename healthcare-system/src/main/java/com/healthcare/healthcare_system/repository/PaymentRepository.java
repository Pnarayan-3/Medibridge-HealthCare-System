package com.healthcare.healthcare_system.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.healthcare.healthcare_system.entity.Payment;

public interface PaymentRepository extends JpaRepository<Payment, Integer> {
}