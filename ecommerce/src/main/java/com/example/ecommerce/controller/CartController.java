package com.example.ecommerce.controller;

import com.example.ecommerce.dto.*;
import com.example.ecommerce.service.CartService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
@CrossOrigin(origins = "http://localhost:5173")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    // Add Product To Cart
    @PostMapping("/items")
    @ResponseStatus(HttpStatus.CREATED)
    public CartResponse addToCart(
            Authentication authentication,
            @Valid @RequestBody AddToCartRequest request) {

        return cartService.addToCart(
                authentication.getName(), request);
    }

    // Get Cart
    @GetMapping
    public CartResponse getCart(Authentication authentication) {

        return cartService.getCart(authentication.getName());
    }

    // Update Cart Item
    @PutMapping("/items/{itemId}")
    public CartResponse updateCartItem(
            Authentication authentication,
            @PathVariable Long itemId,
            @Valid @RequestBody UpdateCartItemRequest request) {

        return cartService.updateCartItem(
                authentication.getName(), itemId, request);
    }

    // Remove One Cart Item
    @DeleteMapping("/items/{itemId}")
    public CartResponse removeCartItem(
            Authentication authentication,
            @PathVariable Long itemId) {

        return cartService.removeCartItem(
                authentication.getName(), itemId);
    }

    // Clear Entire Cart
    @DeleteMapping
    public String clearCart(Authentication authentication) {

        return cartService.clearCart(authentication.getName());
    }
}