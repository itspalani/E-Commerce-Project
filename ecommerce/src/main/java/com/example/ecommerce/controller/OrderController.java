
package com.example.ecommerce.controller;

import com.example.ecommerce.dto.CreateOrderRequest;
import com.example.ecommerce.dto.OrderResponse;
import com.example.ecommerce.service.OrderService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "http://localhost:5173")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    // Place Order From Cart
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OrderResponse placeOrder(
            Authentication authentication,
            @Valid @RequestBody CreateOrderRequest request) {

        return orderService.placeOrder(
                authentication.getName(),
                request
        );
    }

    // Buy Now - Order Only One Selected Product
    @PostMapping("/buy-now/{productId}")
    @ResponseStatus(HttpStatus.CREATED)
    public OrderResponse buyNow(
            Authentication authentication,
            @PathVariable Long productId,
            @Valid @RequestBody CreateOrderRequest request) {

        return orderService.buyNow(
                authentication.getName(),
                productId,
                request
        );
    }

    // Get My Orders
    @GetMapping
    public List<OrderResponse> getMyOrders(
            Authentication authentication) {

        return orderService.getMyOrders(
                authentication.getName()
        );
    }

    // Get My Order By ID
    @GetMapping("/{orderId}")
    public OrderResponse getMyOrderById(
            Authentication authentication,
            @PathVariable Long orderId) {

        return orderService.getMyOrderById(
                authentication.getName(),
                orderId
        );
    }

    // Cancel My Order
    @PatchMapping("/{orderId}/cancel")
    public OrderResponse cancelMyOrder(
            Authentication authentication,
            @PathVariable Long orderId) {

        return orderService.cancelMyOrder(
                authentication.getName(),
                orderId
        );
    }
}
