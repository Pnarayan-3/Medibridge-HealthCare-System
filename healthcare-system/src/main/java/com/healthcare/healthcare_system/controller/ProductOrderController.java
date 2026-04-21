package com.healthcare.healthcare_system.controller;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.healthcare.healthcare_system.dto.ProductOrderDTO;
import com.healthcare.healthcare_system.entity.Patient;
import com.healthcare.healthcare_system.entity.Payment;
import com.healthcare.healthcare_system.entity.Product;
import com.healthcare.healthcare_system.entity.ProductOrder;
import com.healthcare.healthcare_system.exception.BadRequestException;
import com.healthcare.healthcare_system.repository.PatientRepository;
import com.healthcare.healthcare_system.service.ProductOrderService;
import com.healthcare.healthcare_system.service.ProductService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/product-orders")
@Tag(name = "Product Order Controller", description = "APIs for managing product orders")
public class ProductOrderController {

    @Autowired
    private ProductOrderService productOrderService;

    @Autowired
    private ProductService productService;

    @Autowired
    private PatientRepository patientRepository;

    private ProductOrderDTO mapToDTO(ProductOrder o) {
        ProductOrderDTO dto = new ProductOrderDTO();
        dto.setId(o.getId());
        dto.setQuantity(o.getQuantity());
        dto.setTotalAmount(o.getTotalAmount());
        dto.setShippingAddress(o.getShippingAddress());
        dto.setContactPhone(o.getContactPhone());
        dto.setOrderStatus(o.getOrderStatus() != null ? o.getOrderStatus().name() : null);
        dto.setOrderedAt(o.getOrderedAt());
        dto.setUpdatedAt(o.getUpdatedAt());
        dto.setShippedAt(o.getShippedAt());
        dto.setDeliveredAt(o.getDeliveredAt());

        if (o.getPatient() != null) {
            dto.setPatientId(o.getPatient().getPatientId());
        }
        if (o.getProduct() != null) {
            dto.setProductId(o.getProduct().getId());
            dto.setProductName(o.getProduct().getProductName());
        }
        if (o.getPayment() != null) {
            dto.setPaymentAmount(o.getPayment().getAmount());
            dto.setPaymentMode(o.getPayment().getPaymentMode());
            dto.setPaymentStatus(o.getPayment().getPaymentStatus() != null ? o.getPayment().getPaymentStatus().name() : null);
            dto.setTransactionRef(o.getPayment().getTransactionRef());
            dto.setPaidAt(o.getPayment().getPaidAt());
        }
        return dto;
    }

    @GetMapping("/all")
    @Operation(summary = "Get all product orders (Admin)")
    @ApiResponse(responseCode = "200", description = "All orders fetched")
    public List<ProductOrderDTO> getAllOrders() {
        return productOrderService.getAllOrders().stream().map(this::mapToDTO).toList();
    }

    @GetMapping("/patient/{patientId}")
    @Operation(summary = "Get orders by patient ID")
    @ApiResponse(responseCode = "200", description = "Patient orders fetched")
    public List<ProductOrderDTO> getOrdersByPatientId(@PathVariable Integer patientId) {
        return productOrderService.getOrdersByPatientId(patientId).stream().map(this::mapToDTO).toList();
    }

    @PostMapping("/place")
    @Operation(summary = "Place a product order")
    @ApiResponse(responseCode = "200", description = "Order placed successfully")
    public ProductOrderDTO placeOrder(@Valid @RequestBody ProductOrderDTO dto) {
        Patient patient = patientRepository.findById(dto.getPatientId())
                .orElseThrow(() -> new BadRequestException("Patient not found with id: " + dto.getPatientId()));
        Product product = productService.getProductById(dto.getProductId());

        if (!product.isActive()) {
            throw new BadRequestException("Product is not available.");
        }
        if (product.getStockQuantity() < dto.getQuantity()) {
            throw new BadRequestException("Insufficient stock. Available: " + product.getStockQuantity());
        }

        double totalAmount = product.getPrice() * dto.getQuantity();

        Payment payment = new Payment(
                totalAmount,
                dto.getPaymentMode(),
                "MB-PRD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(),
                LocalDateTime.now(),
                Payment.PaymentStatus.SUCCESS
        );

        ProductOrder order = new ProductOrder();
        order.setPatient(patient);
        order.setProduct(product);
        order.setQuantity(dto.getQuantity());
        order.setTotalAmount(totalAmount);
        order.setShippingAddress(dto.getShippingAddress());
        order.setContactPhone(dto.getContactPhone());
        order.setOrderStatus(ProductOrder.OrderStatus.PROCESSING);
        order.setPayment(payment);
        order.setOrderedAt(LocalDateTime.now());
        order.setUpdatedAt(LocalDateTime.now());

        // Decrease stock
        product.setStockQuantity(product.getStockQuantity() - dto.getQuantity());
        productService.updateProduct(product);

        ProductOrder saved = productOrderService.placeOrder(order);
        return mapToDTO(saved);
    }

    @PutMapping("/update-status")
    @Operation(summary = "Update order status (Admin)")
    @ApiResponse(responseCode = "200", description = "Order status updated")
    public ProductOrderDTO updateOrderStatus(@RequestParam Integer orderId, @RequestParam String status) {
        ProductOrder updated = productOrderService.updateOrderStatus(orderId, status);
        return mapToDTO(updated);
    }
}
