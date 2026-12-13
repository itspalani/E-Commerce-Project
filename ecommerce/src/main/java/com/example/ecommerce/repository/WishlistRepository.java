package com.example.ecommerce.repository;

import com.example.ecommerce.model.Wishlist;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface WishlistRepository
        extends JpaRepository<Wishlist, Long> {

    Optional<Wishlist> findByUser_Email(String email);
}