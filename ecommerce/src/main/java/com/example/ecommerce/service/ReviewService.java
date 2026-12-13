package com.example.ecommerce.service;

import com.example.ecommerce.dto.ReviewRequest;
import com.example.ecommerce.dto.ReviewResponse;
import com.example.ecommerce.dto.ReviewSummaryResponse;

import com.example.ecommerce.model.*;
import com.example.ecommerce.repository.*;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;

    public ReviewService(
            ReviewRepository reviewRepository,
            ProductRepository productRepository,
            UserRepository userRepository,
            OrderRepository orderRepository) {

        this.reviewRepository = reviewRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.orderRepository = orderRepository;
    }

    // Add Review
    @Transactional
    public ReviewResponse addReview(
            String email, ReviewRequest request) {

        User user = getCustomer(email);

        Product product = productRepository.findById(
                request.getProductId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Product not found"));

        // Check whether customer has a delivered order
        // containing this product.
        boolean productDelivered = orderRepository
                .findByUser_EmailOrderByCreatedAtDesc(email)
                .stream()
                .anyMatch(order ->
                        order.getStatus() == OrderStatus.DELIVERED
                        && order.getItems().stream().anyMatch(item ->
                                item.getProductId().equals(
                                        product.getProductId())
                        )
                );

        if (!productDelivered) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "You can review only products from delivered orders");
        }

        if (reviewRepository.existsByUser_EmailAndProduct_ProductId(
                email, product.getProductId())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "You have already reviewed this product");
        }

        Review review = new Review();

        review.setUser(user);
        review.setProduct(product);
        review.setRating(request.getRating());
        review.setComment(request.getComment());

        return convertToResponse(reviewRepository.save(review));
    }

    // Get All Reviews For One Product
    @Transactional(readOnly = true)
    public ReviewSummaryResponse getProductReviews(Long productId) {

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Product not found"));

        List<ReviewResponse> reviews = reviewRepository
                .findByProduct_ProductIdOrderByCreatedAtDesc(productId)
                .stream()
                .map(this::convertToResponse)
                .toList();

        double averageRating = reviews.stream()
                .mapToInt(ReviewResponse::getRating)
                .average()
                .orElse(0.0);

        averageRating = Math.round(averageRating * 100.0) / 100.0;

        return new ReviewSummaryResponse(
                product.getProductId(),
                product.getProductName(),
                averageRating,
                reviews.size(),
                reviews
        );
    }

    // Get My Reviews
    @Transactional(readOnly = true)
    public List<ReviewResponse> getMyReviews(String email) {

        getCustomer(email);

        return reviewRepository
                .findByUser_EmailOrderByCreatedAtDesc(email)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Delete My Review
    @Transactional
    public void deleteMyReview(String email, Long reviewId) {

        getCustomer(email);

        Review review = reviewRepository
                .findByReviewIdAndUser_Email(reviewId, email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Review not found"));

        reviewRepository.delete(review);
    }

    // Admin - Get All Reviews
    @Transactional(readOnly = true)
    public List<ReviewResponse> getAllReviews() {

        return reviewRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Admin - Delete Any Review
    @Transactional
    public void deleteReview(Long reviewId) {

        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Review not found"));

        reviewRepository.delete(review);
    }

    // Check Customer Role
    private User getCustomer(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"));

        if (user.getRole() != Role.CUSTOMER) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only customers can manage reviews");
        }

        return user;
    }

    // Convert Entity To Response
    private ReviewResponse convertToResponse(Review review) {

        return new ReviewResponse(
                review.getReviewId(),
                review.getProduct().getProductId(),
                review.getProduct().getProductName(),
                review.getUser().getUserId(),
                review.getUser().getFullName(),
                review.getRating(),
                review.getComment(),
                review.getCreatedAt()
        );
    }
}