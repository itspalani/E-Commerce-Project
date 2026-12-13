package com.example.ecommerce.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public class ReturnRequestCreateRequest {

    @NotNull(message = "Order ID is required")
    @Positive(message = "Order ID must be valid")
    private Long orderId;

    @NotBlank(message = "Return reason is required")
    private String reason;

    @Size(max = 1000, message = "Description cannot exceed 1000 characters")
    private String description;

    public Long getOrderId() {
        return orderId;
    }

    public void setOrderId(Long orderId) {
        this.orderId = orderId;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }
}