package com.example.ecommerce.dto;

import com.example.ecommerce.model.DiscountType;
import java.time.LocalDateTime;

public class CouponResponse {

    private Long couponId;
    private String couponCode;
    private String description;
    private DiscountType discountType;
    private double discountValue;
    private double minimumOrderAmount;
    private Double maximumDiscount;
    private LocalDateTime startDate;
    private LocalDateTime endDate;
    private Integer usageLimit;
    private int usedCount;
    private boolean active;
    private LocalDateTime createdAt;

    public CouponResponse(
            Long couponId,
            String couponCode,
            String description,
            DiscountType discountType,
            double discountValue,
            double minimumOrderAmount,
            Double maximumDiscount,
            LocalDateTime startDate,
            LocalDateTime endDate,
            Integer usageLimit,
            int usedCount,
            boolean active,
            LocalDateTime createdAt) {

        this.couponId = couponId;
        this.couponCode = couponCode;
        this.description = description;
        this.discountType = discountType;
        this.discountValue = discountValue;
        this.minimumOrderAmount = minimumOrderAmount;
        this.maximumDiscount = maximumDiscount;
        this.startDate = startDate;
        this.endDate = endDate;
        this.usageLimit = usageLimit;
        this.usedCount = usedCount;
        this.active = active;
        this.createdAt = createdAt;
    }

    public Long getCouponId() {
        return couponId;
    }

    public String getCouponCode() {
        return couponCode;
    }

    public String getDescription() {
        return description;
    }

    public DiscountType getDiscountType() {
        return discountType;
    }

    public double getDiscountValue() {
        return discountValue;
    }

    public double getMinimumOrderAmount() {
        return minimumOrderAmount;
    }

    public Double getMaximumDiscount() {
        return maximumDiscount;
    }

    public LocalDateTime getStartDate() {
        return startDate;
    }

    public LocalDateTime getEndDate() {
        return endDate;
    }

    public Integer getUsageLimit() {
        return usageLimit;
    }

    public int getUsedCount() {
        return usedCount;
    }

    public boolean isActive() {
        return active;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}