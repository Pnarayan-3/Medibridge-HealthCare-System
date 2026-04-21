package com.healthcare.healthcare_system.service;

public interface PasswordResetService {

    /** Sends a 6-digit OTP to the user's email. */
    void sendOtp(String usernameOrEmail);

    /** Verifies the OTP and resets the password. */
    void resetPassword(String usernameOrEmail, String otp, String newPassword);
}
