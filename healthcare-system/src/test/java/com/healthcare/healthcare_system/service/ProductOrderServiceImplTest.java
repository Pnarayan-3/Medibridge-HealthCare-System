package com.healthcare.healthcare_system.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.*;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.healthcare.healthcare_system.entity.ProductOrder;
import com.healthcare.healthcare_system.exception.BadRequestException;
import com.healthcare.healthcare_system.exception.ResourceNotFoundException;
import com.healthcare.healthcare_system.repository.ProductOrderRepository;

@ExtendWith(MockitoExtension.class)
class ProductOrderServiceImplTest {

    @Mock
    private ProductOrderRepository productOrderRepository;

    @InjectMocks
    private ProductOrderServiceImpl service;

    @Test
    void getAllOrders_ReturnsList() {
        when(productOrderRepository.findAll()).thenReturn(List.of(new ProductOrder()));

        assertEquals(1, service.getAllOrders().size());
    }

    @Test
    void getOrderById_Found() {
        ProductOrder order = new ProductOrder();
        order.setId(1);
        when(productOrderRepository.findById(1)).thenReturn(Optional.of(order));

        ProductOrder result = service.getOrderById(1);

        assertEquals(1, result.getId());
    }

    @Test
    void getOrderById_NotFound_Throws() {
        when(productOrderRepository.findById(99)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> service.getOrderById(99));
    }

    @Test
    void placeOrder_Saves() {
        ProductOrder order = new ProductOrder();
        when(productOrderRepository.save(order)).thenReturn(order);

        ProductOrder result = service.placeOrder(order);

        assertNotNull(result);
    }

    @Test
    void updateOrderStatus_Shipped_SetsShippedAt() {
        ProductOrder order = new ProductOrder();
        order.setId(1);
        when(productOrderRepository.findById(1)).thenReturn(Optional.of(order));
        when(productOrderRepository.save(order)).thenReturn(order);

        ProductOrder result = service.updateOrderStatus(1, "SHIPPED");

        assertEquals(ProductOrder.OrderStatus.SHIPPED, result.getOrderStatus());
        assertNotNull(result.getShippedAt());
    }

    @Test
    void updateOrderStatus_Delivered_SetsDeliveredAt() {
        ProductOrder order = new ProductOrder();
        order.setId(1);
        when(productOrderRepository.findById(1)).thenReturn(Optional.of(order));
        when(productOrderRepository.save(order)).thenReturn(order);

        ProductOrder result = service.updateOrderStatus(1, "DELIVERED");

        assertEquals(ProductOrder.OrderStatus.DELIVERED, result.getOrderStatus());
        assertNotNull(result.getDeliveredAt());
    }

    @Test
    void updateOrderStatus_InvalidStatus_ThrowsBadRequest() {
        ProductOrder order = new ProductOrder();
        order.setId(1);
        when(productOrderRepository.findById(1)).thenReturn(Optional.of(order));

        assertThrows(BadRequestException.class,
                () -> service.updateOrderStatus(1, "INVALID"));
    }
}
