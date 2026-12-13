package com.example.ecommerce.dto;

import com.example.ecommerce.model.RefundStatus;
import java.time.LocalDateTime;

public class RefundResponse {

    private Long refundId;
    private Long returnId;
    private Long orderId;
    private String orderNumber;
    private Long paymentId;
    private double amount;
    private RefundStatus status;
    private String refundReference;
    private LocalDateTime createdAt;

    public RefundResponse(
            Long refundId,
            Long returnId,
            Long orderId,
            String orderNumber,
            Long paymentId,
            double amount,
            RefundStatus status,
            String refundReference,
            LocalDateTime createdAt) {

        this.refundId = refundId;
        this.returnId = returnId;
        this.orderId = orderId;
        this.orderNumber = orderNumber;
        this.paymentId = paymentId;
        this.amount = amount;
        this.status = status;
        this.refundReference = refundReference;
        this.createdAt = createdAt;
    }

    public Long getRefundId() {
        return refundId;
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

    public Long getPaymentId() {
        return paymentId;
    }

    public double getAmount() {
        return amount;
    }

    public RefundStatus getStatus() {
        return status;
    }

    public String getRefundReference() {
        return refundReference;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}