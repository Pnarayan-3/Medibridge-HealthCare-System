package com.healthcare.healthcare_system.service;

import java.util.List;

import com.healthcare.healthcare_system.entity.ProductOrder;

public interface ProductOrderService {
    List<ProductOrder> getAllOrders();
    List<ProductOrder> getOrdersByPatientId(Integer patientId);
    ProductOrder getOrderById(Integer id);
    ProductOrder placeOrder(ProductOrder order);
    ProductOrder updateOrderStatus(Integer orderId, String status);
}
