
package com.example.ecommerce.service;

import com.example.ecommerce.dto.*;
import com.example.ecommerce.model.*;
import com.example.ecommerce.repository.*;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final CouponRepository couponRepository;
    private final CouponService couponService;

    public OrderService(
            OrderRepository orderRepository,
            CartRepository cartRepository,
            ProductRepository productRepository,
            UserRepository userRepository,
            CouponRepository couponRepository,
            CouponService couponService) {

        this.orderRepository = orderRepository;
        this.cartRepository = cartRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.couponRepository = couponRepository;
        this.couponService = couponService;
    }

    // ==========================================
    // 1. PLACE ORDER FROM CUSTOMER CART
    // ==========================================

    @Transactional
    public OrderResponse placeOrder(
            String email,
            CreateOrderRequest request) {

        User user = getCustomer(email);

        Cart cart = cartRepository.findByUser_Email(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Cart is empty"));

        if (cart.getItems().isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Cart is empty");
        }

        CustomerOrder order = new CustomerOrder();

        order.setOrderNumber(
                "ORD-" + UUID.randomUUID()
                        .toString()
                        .substring(0, 8)
                        .toUpperCase());

        order.setUser(user);
        order.setDeliveryAddress(request.getDeliveryAddress());
        order.setDeliveryPhone(request.getDeliveryPhone());
        order.setStatus(OrderStatus.PLACED);

        double totalAmount = 0;

        // Convert Cart Items Into Order Items
        for (CartItem cartItem : cart.getItems()) {

            Product product = productRepository.findById(
                    cartItem.getProduct().getProductId())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Product not found"));

            int quantity = cartItem.getQuantity();

            if (!product.isActive()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        product.getProductName()
                                + " is not available");
            }

            if (quantity > product.getStock()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Insufficient stock for "
                                + product.getProductName());
            }

            double subtotal = product.getPrice() * quantity;

            OrderItem orderItem = new OrderItem();

            orderItem.setOrder(order);
            orderItem.setProductId(product.getProductId());
            orderItem.setProductName(product.getProductName());
            orderItem.setImageUrl(product.getImageUrl());
            orderItem.setUnitPrice(product.getPrice());
            orderItem.setQuantity(quantity);
            orderItem.setSubtotal(subtotal);

            order.getItems().add(orderItem);

            // Reduce Product Stock
            product.setStock(product.getStock() - quantity);
            productRepository.save(product);

            totalAmount += subtotal;
        }

        // Apply Coupon
        double discountAmount = 0;
        Coupon appliedCoupon = null;

        if (request.getCouponCode() != null
                && !request.getCouponCode().isBlank()) {

            appliedCoupon = couponService.getValidCoupon(
                    request.getCouponCode(),
                    totalAmount);

            discountAmount = couponService.calculateDiscount(
                    appliedCoupon,
                    totalAmount);

            order.setCouponCode(appliedCoupon.getCouponCode());
        }

        double finalAmount = Math.round(
                (totalAmount - discountAmount) * 100.0) / 100.0;

        order.setDiscountAmount(discountAmount);
        order.setTotalAmount(finalAmount);

        CustomerOrder savedOrder = orderRepository.save(order);

        // Increase Coupon Usage Count
        if (appliedCoupon != null) {

            appliedCoupon.setUsedCount(
                    appliedCoupon.getUsedCount() + 1);

            couponRepository.save(appliedCoupon);
        }

        // Clear Cart After Order
        cart.getItems().clear();
        cartRepository.save(cart);

        return convertToResponse(savedOrder);
    }

    // ==========================================
    // 2. BUY NOW - SINGLE PRODUCT ORDER
    // ==========================================

    @Transactional
    public OrderResponse buyNow(
            String email,
            Long productId,
            CreateOrderRequest request) {

        // Check Customer
        User user = getCustomer(email);

        // Find Selected Product
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Product not found"));

        // Check Product Active Status
        if (!product.isActive()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Product is not available");
        }

        // Check Stock Availability
        if (product.getStock() < 1) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Product is out of stock");
        }

        // Create New Order
        CustomerOrder order = new CustomerOrder();

        order.setOrderNumber(
                "ORD-" + UUID.randomUUID()
                        .toString()
                        .substring(0, 8)
                        .toUpperCase());

        order.setUser(user);
        order.setDeliveryAddress(request.getDeliveryAddress());
        order.setDeliveryPhone(request.getDeliveryPhone());
        order.setStatus(OrderStatus.PLACED);

        // Buy Now Quantity Always 1
        int quantity = 1;

        double productPrice = product.getPrice();
        double subtotal = productPrice * quantity;

        // Create Single Order Item
        OrderItem orderItem = new OrderItem();

        orderItem.setOrder(order);
        orderItem.setProductId(product.getProductId());
        orderItem.setProductName(product.getProductName());
        orderItem.setImageUrl(product.getImageUrl());
        orderItem.setUnitPrice(productPrice);
        orderItem.setQuantity(quantity);
        orderItem.setSubtotal(subtotal);

        order.getItems().add(orderItem);

        // No Coupon For Buy Now
        order.setCouponCode(null);
        order.setDiscountAmount(0.0);
        order.setTotalAmount(subtotal);

        // Reduce Product Stock
        product.setStock(product.getStock() - quantity);
        productRepository.save(product);

        // Save Order
        CustomerOrder savedOrder = orderRepository.save(order);

        return convertToResponse(savedOrder);
    }

    // ==========================================
    // 3. GET CUSTOMER ORDERS
    // ==========================================

    @Transactional(readOnly = true)
    public List<OrderResponse> getMyOrders(String email) {

        getCustomer(email);

        return orderRepository
                .findByUser_EmailOrderByCreatedAtDesc(email)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // ==========================================
    // 4. GET CUSTOMER ORDER BY ID
    // ==========================================

    @Transactional(readOnly = true)
    public OrderResponse getMyOrderById(
            String email,
            Long orderId) {

        getCustomer(email);

        CustomerOrder order = orderRepository
                .findByOrderIdAndUser_Email(orderId, email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Order not found"));

        return convertToResponse(order);
    }

    // ==========================================
    // 5. CANCEL CUSTOMER ORDER
    // ==========================================

    @Transactional
    public OrderResponse cancelMyOrder(
            String email,
            Long orderId) {

        getCustomer(email);

        CustomerOrder order = orderRepository
                .findByOrderIdAndUser_Email(orderId, email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Order not found"));

        if (order.getStatus() != OrderStatus.PLACED
                && order.getStatus() != OrderStatus.CONFIRMED) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "This order cannot be cancelled");
        }

        // Restore Product Stock
        restoreProductStock(order);

        order.setStatus(OrderStatus.CANCELLED);

        return convertToResponse(
                orderRepository.save(order));
    }

    // ==========================================
    // 6. ADMIN - GET ALL ORDERS
    // ==========================================

    @Transactional(readOnly = true)
    public List<OrderResponse> getAllOrders() {

        return orderRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // ==========================================
    // 7. ADMIN - GET ORDER BY ID
    // ==========================================

    @Transactional(readOnly = true)
    public OrderResponse getOrderById(Long orderId) {

        CustomerOrder order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Order not found"));

        return convertToResponse(order);
    }

    // ==========================================
    // 8. ADMIN - UPDATE ORDER STATUS
    // ==========================================

    @Transactional
    public OrderResponse updateOrderStatus(
            Long orderId,
            OrderStatusUpdateRequest request) {

        CustomerOrder order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Order not found"));

        if (order.getStatus() == OrderStatus.CANCELLED
                || order.getStatus() == OrderStatus.DELIVERED
                || order.getStatus() == OrderStatus.RETURNED) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "This order cannot be updated");
        }

        if (request.getStatus() == OrderStatus.CANCELLED) {
            restoreProductStock(order);
        }

        order.setStatus(request.getStatus());

        return convertToResponse(
                orderRepository.save(order));
    }

    // ==========================================
    // 9. CUSTOMER ROLE CHECK
    // ==========================================

    private User getCustomer(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"));

        if (user.getRole() != Role.CUSTOMER) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only customers can access customer orders");
        }

        return user;
    }

    // ==========================================
    // 10. RESTORE PRODUCT STOCK
    // ==========================================

    private void restoreProductStock(CustomerOrder order) {

        for (OrderItem item : order.getItems()) {

            productRepository.findById(item.getProductId())
                    .ifPresent(product -> {

                        product.setStock(
                                product.getStock() + item.getQuantity());

                        productRepository.save(product);
                    });
        }
    }

    // ==========================================
    // 11. CONVERT ORDER TO RESPONSE DTO
    // ==========================================

    private OrderResponse convertToResponse(
            CustomerOrder order) {

        List<OrderItemResponse> itemResponses =
                new ArrayList<>();

        int totalItems = 0;

        for (OrderItem item : order.getItems()) {

            OrderItemResponse response =
                    new OrderItemResponse(
                            item.getOrderItemId(),
                            item.getProductId(),
                            item.getProductName(),
                            item.getImageUrl(),
                            item.getUnitPrice(),
                            item.getQuantity(),
                            item.getSubtotal()
                    );

            itemResponses.add(response);

            totalItems += item.getQuantity();
        }

        return new OrderResponse(
                order.getOrderId(),
                order.getOrderNumber(),
                order.getUser().getUserId(),
                order.getUser().getFullName(),
                order.getDeliveryAddress(),
                order.getDeliveryPhone(),
                itemResponses,
                totalItems,
                order.getTotalAmount(),
                order.getCouponCode(),
                order.getDiscountAmount(),
                order.getStatus(),
                order.getCreatedAt()
        );
    }
}
