package com.example.ecommerce.controller;

import com.example.ecommerce.dto.ReviewRequest;
import com.example.ecommerce.dto.ReviewResponse;
import com.example.ecommerce.dto.ReviewSummaryResponse;
import com.example.ecommerce.service.ReviewService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reviews")
@CrossOrigin(origins = "http://localhost:5173")
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    // Add Review
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ReviewResponse addReview(
            Authentication authentication,
            @Valid @RequestBody ReviewRequest request) {

        return reviewService.addReview(
                authentication.getName(), request);
    }

    // Get Product Reviews And Average Rating
    @GetMapping("/products/{productId}")
    public ReviewSummaryResponse getProductReviews(
            @PathVariable Long productId) {

        return reviewService.getProductReviews(productId);
    }

    // Get My Reviews
    @GetMapping("/my")
    public List<ReviewResponse> getMyReviews(
            Authentication authentication) {

        return reviewService.getMyReviews(
                authentication.getName());
    }

    // Delete My Review
    @DeleteMapping("/{reviewId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteMyReview(
            Authentication authentication,
            @PathVariable Long reviewId) {

        reviewService.deleteMyReview(
                authentication.getName(), reviewId);
    }
}