package com.example.ecommerce.controller;

import com.example.ecommerce.dto.CouponValidationResponse;
import com.example.ecommerce.dto.ValidateCouponRequest;
import com.example.ecommerce.service.CouponService;

import jakarta.validation.Valid;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/coupons")
@CrossOrigin(origins = "http://localhost:5173")
public class CouponController {

    private final CouponService couponService;

    public CouponController(CouponService couponService) {
        this.couponService = couponService;
    }

    // Customer - Validate Coupon
    @PostMapping("/validate")
    public CouponValidationResponse validateCoupon(
            Authentication authentication,
            @Valid @RequestBody ValidateCouponRequest request) {

        return couponService.validateCouponForCart(
                authentication.getName(), request);
    }
}