
package com.example.ecommerce.controller;

import com.example.ecommerce.dto.CreateRazorpayOrderResponse;
import com.example.ecommerce.dto.PaymentResponse;
import com.example.ecommerce.dto.VerifyRazorpayPaymentRequest;

import com.example.ecommerce.service.PaymentService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
@CrossOrigin(origins = "http://localhost:5173")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    // Create Razorpay Order
    @PostMapping("/order/{orderId}")
    @ResponseStatus(HttpStatus.CREATED)
    public CreateRazorpayOrderResponse createPaymentOrder(
            Authentication authentication,
            @PathVariable Long orderId) {

        return paymentService.createPaymentOrder(
                authentication.getName(),
                orderId
        );
    }

    // Verify Razorpay Payment
    @PostMapping("/verify")
    public PaymentResponse verifyPayment(
            Authentication authentication,
            @Valid @RequestBody VerifyRazorpayPaymentRequest request) {

        return paymentService.verifyPayment(
                authentication.getName(),
                request
        );
    }

    // Get My Payments
    @GetMapping("/my")
    public List<PaymentResponse> getMyPayments(
            Authentication authentication) {

        return paymentService.getMyPayments(
                authentication.getName()
        );
    }

    // Get My Payment By ID
    @GetMapping("/{paymentId}")
    public PaymentResponse getMyPaymentById(
            Authentication authentication,
            @PathVariable Long paymentId) {

        return paymentService.getMyPaymentById(
                authentication.getName(),
                paymentId
        );
    }
}
