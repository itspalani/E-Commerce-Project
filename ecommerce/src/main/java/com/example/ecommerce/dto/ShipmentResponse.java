package com.example.ecommerce.dto;

import com.example.ecommerce.model.ShipmentStatus;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class ShipmentResponse {

    private Long shipmentId;
    private Long orderId;
    private String orderNumber;
    private Long userId;
    private String customerName;
    private String trackingNumber;
    private String courierName;
    private String deliveryAddress;
    private String deliveryPhone;
    private ShipmentStatus status;
    private LocalDate estimatedDeliveryDate;
    private LocalDateTime shippedAt;
    private LocalDateTime deliveredAt;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public ShipmentResponse(
            Long shipmentId,
            Long orderId,
            String orderNumber,
            Long userId,
            String customerName,
            String trackingNumber,
            String courierName,
            String deliveryAddress,
            String deliveryPhone,
            ShipmentStatus status,
            LocalDate estimatedDeliveryDate,
            LocalDateTime shippedAt,
            LocalDateTime deliveredAt,
            LocalDateTime createdAt,
            LocalDateTime updatedAt) {

        this.shipmentId = shipmentId;
        this.orderId = orderId;
        this.orderNumber = orderNumber;
        this.userId = userId;
        this.customerName = customerName;
        this.trackingNumber = trackingNumber;
        this.courierName = courierName;
        this.deliveryAddress = deliveryAddress;
        this.deliveryPhone = deliveryPhone;
        this.status = status;
        this.estimatedDeliveryDate = estimatedDeliveryDate;
        this.shippedAt = shippedAt;
        this.deliveredAt = deliveredAt;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public Long getShipmentId() {
        return shipmentId;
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

    public String getTrackingNumber() {
        return trackingNumber;
    }

    public String getCourierName() {
        return courierName;
    }

    public String getDeliveryAddress() {
        return deliveryAddress;
    }

    public String getDeliveryPhone() {
        return deliveryPhone;
    }

    public ShipmentStatus getStatus() {
        return status;
    }

    public LocalDate getEstimatedDeliveryDate() {
        return estimatedDeliveryDate;
    }

    public LocalDateTime getShippedAt() {
        return shippedAt;
    }

    public LocalDateTime getDeliveredAt() {
        return deliveredAt;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}