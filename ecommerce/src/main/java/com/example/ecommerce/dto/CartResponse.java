package com.example.ecommerce.dto;

import java.util.List;

public class CartResponse {

    private Long cartId;
    private Long userId;
    private List<CartItemResponse> items;
    private Integer totalItems;
    private double totalAmount;

    public CartResponse(Long cartId, Long userId,
                        List<CartItemResponse> items,
                        Integer totalItems, double totalAmount) {

        this.cartId = cartId;
        this.userId = userId;
        this.items = items;
        this.totalItems = totalItems;
        this.totalAmount = totalAmount;
    }

    public Long getCartId() {
        return cartId;
    }

    public Long getUserId() {
        return userId;
    }

    public List<CartItemResponse> getItems() {
        return items;
    }

    public Integer getTotalItems() {
        return totalItems;
    }

    public double getTotalAmount() {
        return totalAmount;
    }
}