package com.healthcare.healthcare_system.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.*;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.healthcare.healthcare_system.entity.Product;
import com.healthcare.healthcare_system.exception.BadRequestException;
import com.healthcare.healthcare_system.exception.ResourceNotFoundException;
import com.healthcare.healthcare_system.repository.ProductRepository;

@ExtendWith(MockitoExtension.class)
class ProductServiceImplTest {

    @Mock
    private ProductRepository productRepository;

    @InjectMocks
    private ProductServiceImpl service;

    @Test
    void getAllProducts_ReturnsList() {
        when(productRepository.findAll()).thenReturn(List.of(new Product()));

        assertEquals(1, service.getAllProducts().size());
    }

    @Test
    void getProductById_Found() {
        Product product = new Product();
        product.setId(1);
        when(productRepository.findById(1)).thenReturn(Optional.of(product));

        Product result = service.getProductById(1);

        assertEquals(1, result.getId());
    }

    @Test
    void getProductById_NotFound_Throws() {
        when(productRepository.findById(99)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> service.getProductById(99));
    }

    @Test
    void addProduct_Saves() {
        Product product = new Product();
        when(productRepository.save(product)).thenReturn(product);

        Product result = service.addProduct(product);

        assertNotNull(result);
    }

    @Test
    void updateProduct_NullId_ThrowsBadRequest() {
        Product product = new Product();

        assertThrows(BadRequestException.class,
                () -> service.updateProduct(product));
    }

    @Test
    void updateProduct_NotFound_Throws() {
        Product product = new Product();
        product.setId(99);
        when(productRepository.findById(99)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> service.updateProduct(product));
    }

    @Test
    void deleteProduct_Valid_Deletes() {
        Product product = new Product();
        product.setId(1);
        when(productRepository.findById(1)).thenReturn(Optional.of(product));

        Product result = service.deleteProduct(1);

        assertNotNull(result);
        verify(productRepository).delete(product);
    }
}
