package com.example.ecommerce.service;

import com.example.ecommerce.dto.*;
import com.example.ecommerce.model.*;
import com.example.ecommerce.repository.*;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class CouponService {

    private final CouponRepository couponRepository;
    private final CartRepository cartRepository;
    private final UserRepository userRepository;

    public CouponService(
            CouponRepository couponRepository,
            CartRepository cartRepository,
            UserRepository userRepository) {

        this.couponRepository = couponRepository;
        this.cartRepository = cartRepository;
        this.userRepository = userRepository;
    }

    // Admin - Create Coupon
    public CouponResponse createCoupon(CouponRequest request) {

        String code = request.getCouponCode().trim().toUpperCase();

        if (couponRepository.existsByCouponCodeIgnoreCase(code)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Coupon code already exists");
        }

        validateCouponRequest(request);

        Coupon coupon = new Coupon();

        coupon.setCouponCode(code);
        coupon.setDescription(request.getDescription());
        coupon.setDiscountType(request.getDiscountType());
        coupon.setDiscountValue(request.getDiscountValue());
        coupon.setMinimumOrderAmount(request.getMinimumOrderAmount());
        coupon.setMaximumDiscount(request.getMaximumDiscount());
        coupon.setStartDate(request.getStartDate());
        coupon.setEndDate(request.getEndDate());
        coupon.setUsageLimit(request.getUsageLimit());
        coupon.setActive(
                request.getActive() == null || request.getActive());

        return convertToResponse(couponRepository.save(coupon));
    }

    // Admin - Get All Coupons
    @Transactional(readOnly = true)
    public List<CouponResponse> getAllCoupons() {

        return couponRepository.findAll()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Admin - Get Coupon By ID
    @Transactional(readOnly = true)
    public CouponResponse getCouponById(Long id) {

        Coupon coupon = findCoupon(id);

        return convertToResponse(coupon);
    }

    // Admin - Update Coupon
    public CouponResponse updateCoupon(
            Long id, CouponRequest request) {

        Coupon coupon = findCoupon(id);

        String code = request.getCouponCode().trim().toUpperCase();

        if (couponRepository
                .existsByCouponCodeIgnoreCaseAndCouponIdNot(code, id)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Coupon code already exists");
        }

        validateCouponRequest(request);

        coupon.setCouponCode(code);
        coupon.setDescription(request.getDescription());
        coupon.setDiscountType(request.getDiscountType());
        coupon.setDiscountValue(request.getDiscountValue());
        coupon.setMinimumOrderAmount(request.getMinimumOrderAmount());
        coupon.setMaximumDiscount(request.getMaximumDiscount());
        coupon.setStartDate(request.getStartDate());
        coupon.setEndDate(request.getEndDate());
        coupon.setUsageLimit(request.getUsageLimit());

        if (request.getActive() != null) {
            coupon.setActive(request.getActive());
        }

        return convertToResponse(couponRepository.save(coupon));
    }

    // Admin - Activate Or Deactivate Coupon
    public CouponResponse updateCouponActivation(
            Long id, CouponActivationRequest request) {

        Coupon coupon = findCoupon(id);

        coupon.setActive(request.getActive());

        return convertToResponse(couponRepository.save(coupon));
    }

    // Admin - Delete Coupon
    public void deleteCoupon(Long id) {

        Coupon coupon = findCoupon(id);

        couponRepository.delete(coupon);
    }

    // Customer - Validate Coupon Against Current Cart
    @Transactional(readOnly = true)
    public CouponValidationResponse validateCouponForCart(
            String email, ValidateCouponRequest request) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"));

        if (user.getRole() != Role.CUSTOMER) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only customers can use coupons");
        }

        Cart cart = cartRepository.findByUser_Email(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Cart is empty"));

        if (cart.getItems().isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Cart is empty");
        }

        double cartAmount = 0;

        for (CartItem item : cart.getItems()) {
            cartAmount += item.getProduct().getPrice()
                    * item.getQuantity();
        }

        Coupon coupon = getValidCoupon(
                request.getCouponCode(), cartAmount);

        double discount = calculateDiscount(coupon, cartAmount);

        return new CouponValidationResponse(
                coupon.getCouponCode(),
                cartAmount,
                discount,
                cartAmount - discount,
                "Coupon applied successfully"
        );
    }

    // Find And Validate Coupon For An Order
    @Transactional(readOnly = true)
    public Coupon getValidCoupon(String couponCode, double orderAmount) {

        String code = couponCode.trim().toUpperCase();

        Coupon coupon = couponRepository
                .findByCouponCodeIgnoreCase(code)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Invalid coupon code"));

        LocalDateTime now = LocalDateTime.now();

        if (!coupon.isActive()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Coupon is inactive");
        }

        if (now.isBefore(coupon.getStartDate())
                || now.isAfter(coupon.getEndDate())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Coupon is not valid at this time");
        }

        if (coupon.getUsageLimit() != null
                && coupon.getUsedCount() >= coupon.getUsageLimit()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Coupon usage limit reached");
        }

        if (orderAmount < coupon.getMinimumOrderAmount()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Minimum order amount is "
                            + coupon.getMinimumOrderAmount());
        }

        return coupon;
    }

    // Calculate Discount Amount
    public double calculateDiscount(
            Coupon coupon, double orderAmount) {

        double discount;

        if (coupon.getDiscountType() == DiscountType.PERCENTAGE) {

            discount = orderAmount
                    * coupon.getDiscountValue() / 100.0;

            if (coupon.getMaximumDiscount() != null) {
                discount = Math.min(
                        discount, coupon.getMaximumDiscount());
            }

        } else {

            discount = coupon.getDiscountValue();
        }

        discount = Math.min(discount, orderAmount);

        return Math.round(discount * 100.0) / 100.0;
    }

    // Validate Admin Coupon Data
    private void validateCouponRequest(CouponRequest request) {

        if (request.getStartDate().isAfter(request.getEndDate())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Start date must be before end date");
        }

        if (request.getDiscountType() == DiscountType.PERCENTAGE
                && request.getDiscountValue() > 100) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Percentage discount cannot exceed 100");
        }

        if (request.getDiscountType() == DiscountType.FIXED
                && request.getMaximumDiscount() != null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Maximum discount is only for percentage coupons");
        }
    }

    // Find Coupon
    private Coupon findCoupon(Long id) {

        return couponRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Coupon not found"));
    }

    // Convert Entity To Response DTO
    private CouponResponse convertToResponse(Coupon coupon) {

        return new CouponResponse(
                coupon.getCouponId(),
                coupon.getCouponCode(),
                coupon.getDescription(),
                coupon.getDiscountType(),
                coupon.getDiscountValue(),
                coupon.getMinimumOrderAmount(),
                coupon.getMaximumDiscount(),
                coupon.getStartDate(),
                coupon.getEndDate(),
                coupon.getUsageLimit(),
                coupon.getUsedCount(),
                coupon.isActive(),
                coupon.getCreatedAt()
        );
    }
}