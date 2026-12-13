package com.example.ecommerce.dto;

public class CartItemResponse {

    private Long cartItemId;
    private Long productId;
    private String productName;
    private String imageUrl;
    private double price;
    private Integer quantity;
    private double subtotal;

    public CartItemResponse(Long cartItemId, Long productId,
                            String productName, String imageUrl,
                            double price, Integer quantity,
                            double subtotal) {

        this.cartItemId = cartItemId;
        this.productId = productId;
        this.productName = productName;
        this.imageUrl = imageUrl;
        this.price = price;
        this.quantity = quantity;
        this.subtotal = subtotal;
    }

    public Long getCartItemId() {
        return cartItemId;
    }

    public Long getProductId() {
        return productId;
    }

    public String getProductName() {
        return productName;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public double getPrice() {
        return price;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public double getSubtotal() {
        return subtotal;
    }
}