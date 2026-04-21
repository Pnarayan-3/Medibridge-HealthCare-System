package com.healthcare.healthcare_system.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.healthcare.healthcare_system.entity.ProductOrder;
import com.healthcare.healthcare_system.exception.BadRequestException;
import com.healthcare.healthcare_system.exception.ResourceNotFoundException;
import com.healthcare.healthcare_system.repository.ProductOrderRepository;

@Service
public class ProductOrderServiceImpl implements ProductOrderService {

    @Autowired
    private ProductOrderRepository productOrderRepository;

    @Override
    public List<ProductOrder> getAllOrders() {
        return productOrderRepository.findAll();
    }

    @Override
    public List<ProductOrder> getOrdersByPatientId(Integer patientId) {
        return productOrderRepository.findByPatientPatientId(patientId);
    }

    @Override
    public ProductOrder getOrderById(Integer id) {
        return productOrderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + id));
    }

    @Override
    public ProductOrder placeOrder(ProductOrder order) {
        return productOrderRepository.save(order);
    }

    @Override
    public ProductOrder updateOrderStatus(Integer orderId, String status) {
        ProductOrder order = productOrderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));
        try {
            ProductOrder.OrderStatus newStatus = ProductOrder.OrderStatus.valueOf(status);
            order.setOrderStatus(newStatus);
            if (newStatus == ProductOrder.OrderStatus.SHIPPED) {
                order.setShippedAt(java.time.LocalDateTime.now());
            } else if (newStatus == ProductOrder.OrderStatus.DELIVERED) {
                order.setDeliveredAt(java.time.LocalDateTime.now());
            }
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Invalid order status: " + status);
        }
        order.setUpdatedAt(java.time.LocalDateTime.now());
        return productOrderRepository.save(order);
    }
}
