package com.example.ecommerce.controller;

import com.example.ecommerce.dto.CouponActivationRequest;
import com.example.ecommerce.dto.CouponRequest;
import com.example.ecommerce.dto.CouponResponse;
import com.example.ecommerce.service.CouponService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/coupons")
@CrossOrigin(origins = "http://localhost:5173")
public class AdminCouponController {

    private final CouponService couponService;

    public AdminCouponController(CouponService couponService) {
        this.couponService = couponService;
    }

    // Create Coupon
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CouponResponse createCoupon(
            @Valid @RequestBody CouponRequest request) {

        return couponService.createCoupon(request);
    }

    // Get All Coupons
    @GetMapping
    public List<CouponResponse> getAllCoupons() {
        return couponService.getAllCoupons();
    }

    // Get Coupon By ID
    @GetMapping("/{id}")
    public CouponResponse getCouponById(@PathVariable Long id) {
        return couponService.getCouponById(id);
    }

    // Update Coupon
    @PutMapping("/{id}")
    public CouponResponse updateCoupon(
            @PathVariable Long id,
            @Valid @RequestBody CouponRequest request) {

        return couponService.updateCoupon(id, request);
    }

    // Activate Or Deactivate Coupon
    @PatchMapping("/{id}/activation")
    public CouponResponse updateCouponActivation(
            @PathVariable Long id,
            @Valid @RequestBody CouponActivationRequest request) {

        return couponService.updateCouponActivation(id, request);
    }

    // Delete Coupon
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteCoupon(@PathVariable Long id) {
        couponService.deleteCoupon(id);
    }
}