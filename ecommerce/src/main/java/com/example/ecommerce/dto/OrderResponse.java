package com.example.ecommerce.dto;

import com.example.ecommerce.model.OrderStatus;
import java.time.LocalDateTime;
import java.util.List;

public class OrderResponse {

    private Long orderId;
    private String orderNumber;
    private Long userId;
    private String customerName;
    private String deliveryAddress;
    private String deliveryPhone;
    private List<OrderItemResponse> items;
    private Integer totalItems;
    private double totalAmount;
    private String couponCode;
    private double discountAmount;
    private OrderStatus status;
    private LocalDateTime createdAt;

    public OrderResponse(
            Long orderId,
            String orderNumber,
            Long userId,
            String customerName,
            String deliveryAddress,
            String deliveryPhone,
            List<OrderItemResponse> items,
            Integer totalItems,
            double totalAmount,
            String couponCode,
            double discountAmount,
            OrderStatus status,
            LocalDateTime createdAt) {

        this.orderId = orderId;
        this.orderNumber = orderNumber;
        this.userId = userId;
        this.customerName = customerName;
        this.deliveryAddress = deliveryAddress;
        this.deliveryPhone = deliveryPhone;
        this.items = items;
        this.totalItems = totalItems;
        this.totalAmount = totalAmount;
        this.couponCode = couponCode;
        this.discountAmount = discountAmount;
        this.status = status;
        this.createdAt = createdAt;
    }

    public Long getOrderId() {
        return orderId;
    }

    public String getOrderNumber() {
        return orderNumber;
    }

    public Long getUserId() {
        return userId;
    }

    public String getCustomerName() {
        return customerName;
    }

    public String getDeliveryAddress() {
        return deliveryAddress;
    }

    public String getDeliveryPhone() {
        return deliveryPhone;
    }

    public List<OrderItemResponse> getItems() {
        return items;
    }

    public Integer getTotalItems() {
        return totalItems;
    }

    public double getTotalAmount() {
        return totalAmount;
    }

    public String getCouponCode() {
        return couponCode;
    }

    public double getDiscountAmount() {
        return discountAmount;
    }

    public OrderStatus getStatus() {
        return status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}