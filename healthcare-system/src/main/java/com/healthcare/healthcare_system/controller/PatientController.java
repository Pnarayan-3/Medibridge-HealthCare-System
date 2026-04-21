package com.healthcare.healthcare_system.controller;

import java.util.List;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.healthcare.healthcare_system.dto.PatientDTO;
import com.healthcare.healthcare_system.entity.Patient;
import com.healthcare.healthcare_system.entity.TestResult;
import com.healthcare.healthcare_system.entity.User;
import com.healthcare.healthcare_system.repository.UserRepository;
import com.healthcare.healthcare_system.service.PatientService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/patients")
@Tag(name = "Patient Controller", description = "APIs for patient registration and records")
public class PatientController {

    @Autowired
    private PatientService patientService;

    @Autowired
    private UserRepository userRepository;

    private PatientDTO mapToDTO(Patient patient) {
        if (patient == null) {
            return null;
        }

        PatientDTO dto = new PatientDTO();
        dto.setPatientId(patient.getPatientId());
        dto.setName(patient.getName());
        dto.setPhoneNo(patient.getPhoneNo());
        dto.setAge(patient.getAge());
        dto.setGender(patient.getGender());
        dto.setEmail(patient.getEmail());
        dto.setBloodGroup(patient.getBloodGroup());
        dto.setHeightCm(patient.getHeightCm());
        dto.setWeightKg(patient.getWeightKg());
        dto.setBmi(patient.getBmi());
        dto.setExistingConditions(patient.getExistingConditions());
        dto.setPastSurgeries(patient.getPastSurgeries());
        dto.setAllergies(patient.getAllergies());

        if (patient.getUser() != null) {
            dto.setUserId(patient.getUser().getId());
        }

        return dto;
    }

    private Patient mapToEntity(PatientDTO dto) {
        Patient patient = new Patient();
        patient.setName(dto.getName());
        patient.setPhoneNo(dto.getPhoneNo());
        patient.setAge(dto.getAge());
        patient.setGender(dto.getGender());
        patient.setEmail(dto.getEmail());
        patient.setBloodGroup(dto.getBloodGroup());
        patient.setHeightCm(dto.getHeightCm());
        patient.setWeightKg(dto.getWeightKg());
        patient.setBmi(calculateBmi(dto.getHeightCm(), dto.getWeightKg()));
        patient.setExistingConditions(dto.getExistingConditions());
        patient.setPastSurgeries(dto.getPastSurgeries());
        patient.setAllergies(dto.getAllergies());

        if (dto.getUserId() != null) {
            User user = userRepository.findById(dto.getUserId()).orElse(null);
            patient.setUser(user);
        }

        return patient;
    }

    private Double calculateBmi(Double heightCm, Double weightKg) {
        if (heightCm == null || weightKg == null || heightCm <= 0 || weightKg <= 0) return null;
        double heightM = heightCm / 100.0;
        return Math.round((weightKg / (heightM * heightM)) * 10.0) / 10.0;
    }

    @GetMapping("/all")
    @Operation(summary = "Get all patients", description = "Returns all registered patients")
    @ApiResponse(responseCode = "200", description = "All patients fetched")
    public List<PatientDTO> getAllPatients() {
        return patientService.getAllPatients().stream().map(this::mapToDTO).toList();
    }

