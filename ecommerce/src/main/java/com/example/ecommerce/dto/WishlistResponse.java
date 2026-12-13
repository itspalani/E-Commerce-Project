package com.example.ecommerce.dto;

import java.util.List;

public class WishlistResponse {

    private Long wishlistId;
    private Long userId;
    private List<WishlistItemResponse> items;
    private int totalItems;

    public WishlistResponse(
            Long wishlistId,
            Long userId,
            List<WishlistItemResponse> items,
            int totalItems) {

        this.wishlistId = wishlistId;
        this.userId = userId;
        this.items = items;
        this.totalItems = totalItems;
    }

    public Long getWishlistId() {
        return wishlistId;
    }

    public Long getUserId() {
        return userId;
    }

    public List<WishlistItemResponse> getItems() {
        return items;
    }

    public int getTotalItems() {
        return totalItems;
    }
}