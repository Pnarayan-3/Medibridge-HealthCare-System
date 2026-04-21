package com.healthcare.healthcare_system.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.healthcare.healthcare_system.dto.UserDTO;
import com.healthcare.healthcare_system.entity.User;
import com.healthcare.healthcare_system.entity.User.Role;
import com.healthcare.healthcare_system.repository.UserRepository;
import com.healthcare.healthcare_system.service.UserService;
import com.healthcare.healthcare_system.service.AuditLogService;

import java.security.Principal;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/users")
@Tag(name = "User Controller", description = "APIs for user registration and login")
public class UserController {

    @Autowired
    private UserService userService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AuditLogService auditLogService;

    private UserDTO mapToDTO(User user) {
        if (user == null) return null;
        UserDTO dto = new UserDTO();
        dto.setId(user.getId());
        dto.setUsername(user.getUsername());
        dto.setPassword(user.getPassword());
        dto.setEmail(user.getEmail());
        dto.setRole(user.getRole() != null ? user.getRole().name() : null);
        dto.setConsentGiven(user.getConsentGiven());
        dto.setConsentDate(user.getConsentDate());
        return dto;
    }

    private UserDTO mapToSafeDTO(User user) {
        if (user == null) return null;
        UserDTO dto = new UserDTO();
        dto.setId(user.getId());
        dto.setUsername(user.getUsername());
        dto.setEmail(user.getEmail());
        dto.setRole(user.getRole() != null ? user.getRole().name() : null);
        dto.setConsentGiven(user.getConsentGiven());
        dto.setConsentDate(user.getConsentDate());
        return dto;
    }

    private User mapToEntity(UserDTO dto) {
        User user = new User();
        user.setUsername(dto.getUsername());
        user.setPassword(dto.getPassword());
        user.setEmail(dto.getEmail());
        if (dto.getRole() != null) {
            user.setRole(Role.valueOf(dto.getRole().toUpperCase()));
        }
        if (Boolean.TRUE.equals(dto.getConsentGiven())) {
            user.setConsentGiven(true);
            user.setConsentDate(java.time.LocalDateTime.now());
        }
        return user;
    }

    @GetMapping("/me")
    @Operation(summary = "Get current user", description = "Returns the logged-in user's details from the JWT token")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "User details returned"),
        @ApiResponse(responseCode = "401", description = "Not authenticated")
    })
    public UserDTO getCurrentUser(Principal principal) {
        User user = userRepository.findByUsername(principal.getName());
        return mapToSafeDTO(user);
    }

    @GetMapping("/all")
    @Operation(summary = "Get all users", description = "Returns all registered users (admin)")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Users fetched successfully")
    })
    public List<UserDTO> getAllUsers() {
        return userRepository.findAll()
                .stream()
                .map(this::mapToSafeDTO)
                .collect(Collectors.toList());
    }

    @PostMapping("/add")
    @Operation(summary = "Register a new user", description = "Creates a new user account")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "User created successfully"),
        @ApiResponse(responseCode = "400", description = "Invalid request data")
    })
    public UserDTO addUser(@Valid @RequestBody UserDTO dto) {
        User saved = userService.addUser(mapToEntity(dto));
        auditLogService.log("CREATE", "USER", String.valueOf(saved.getId()), "Registered user: " + saved.getUsername() + " (" + saved.getRole() + ")", saved.getUsername(), saved.getRole() != null ? saved.getRole().name() : "USER");
        return mapToDTO(saved);
    }

    @PostMapping("/login")
    @Operation(summary = "Login user", description = "Validates username and password")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Login successful"),
        @ApiResponse(responseCode = "404", description = "User not found")
    })
    public UserDTO validateUser(@RequestParam String username, @RequestParam String password) {
        return mapToDTO(userService.validateUser(username, password));
    }
    
    @DeleteMapping("/delete")
    @Operation(summary = "Delete user", description = "Deletes a user")
    public UserDTO removeUser(@RequestBody UserDTO dto, Principal principal) {

        User user = mapToEntity(dto);
        user.setId(dto.getId());

        User removed = userService.removeUser(user);
        auditLogService.log("DELETE", "USER", String.valueOf(dto.getId()), "Deleted user: " + dto.getUsername(), principal.getName(), "ADMIN");

        return mapToDTO(removed);
    }
}