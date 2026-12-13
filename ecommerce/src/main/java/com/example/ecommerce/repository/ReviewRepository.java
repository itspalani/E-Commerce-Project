package com.example.ecommerce.repository;

import com.example.ecommerce.model.Review;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    boolean existsByUser_EmailAndProduct_ProductId(
            String email, Long productId);

    List<Review> findByProduct_ProductIdOrderByCreatedAtDesc(
            Long productId);

    List<Review> findByUser_EmailOrderByCreatedAtDesc(
            String email);

    Optional<Review> findByReviewIdAndUser_Email(
            Long reviewId, String email);

    List<Review> findAllByOrderByCreatedAtDesc();
}