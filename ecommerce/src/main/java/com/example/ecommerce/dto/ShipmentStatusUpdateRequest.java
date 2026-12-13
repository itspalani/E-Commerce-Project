package com.example.ecommerce.dto;

import com.example.ecommerce.model.ShipmentStatus;
import jakarta.validation.constraints.NotNull;

public class ShipmentStatusUpdateRequest {

    @NotNull(message = "Shipment status is required")
    private ShipmentStatus status;

    public ShipmentStatus getStatus() {
        return status;
    }

    public void setStatus(ShipmentStatus status) {
        this.status = status;
    }
}