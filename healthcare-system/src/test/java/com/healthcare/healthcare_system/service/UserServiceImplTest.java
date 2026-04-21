package com.healthcare.healthcare_system.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.healthcare.healthcare_system.entity.User;
import com.healthcare.healthcare_system.exception.ResourceNotFoundException;
import com.healthcare.healthcare_system.repository.UserRepository;

@ExtendWith(MockitoExtension.class)
class UserServiceImplTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private UserServiceImpl userService;

    @Test
    void addUser_ShouldEncodePasswordAndSave() {
        User user = new User();
        user.setPassword("plaintext");
        when(passwordEncoder.encode("plaintext")).thenReturn("encoded");
        when(userRepository.save(user)).thenReturn(user);

        User result = userService.addUser(user);

        assertEquals("encoded", result.getPassword());
        verify(passwordEncoder).encode("plaintext");
        verify(userRepository).save(user);
    }

    @Test
    void validateUser_ValidCredentials_ReturnsUser() {
        User user = new User();
        user.setUsername("john");
        user.setPassword("encoded");
        when(userRepository.findByUsername("john")).thenReturn(user);
        when(passwordEncoder.matches("raw", "encoded")).thenReturn(true);

        User result = userService.validateUser("john", "raw");

        assertNotNull(result);
        assertEquals("john", result.getUsername());
    }

    @Test
    void validateUser_UserNotFound_ThrowsResourceNotFoundException() {
        when(userRepository.findByUsername("unknown")).thenReturn(null);

        assertThrows(ResourceNotFoundException.class,
                () -> userService.validateUser("unknown", "pass"));
    }

    @Test
    void validateUser_WrongPassword_ThrowsIllegalArgumentException() {
        User user = new User();
        user.setPassword("encoded");
        when(userRepository.findByUsername("john")).thenReturn(user);
        when(passwordEncoder.matches("wrong", "encoded")).thenReturn(false);

        assertThrows(IllegalArgumentException.class,
                () -> userService.validateUser("john", "wrong"));
    }

    @Test
    void removeUser_ValidUser_DeletesAndReturns() {
        User user = new User();
        user.setId(1);
        User existing = new User();
        existing.setId(1);
        when(userRepository.findById(1)).thenReturn(Optional.of(existing));

        User result = userService.removeUser(user);

        assertNotNull(result);
        verify(userRepository).delete(existing);
    }

    @Test
    void removeUser_NullUser_ThrowsIllegalArgumentException() {
        assertThrows(IllegalArgumentException.class,
                () -> userService.removeUser(null));
    }
}
