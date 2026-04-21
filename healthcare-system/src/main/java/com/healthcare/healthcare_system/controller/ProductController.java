package com.healthcare.healthcare_system.controller;

import java.util.Base64;
import java.util.List;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.healthcare.healthcare_system.dto.ProductDTO;
import com.healthcare.healthcare_system.entity.Product;
import com.healthcare.healthcare_system.service.ProductService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/products")
@Tag(name = "Product Controller", description = "APIs for managing healthcare products")
public class ProductController {

    @Autowired
    private ProductService productService;

    private ProductDTO mapToDTO(Product p) {
        ProductDTO dto = new ProductDTO();
        dto.setId(p.getId());
        dto.setProductName(p.getProductName());
        dto.setDescription(p.getDescription());
        dto.setCategory(p.getCategory());
        dto.setPrice(p.getPrice());
        dto.setStockQuantity(p.getStockQuantity());
        dto.setActive(p.isActive());
        dto.setImageType(p.getImageType());
        if (p.getImageData() != null) {
            dto.setImageBase64(Base64.getEncoder().encodeToString(p.getImageData()));
        }
        return dto;
    }

    private Product mapToEntity(ProductDTO dto) {
        Product p = new Product();
        p.setProductName(dto.getProductName());
        p.setDescription(dto.getDescription());
        p.setCategory(dto.getCategory());
        p.setPrice(dto.getPrice());
        p.setStockQuantity(dto.getStockQuantity());
        p.setActive(dto.isActive());
        p.setImageType(dto.getImageType());
        if (dto.getImageBase64() != null && !dto.getImageBase64().isEmpty()) {
            p.setImageData(Base64.getDecoder().decode(dto.getImageBase64()));
        }
        return p;
    }

    @GetMapping("/all")
    @Operation(summary = "Get all products")
    @ApiResponse(responseCode = "200", description = "All products fetched")
    public List<ProductDTO> getAllProducts() {
        return productService.getAllProducts().stream().map(this::mapToDTO).toList();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get product by ID")
    public ProductDTO getProductById(@PathVariable Integer id) {
        return mapToDTO(productService.getProductById(id));
    }

    @GetMapping("/{id}/image")
    @Operation(summary = "Get product image")
    public ResponseEntity<byte[]> getProductImage(@PathVariable Integer id) {
        Product product = productService.getProductById(id);
        if (product.getImageData() == null) {
            return ResponseEntity.notFound().build();
        }
        String contentType = product.getImageType() != null ? product.getImageType() : "image/png";
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType))
                .body(product.getImageData());
    }

    @PostMapping("/add")
    @Operation(summary = "Add a new product (Admin)")
    @ApiResponse(responseCode = "200", description = "Product added successfully")
    public ProductDTO addProduct(@Valid @RequestBody ProductDTO dto) {
        Product saved = productService.addProduct(mapToEntity(dto));
        return mapToDTO(saved);
    }

    @PutMapping("/update")
    @Operation(summary = "Update product (Admin)")
    @ApiResponse(responseCode = "200", description = "Product updated successfully")
    public ProductDTO updateProduct(@Valid @RequestBody ProductDTO dto) {
        Product product = mapToEntity(dto);
        product.setId(dto.getId());
        Product updated = productService.updateProduct(product);
        return mapToDTO(updated);
    }

    @DeleteMapping("/delete/{id}")
    @Operation(summary = "Delete product (Admin)")
    @ApiResponse(responseCode = "200", description = "Product deleted successfully")
    public ProductDTO deleteProduct(@PathVariable Integer id) {
        return mapToDTO(productService.deleteProduct(id));
    }
}
