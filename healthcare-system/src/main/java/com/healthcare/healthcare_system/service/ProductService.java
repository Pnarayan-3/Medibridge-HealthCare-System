package com.healthcare.healthcare_system.service;

import java.util.List;

import com.healthcare.healthcare_system.entity.Product;

public interface ProductService {
    List<Product> getAllProducts();
    Product getProductById(Integer id);
    Product addProduct(Product product);
    Product updateProduct(Product product);
    Product deleteProduct(Integer id);
}
