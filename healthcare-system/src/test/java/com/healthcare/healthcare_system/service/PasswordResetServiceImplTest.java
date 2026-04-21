package com.healthcare.healthcare_system.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import java.time.LocalDateTime;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.healthcare.healthcare_system.entity.PasswordResetOtp;
import com.healthcare.healthcare_system.entity.User;
import com.healthcare.healthcare_system.exception.BadRequestException;
import com.healthcare.healthcare_system.exception.ResourceNotFoundException;
import com.healthcare.healthcare_system.repository.PasswordResetOtpRepository;
import com.healthcare.healthcare_system.repository.UserRepository;

@ExtendWith(MockitoExtension.class)
class PasswordResetServiceImplTest {

    @Mock private UserRepository userRepository;
    @Mock private PasswordResetOtpRepository otpRepository;
    @Mock private JavaMailSender mailSender;
    @Mock private PasswordEncoder passwordEncoder;

    @InjectMocks
    private PasswordResetServiceImpl service;

    @Test
    void sendOtp_Success() {
        User user = new User();
        user.setUsername("john");
        user.setEmail("john@test.com");
        when(userRepository.findByEmail("john@test.com")).thenReturn(user);
        when(otpRepository.save(any(PasswordResetOtp.class))).thenAnswer(inv -> inv.getArgument(0));
        doNothing().when(mailSender).send(any(SimpleMailMessage.class));

        assertDoesNotThrow(() -> service.sendOtp("john@test.com"));

        verify(otpRepository).save(any(PasswordResetOtp.class));
        verify(mailSender).send(any(SimpleMailMessage.class));
    }

    @Test
    void sendOtp_UserNotFound_Throws() {
        when(userRepository.findByEmail("unknown@test.com")).thenReturn(null);

        assertThrows(ResourceNotFoundException.class,
                () -> service.sendOtp("unknown@test.com"));
    }

    @Test
    void resetPassword_Success() {
        User user = new User();
        user.setUsername("john");
        user.setEmail("john@test.com");

        PasswordResetOtp otp = new PasswordResetOtp(user, "123456",
                LocalDateTime.now().plusMinutes(10));

        when(userRepository.findByEmail("john@test.com")).thenReturn(user);
        when(otpRepository.findTopByUserAndUsedFalseOrderByCreatedAtDesc(user))
                .thenReturn(Optional.of(otp));
        when(passwordEncoder.encode("newPass")).thenReturn("encodedNewPass");
        when(userRepository.save(user)).thenReturn(user);

        assertDoesNotThrow(() -> service.resetPassword("john@test.com", "123456", "newPass"));

        assertTrue(otp.isUsed());
        assertEquals("encodedNewPass", user.getPassword());
    }

    @Test
    void resetPassword_NoOtpFound_ThrowsBadRequest() {
        User user = new User();
        when(userRepository.findByEmail("john@test.com")).thenReturn(user);
        when(otpRepository.findTopByUserAndUsedFalseOrderByCreatedAtDesc(user))
                .thenReturn(Optional.empty());

        assertThrows(BadRequestException.class,
                () -> service.resetPassword("john@test.com", "123456", "newPass"));
    }

    @Test
    void resetPassword_ExpiredOtp_ThrowsBadRequest() {
        User user = new User();
        PasswordResetOtp otp = new PasswordResetOtp(user, "123456",
                LocalDateTime.now().minusMinutes(5));

        when(userRepository.findByEmail("john@test.com")).thenReturn(user);
        when(otpRepository.findTopByUserAndUsedFalseOrderByCreatedAtDesc(user))
                .thenReturn(Optional.of(otp));

        assertThrows(BadRequestException.class,
                () -> service.resetPassword("john@test.com", "123456", "newPass"));
    }

    @Test
    void resetPassword_WrongOtp_ThrowsBadRequest() {
        User user = new User();
        PasswordResetOtp otp = new PasswordResetOtp(user, "123456",
                LocalDateTime.now().plusMinutes(10));

        when(userRepository.findByEmail("john@test.com")).thenReturn(user);
        when(otpRepository.findTopByUserAndUsedFalseOrderByCreatedAtDesc(user))
                .thenReturn(Optional.of(otp));

        assertThrows(BadRequestException.class,
                () -> service.resetPassword("john@test.com", "999999", "newPass"));
    }

    @Test
    void resetPassword_UserNotFound_Throws() {
        when(userRepository.findByEmail("unknown@test.com")).thenReturn(null);

        assertThrows(ResourceNotFoundException.class,
                () -> service.resetPassword("unknown@test.com", "123456", "newPass"));
    }
}
