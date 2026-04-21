package com.healthcare.healthcare_system.controller;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.healthcare.healthcare_system.dto.auth.ForgotPasswordRequestDTO;
import com.healthcare.healthcare_system.dto.auth.ResetPasswordDTO;
import com.healthcare.healthcare_system.service.PasswordResetService;
import com.healthcare.healthcare_system.security.RateLimiter;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;

import java.util.Map;

@RestController
@RequestMapping("/auth")
@Tag(name = "Password Reset", description = "Forgot-password / OTP reset APIs")
public class PasswordResetController {

    @Autowired
    private PasswordResetService passwordResetService;

    @PostMapping("/forgot-password")
    @RateLimiter(maxRequests = 3, windowSeconds = 60)
    @Operation(summary = "Request password reset OTP", description = "Sends a 6-digit OTP to the user's registered email")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "OTP sent successfully"),
        @ApiResponse(responseCode = "404", description = "User not found")
    })
    public Map<String, String> forgotPassword(@Valid @RequestBody ForgotPasswordRequestDTO request) {
        passwordResetService.sendOtp(request.getUsernameOrEmail());
        return Map.of("message", "OTP has been sent to your registered email.");
    }

    @PostMapping("/reset-password")
    @RateLimiter(maxRequests = 5, windowSeconds = 60)
    @Operation(summary = "Reset password with OTP", description = "Verifies the OTP and updates the password")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Password reset successful"),
        @ApiResponse(responseCode = "400", description = "Invalid or expired OTP")
    })
    public Map<String, String> resetPassword(@Valid @RequestBody ResetPasswordDTO request) {
        passwordResetService.resetPassword(
                request.getUsernameOrEmail(),
                request.getOtp(),
                request.getNewPassword()
        );
        return Map.of("message", "Password has been reset successfully.");
    }
}
