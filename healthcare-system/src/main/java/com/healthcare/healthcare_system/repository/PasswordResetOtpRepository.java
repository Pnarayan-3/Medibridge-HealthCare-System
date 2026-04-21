package com.healthcare.healthcare_system.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.healthcare.healthcare_system.entity.PasswordResetOtp;
import com.healthcare.healthcare_system.entity.User;

import java.util.Optional;

public interface PasswordResetOtpRepository extends JpaRepository<PasswordResetOtp, Long> {

    Optional<PasswordResetOtp> findTopByUserAndUsedFalseOrderByCreatedAtDesc(User user);

    void deleteAllByUser(User user);
}
