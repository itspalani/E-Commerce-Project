package com.example.ecommerce.dto;

public class CouponValidationResponse {

    private String couponCode;
    private double cartAmount;
    private double discountAmount;
    private double finalAmount;
    private String message;

    public CouponValidationResponse(
            String couponCode,
            double cartAmount,
            double discountAmount,
            double finalAmount,
            String message) {

        this.couponCode = couponCode;
        this.cartAmount = cartAmount;
        this.discountAmount = discountAmount;
        this.finalAmount = finalAmount;
        this.message = message;
    }

    public String getCouponCode() {
        return couponCode;
    }

    public double getCartAmount() {
        return cartAmount;
    }

    public double getDiscountAmount() {
        return discountAmount;
    }

    public double getFinalAmount() {
        return finalAmount;
    }

    public String getMessage() {
        return message;
    }
}