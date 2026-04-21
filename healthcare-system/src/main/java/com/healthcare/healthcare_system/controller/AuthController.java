package com.healthcare.healthcare_system.controller;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.annotation.*;

import com.healthcare.healthcare_system.dto.auth.LoginRequestDTO;
import com.healthcare.healthcare_system.dto.auth.LoginResponseDTO;
import com.healthcare.healthcare_system.entity.User;
import com.healthcare.healthcare_system.exception.BadRequestException;
import com.healthcare.healthcare_system.repository.UserRepository;
import com.healthcare.healthcare_system.security.JwtUtil;
import com.healthcare.healthcare_system.security.RateLimiter;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/auth")
@Tag(name = "Auth Controller", description = "Authentication APIs for JWT login")
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/login")
    @RateLimiter(maxRequests = 5, windowSeconds = 60)
    @Operation(summary = "Login and generate JWT", description = "Authenticates user and returns JWT token")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Login successful"),
        @ApiResponse(responseCode = "400", description = "Invalid login request"),
        @ApiResponse(responseCode = "401", description = "Authentication failed")
    })
    public LoginResponseDTO login(@Valid @RequestBody LoginRequestDTO request) {
        try {
            // Case-sensitive username check
            User user = userRepository.findByUsername(request.getUsername());
            if (user == null || !user.getUsername().equals(request.getUsername())) {
                throw new BadRequestException("Invalid username or password");
            }

            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
            );

            if (!authentication.isAuthenticated()) {
                throw new BadRequestException("Invalid username or password");
            }

            String token = jwtUtil.generateToken(user.getUsername(), user.getRole().name());
            return new LoginResponseDTO(token, user.getUsername(), user.getRole().name());
        } catch (AuthenticationException ex) {
            throw new BadRequestException("Invalid username or password");
        }
    }
}