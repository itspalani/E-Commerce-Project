package com.example.ecommerce.dto;

public class OrderItemResponse {

    private Long orderItemId;
    private Long productId;
    private String productName;
    private String imageUrl;
    private double unitPrice;
    private Integer quantity;
    private double subtotal;

    public OrderItemResponse(
            Long orderItemId,
            Long productId,
            String productName,
            String imageUrl,
            double unitPrice,
            Integer quantity,
            double subtotal) {

        this.orderItemId = orderItemId;
        this.productId = productId;
        this.productName = productName;
        this.imageUrl = imageUrl;
        this.unitPrice = unitPrice;
        this.quantity = quantity;
        this.subtotal = subtotal;
    }

    public Long getOrderItemId() {
        return orderItemId;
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

    public double getUnitPrice() {
        return unitPrice;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public double getSubtotal() {
        return subtotal;
    }
}