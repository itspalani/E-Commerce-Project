package com.example.ecommerce.dto;

import java.util.List;

public class ReviewSummaryResponse {

    private Long productId;
    private String productName;
    private double averageRating;
    private Integer totalReviews;
    private List<ReviewResponse> reviews;

    public ReviewSummaryResponse(
            Long productId,
            String productName,
            double averageRating,
            Integer totalReviews,
            List<ReviewResponse> reviews) {

        this.productId = productId;
        this.productName = productName;
        this.averageRating = averageRating;
        this.totalReviews = totalReviews;
        this.reviews = reviews;
    }

    public Long getProductId() {
        return productId;
    }

    public String getProductName() {
        return productName;
    }

    public double getAverageRating() {
        return averageRating;
    }

    public Integer getTotalReviews() {
        return totalReviews;
    }

    public List<ReviewResponse> getReviews() {
        return reviews;
    }
}