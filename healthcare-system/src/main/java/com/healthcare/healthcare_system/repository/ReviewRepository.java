package com.healthcare.healthcare_system.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import com.healthcare.healthcare_system.entity.Review;

public interface ReviewRepository extends JpaRepository<Review, Integer> {
    List<Review> findAllByOrderByCreatedAtDesc();
    Optional<Review> findByUserId(Integer userId);
}
