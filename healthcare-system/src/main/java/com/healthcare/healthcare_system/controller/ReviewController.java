package com.healthcare.healthcare_system.controller;

import java.time.format.DateTimeFormatter;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.healthcare.healthcare_system.dto.ReviewDTO;
import com.healthcare.healthcare_system.entity.Review;
import com.healthcare.healthcare_system.entity.User;
import com.healthcare.healthcare_system.exception.BadRequestException;
import com.healthcare.healthcare_system.repository.ReviewRepository;
import com.healthcare.healthcare_system.repository.UserRepository;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

import java.security.Principal;

@RestController
@RequestMapping("/reviews")
@Tag(name = "Reviews", description = "Platform review and rating APIs")
public class ReviewController {

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private UserRepository userRepository;

    private static final DateTimeFormatter FMT = DateTimeFormatter.ofPattern("dd MMM yyyy");

    @GetMapping("/all")
    @Operation(summary = "Get all reviews", description = "Returns all platform reviews (public)")
    @ApiResponse(responseCode = "200", description = "All reviews fetched")
    public List<ReviewDTO> getAllReviews() {
        return reviewRepository.findAllByOrderByCreatedAtDesc().stream().map(this::toDTO).toList();
    }

    @PostMapping("/add")
    @Operation(summary = "Submit a review", description = "Authenticated user submits or updates a platform rating")
    @ApiResponse(responseCode = "200", description = "Review submitted")
    public ReviewDTO addReview(@Valid @RequestBody ReviewDTO dto, Principal principal) {
        if (principal == null) {
            throw new BadRequestException("You must be logged in to submit a review.");
        }

        User user = userRepository.findByUsername(principal.getName());
        if (user == null) {
            throw new BadRequestException("User not found.");
        }

        // Upsert: update if already reviewed, else create new
        Review review = reviewRepository.findByUserId(user.getId()).orElse(new Review());
        review.setUserId(user.getId());
        review.setPatientName(dto.getPatientName() != null ? dto.getPatientName() : user.getUsername());
        review.setRating(dto.getRating());
        review.setComment(dto.getComment());

        return toDTO(reviewRepository.save(review));
    }

    private ReviewDTO toDTO(Review r) {
        ReviewDTO dto = new ReviewDTO();
        dto.setId(r.getId());
        dto.setPatientName(r.getPatientName());
        dto.setRating(r.getRating());
        dto.setComment(r.getComment());
        dto.setCreatedAt(r.getCreatedAt() != null ? r.getCreatedAt().format(FMT) : null);
        return dto;
    }
}
