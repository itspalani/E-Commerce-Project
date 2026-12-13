package com.example.ecommerce.dto;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public class ShipmentRequest {

    @NotBlank(message = "Courier name is required")
    private String courierName;

    @NotNull(message = "Estimated delivery date is required")
    @FutureOrPresent(message = "Delivery date cannot be in the past")
    private LocalDate estimatedDeliveryDate;

    public String getCourierName() {
        return courierName;
    }

    public void setCourierName(String courierName) {
        this.courierName = courierName;
    }

    public LocalDate getEstimatedDeliveryDate() {
        return estimatedDeliveryDate;
    }

    public void setEstimatedDeliveryDate(
            LocalDate estimatedDeliveryDate) {
        this.estimatedDeliveryDate = estimatedDeliveryDate;
    }
}