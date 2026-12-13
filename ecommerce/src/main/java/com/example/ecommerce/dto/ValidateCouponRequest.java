package com.example.ecommerce.dto;

import jakarta.validation.constraints.NotBlank;

public class ValidateCouponRequest {

    @NotBlank(message = "Coupon code is required")
    private String couponCode;

    public String getCouponCode() {
        return couponCode;
    }

    public void setCouponCode(String couponCode) {
        this.couponCode = couponCode;
    }
}