package com.example.ecommerce.dto;

import com.example.ecommerce.model.ReturnStatus;
import jakarta.validation.constraints.NotNull;

public class ReturnStatusUpdateRequest {

    @NotNull(message = "Return status is required")
    private ReturnStatus status;

    public ReturnStatus getStatus() {
        return status;
    }

    public void setStatus(ReturnStatus status) {
        this.status = status;
    }
}