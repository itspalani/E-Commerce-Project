package com.example.ecommerce.dto;

import com.example.ecommerce.model.ReturnStatus;
import com.example.ecommerce.model.RefundStatus;

import java.time.LocalDateTime;

public class ReturnResponse {

    private Long returnId;
    private Long orderId;
    private String orderNumber;
    private Long userId;
    private String customerName;
    private String reason;
    private String description;
    private ReturnStatus status;
    private Long refundId;
    private Double refundAmount;
    private RefundStatus refundStatus;
    private LocalDateTime createdAt;
    private LocalDateTime reviewedAt;

    public ReturnResponse(
            Long returnId,
            Long orderId,
            String orderNumber,
            Long userId,
            String customerName,
            String reason,
            String description,
            ReturnStatus status,
            Long refundId,
            Double refundAmount,
            RefundStatus refundStatus,
            LocalDateTime createdAt,
            LocalDateTime reviewedAt) {

        this.returnId = returnId;
        this.orderId = orderId;
        this.orderNumber = orderNumber;
        this.userId = userId;
        this.customerName = customerName;
        this.reason = reason;
        this.description = description;
        this.status = status;
        this.refundId = refundId;
        this.refundAmount = refundAmount;
        this.refundStatus = refundStatus;
        this.createdAt = createdAt;
        this.reviewedAt = reviewedAt;
    }

    public Long getReturnId() {
        return returnId;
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

    public String getReason() {
        return reason;
    }

    public String getDescription() {
        return description;
    }

    public ReturnStatus getStatus() {
        return status;
    }

    public Long getRefundId() {
        return refundId;
    }

    public Double getRefundAmount() {
        return refundAmount;
    }

    public RefundStatus getRefundStatus() {
        return refundStatus;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getReviewedAt() {
        return reviewedAt;
    }
}