    @PostMapping("/register")
    @Operation(summary = "Register patient", description = "Creates a new patient profile linked to a user")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Patient registered successfully"),
        @ApiResponse(responseCode = "400", description = "Invalid input data")
    })
    public PatientDTO registerPatient(@Valid @RequestBody PatientDTO dto) {
        if (dto.getUserId() != null) {
            User user = userRepository.findById(dto.getUserId()).orElse(null);
            if (user != null && user.getRole() == User.Role.ADMIN) {
                throw new com.healthcare.healthcare_system.exception.BadRequestException("Admin users cannot register as patients.");
            }
        }
        Patient saved = patientService.registerPatient(mapToEntity(dto));
        return mapToDTO(saved);
    }

    @PutMapping("/update")
    @Operation(summary = "Update patient", description = "Updates patient details")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Patient updated successfully"),
        @ApiResponse(responseCode = "400", description = "Invalid input data"),
        @ApiResponse(responseCode = "404", description = "Patient not found")
    })
    public PatientDTO updatePatientDetails(@Valid @RequestBody PatientDTO dto) {
        Patient existing = patientService.getAllPatients().stream()
                .filter(p -> p.getPatientId().equals(dto.getPatientId()))
                .findFirst()
                .orElseThrow(() -> new com.healthcare.healthcare_system.exception.ResourceNotFoundException("Patient not found"));

        existing.setName(dto.getName());
        existing.setPhoneNo(dto.getPhoneNo());
        existing.setAge(dto.getAge());
        existing.setGender(dto.getGender());
        existing.setEmail(dto.getEmail());
        existing.setBloodGroup(dto.getBloodGroup());
        existing.setHeightCm(dto.getHeightCm());
        existing.setWeightKg(dto.getWeightKg());
        existing.setBmi(calculateBmi(dto.getHeightCm(), dto.getWeightKg()));
        existing.setExistingConditions(dto.getExistingConditions());
        existing.setPastSurgeries(dto.getPastSurgeries());
        existing.setAllergies(dto.getAllergies());

        if (dto.getUserId() != null) {
            User user = userRepository.findById(dto.getUserId()).orElse(null);
            existing.setUser(user);
        }

        Patient updated = patientService.updatePatientDetails(existing);
        return mapToDTO(updated);
    }

    @GetMapping("/{username}")
    @Operation(summary = "Get patient by username", description = "Returns patient details linked to the username")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Patient fetched successfully"),
        @ApiResponse(responseCode = "404", description = "Patient not found")
    })
    public PatientDTO viewPatient(@PathVariable String username) {
        Patient patient = patientService.viewPatient(username);
        return mapToDTO(patient);
    }

    @GetMapping("/results/{username}")
    @Operation(summary = "Get all test results", description = "Returns all test results of a patient by username")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Test results fetched successfully"),
        @ApiResponse(responseCode = "404", description = "No results found")
    })
    public List<TestResult> getAllTestResult(@PathVariable String username) {
        return patientService.getAllTestResult(username);
    }

    @GetMapping("/result/{id}")
    @Operation(summary = "Get one test result", description = "Returns a single test result by its ID")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Test result fetched successfully"),
        @ApiResponse(responseCode = "404", description = "Test result not found")
    })
    public TestResult viewTestResult(@PathVariable Integer id) {
        return patientService.viewTestResult(id);
    }

    @PostMapping("/{username}/profile-image")
    @Operation(summary = "Upload profile image", description = "Uploads a profile picture for the patient")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Image uploaded successfully"),
        @ApiResponse(responseCode = "404", description = "Patient not found")
    })
    public PatientDTO uploadProfileImage(@PathVariable String username, @RequestParam("file") MultipartFile file) {
        try {
            Patient patient = patientService.viewPatient(username);
            patient.setProfileImage(file.getBytes());
            patient.setProfileImageType(file.getContentType());
            Patient updated = patientService.updatePatientDetails(patient);
            return mapToDTO(updated);
        } catch (Exception e) {
            throw new com.healthcare.healthcare_system.exception.BadRequestException("Failed to upload image: " + e.getMessage());
        }
    }

    @GetMapping("/{username}/profile-image")
    @Operation(summary = "Get profile image", description = "Returns the profile picture of a patient")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Image fetched successfully"),
        @ApiResponse(responseCode = "404", description = "Patient or image not found")
    })
    public ResponseEntity<byte[]> getProfileImage(@PathVariable String username) {
        Patient patient = patientService.viewPatient(username);
        if (patient.getProfileImage() == null) {
            return ResponseEntity.notFound().build();
        }
        String contentType = patient.getProfileImageType() != null ? patient.getProfileImageType() : "image/png";
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType))
                .body(patient.getProfileImage());
    }
}