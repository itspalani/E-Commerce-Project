package com.example.ecommerce.dto;

public class WishlistItemResponse {

    private Long wishlistItemId;
    private Long productId;
    private String productName;
    private String description;
    private String imageUrl;
    private double price;
    private int stock;

    public WishlistItemResponse(
            Long wishlistItemId,
            Long productId,
            String productName,
            String description,
            String imageUrl,
            double price,
            int stock) {

        this.wishlistItemId = wishlistItemId;
        this.productId = productId;
        this.productName = productName;
        this.description = description;
        this.imageUrl = imageUrl;
        this.price = price;
        this.stock = stock;
    }

    public Long getWishlistItemId() {
        return wishlistItemId;
    }

    public Long getProductId() {
        return productId;
    }

    public String getProductName() {
        return productName;
    }

    public String getDescription() {
        return description;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public double getPrice() {
        return price;
    }

    public int getStock() {
        return stock;
    }
}