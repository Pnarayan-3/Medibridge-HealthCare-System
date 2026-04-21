package com.healthcare.healthcare_system.service;

import java.security.SecureRandom;
import java.time.LocalDateTime;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.healthcare.healthcare_system.entity.PasswordResetOtp;
import com.healthcare.healthcare_system.entity.User;
import com.healthcare.healthcare_system.exception.BadRequestException;
import com.healthcare.healthcare_system.exception.ResourceNotFoundException;
import com.healthcare.healthcare_system.repository.PasswordResetOtpRepository;
import com.healthcare.healthcare_system.repository.UserRepository;

@Service
public class PasswordResetServiceImpl implements PasswordResetService {

    private static final int OTP_EXPIRY_MINUTES = 10;
    private static final SecureRandom RANDOM = new SecureRandom();

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordResetOtpRepository otpRepository;

    @Autowired
    private JavaMailSender mailSender;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void sendOtp(String usernameOrEmail) {
        User user = findUser(usernameOrEmail);

        // Generate 6-digit OTP
        String otp = String.format("%06d", RANDOM.nextInt(1_000_000));
        LocalDateTime expiresAt = LocalDateTime.now().plusMinutes(OTP_EXPIRY_MINUTES);

        PasswordResetOtp otpEntity = new PasswordResetOtp(user, otp, expiresAt);
        otpRepository.save(otpEntity);

        // Send email
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(user.getEmail());
        message.setSubject("MediBridge - Password Reset OTP");
        message.setText(
            "Hello " + user.getUsername() + ",\n\n"
            + "Your password reset OTP is: " + otp + "\n\n"
            + "This OTP is valid for " + OTP_EXPIRY_MINUTES + " minutes.\n"
            + "If you did not request this, please ignore this email.\n\n"
            + "— MediBridge Team"
        );
        mailSender.send(message);
    }

    @Override
    @Transactional
    public void resetPassword(String usernameOrEmail, String otp, String newPassword) {
        User user = findUser(usernameOrEmail);

        PasswordResetOtp otpEntity = otpRepository
                .findTopByUserAndUsedFalseOrderByCreatedAtDesc(user)
                .orElseThrow(() -> new BadRequestException("No OTP found. Please request a new one."));

        if (otpEntity.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("OTP has expired. Please request a new one.");
        }

        if (!otpEntity.getOtp().equals(otp)) {
            throw new BadRequestException("Invalid OTP.");
        }

        // Mark used
        otpEntity.setUsed(true);
        otpRepository.save(otpEntity);

        // Update password
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
    }

    private User findUser(String usernameOrEmail) {
        User user = userRepository.findByEmail(usernameOrEmail);
        if (user == null) {
            throw new ResourceNotFoundException("No account found with that email address.");
        }
        return user;
    }
}
