package com.healthcare.healthcare_system.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.healthcare.healthcare_system.entity.Product;

public interface ProductRepository extends JpaRepository<Product, Integer> {
}
