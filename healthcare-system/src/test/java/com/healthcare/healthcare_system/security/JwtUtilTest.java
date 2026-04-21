package com.healthcare.healthcare_system.security;

import static org.junit.jupiter.api.Assertions.*;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class JwtUtilTest {

    private JwtUtil jwtUtil;

    @BeforeEach
    void setUp() {
        jwtUtil = new JwtUtil();
    }

    @Test
    void generateToken_ReturnsNonNullToken() {
        String token = jwtUtil.generateToken("john", "ADMIN");

        assertNotNull(token);
        assertFalse(token.isEmpty());
    }

    @Test
    void extractUsername_ReturnsCorrectUsername() {
        String token = jwtUtil.generateToken("john", "USER");

        String username = jwtUtil.extractUsername(token);

        assertEquals("john", username);
    }

    @Test
    void extractRole_ReturnsCorrectRole() {
        String token = jwtUtil.generateToken("john", "ADMIN");

        String role = jwtUtil.extractRole(token);

        assertEquals("ADMIN", role);
    }

    @Test
    void validateToken_ValidToken_ReturnsTrue() {
        String token = jwtUtil.generateToken("john", "USER");

        assertTrue(jwtUtil.validateToken(token, "john"));
    }

    @Test
    void validateToken_WrongUsername_ReturnsFalse() {
        String token = jwtUtil.generateToken("john", "USER");

        assertFalse(jwtUtil.validateToken(token, "jane"));
    }

    @Test
    void isTokenExpired_FreshToken_ReturnsFalse() {
        String token = jwtUtil.generateToken("john", "USER");

        assertFalse(jwtUtil.isTokenExpired(token));
    }
}
