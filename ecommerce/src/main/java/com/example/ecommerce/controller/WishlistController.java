package com.example.ecommerce.controller;

import com.example.ecommerce.dto.AddToWishlistRequest;
import com.example.ecommerce.dto.WishlistResponse;
import com.example.ecommerce.service.WishlistService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/wishlist")
@CrossOrigin(origins = "http://localhost:5173")
public class WishlistController {

    private final WishlistService wishlistService;

    public WishlistController(WishlistService wishlistService) {
        this.wishlistService = wishlistService;
    }

    // Add Product To Wishlist
    @PostMapping("/items")
    @ResponseStatus(HttpStatus.CREATED)
    public WishlistResponse addToWishlist(
            Authentication authentication,
            @Valid @RequestBody AddToWishlistRequest request) {

        return wishlistService.addToWishlist(
                authentication.getName(), request);
    }

    // Get Wishlist
    @GetMapping
    public WishlistResponse getWishlist(
            Authentication authentication) {

        return wishlistService.getWishlist(
                authentication.getName());
    }

    // Remove One Product
    @DeleteMapping("/items/{itemId}")
    public WishlistResponse removeWishlistItem(
            Authentication authentication,
            @PathVariable Long itemId) {

        return wishlistService.removeWishlistItem(
                authentication.getName(), itemId);
    }

    // Clear Entire Wishlist
    @DeleteMapping
    public String clearWishlist(
            Authentication authentication) {

        return wishlistService.clearWishlist(
                authentication.getName());
    }
}