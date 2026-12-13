
package com.example.ecommerce.service;

import com.example.ecommerce.dto.CreateRazorpayOrderResponse;
import com.example.ecommerce.dto.PaymentResponse;
import com.example.ecommerce.dto.VerifyRazorpayPaymentRequest;

import com.example.ecommerce.model.CustomerOrder;
import com.example.ecommerce.model.OrderStatus;
import com.example.ecommerce.model.Payment;
import com.example.ecommerce.model.PaymentMethod;
import com.example.ecommerce.model.PaymentStatus;

import com.example.ecommerce.repository.OrderRepository;
import com.example.ecommerce.repository.PaymentRepository;

import com.razorpay.RazorpayClient;
import com.razorpay.Order;

import org.json.JSONObject;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.List;
import java.util.UUID;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final OrderRepository orderRepository;

    @Value("${razorpay.key.id}")
    private String razorpayKeyId;

    @Value("${razorpay.key.secret}")
    private String razorpayKeySecret;

    public PaymentService(
            PaymentRepository paymentRepository,
            OrderRepository orderRepository) {

        this.paymentRepository = paymentRepository;
        this.orderRepository = orderRepository;
    }

    // CREATE RAZORPAY ORDER
    @Transactional
    public CreateRazorpayOrderResponse createPaymentOrder(
            String email,
            Long orderId) {

        CustomerOrder order = orderRepository
                .findByOrderIdAndUser_Email(orderId, email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Order not found"
                ));

        if (order.getStatus() != OrderStatus.PLACED) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Payment is allowed only for placed orders"
            );
        }

        long amountInPaise = Math.round(
                order.getTotalAmount() * 100
        );

        if (amountInPaise < 100) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Payment amount must be at least Rs. 1"
            );
        }

        Payment payment = paymentRepository
                .findByOrder_OrderId(orderId)
                .orElse(null);

        if (payment != null &&
                payment.getPaymentStatus() == PaymentStatus.SUCCESS) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This order is already paid"
            );
        }

        try {

            RazorpayClient razorpayClient =
                    new RazorpayClient(
                            razorpayKeyId,
                            razorpayKeySecret
                    );

            String razorpayOrderId;

            // Reuse pending Razorpay order
            if (payment != null
                    && payment.getPaymentStatus() == PaymentStatus.PENDING
                    && payment.getRazorpayOrderId() != null) {

                razorpayOrderId = payment.getRazorpayOrderId();

            } else {

                JSONObject request = new JSONObject();

                request.put("amount", amountInPaise);
                request.put("currency", "INR");
                request.put("receipt", order.getOrderNumber());

                JSONObject notes = new JSONObject();

                notes.put(
                        "internal_order_id",
                        order.getOrderId().toString()
                );

                request.put("notes", notes);

                Order razorpayOrder =
                        razorpayClient.orders.create(request);

                razorpayOrderId =
                        razorpayOrder.get("id").toString();

                if (payment == null) {

                    payment = new Payment();
                    payment.setOrder(order);
                }

                payment.setAmount(order.getTotalAmount());

                // IMPORTANT FIX:
                // payment_method cannot be null
                payment.setPaymentMethod(PaymentMethod.RAZORPAY);

                payment.setPaymentStatus(PaymentStatus.PENDING);

                payment.setRazorpayOrderId(razorpayOrderId);

                payment.setTransactionId(
                        "PENDING-" +
                        UUID.randomUUID()
                                .toString()
                                .substring(0, 12)
                                .toUpperCase()
                );

                paymentRepository.save(payment);
            }

            return new CreateRazorpayOrderResponse(
                    razorpayKeyId,
                    razorpayOrderId,
                    payment.getPaymentId(),
                    amountInPaise,
                    "INR",
                    order.getOrderNumber(),
                    order.getUser().getFullName(),
                    order.getUser().getEmail(),
                    order.getUser().getPhone()
            );

        } catch (ResponseStatusException ex) {

            throw ex;

        } catch (Exception ex) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Unable to create Razorpay order: " +
                            ex.getMessage()
            );
        }
    }

    // VERIFY RAZORPAY PAYMENT
    @Transactional
    public PaymentResponse verifyPayment(
            String email,
            VerifyRazorpayPaymentRequest request) {

        Payment payment = paymentRepository
                .findByRazorpayOrderIdAndOrder_User_Email(
                        request.getRazorpayOrderId(),
                        email
                )
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Payment order not found"
                ));

        if (payment.getPaymentStatus() == PaymentStatus.SUCCESS) {

            if (payment.getTransactionId().equals(
                    request.getRazorpayPaymentId())) {

                return convertToResponse(payment);
            }

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Payment already completed"
            );
        }

        if (payment.getPaymentStatus() != PaymentStatus.PENDING) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Payment is not pending"
            );
        }

        try {

            // Verify Razorpay Signature
            String data =
                    request.getRazorpayOrderId()
                    + "|"
                    + request.getRazorpayPaymentId();

            String expectedSignature =
                    generateSignature(
                            data,
                            razorpayKeySecret
                    );

            boolean signatureValid = MessageDigest.isEqual(
                    expectedSignature.getBytes(StandardCharsets.UTF_8),
                    request.getRazorpaySignature()
                            .getBytes(StandardCharsets.UTF_8)
            );

            if (!signatureValid) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Invalid Razorpay payment signature"
                );
            }

            // Fetch actual payment from Razorpay
            RazorpayClient razorpayClient =
                    new RazorpayClient(
                            razorpayKeyId,
                            razorpayKeySecret
                    );

            com.razorpay.Payment razorpayPayment =
                    razorpayClient.payments.fetch(
                            request.getRazorpayPaymentId()
                    );

            String razorpayOrderId =
                    razorpayPayment.get("order_id").toString();

            String razorpayStatus =
                    razorpayPayment.get("status").toString();

            if (!razorpayOrderId.equals(
                    payment.getRazorpayOrderId())) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Razorpay order does not match"
                );
            }

            if (!"captured".equalsIgnoreCase(razorpayStatus)) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Payment is not captured"
                );
            }

            // Verify actual paid amount
            long paidAmount = Long.parseLong(
                    razorpayPayment.get("amount").toString()
            );

            long expectedAmount = Math.round(
                    payment.getAmount() * 100
            );

            if (paidAmount != expectedAmount) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Payment amount does not match"
                );
            }

            // Get actual payment method from Razorpay
            String method = razorpayPayment.get("method").toString();

            if ("card".equalsIgnoreCase(method)) {

                payment.setPaymentMethod(PaymentMethod.CARD);

            } else if ("upi".equalsIgnoreCase(method)) {

                payment.setPaymentMethod(PaymentMethod.UPI);

            } else if ("netbanking".equalsIgnoreCase(method)) {

                payment.setPaymentMethod(PaymentMethod.NET_BANKING);

            } else {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Unsupported payment method"
                );
            }

            // Update successful payment
            payment.setPaymentStatus(PaymentStatus.SUCCESS);

            payment.setTransactionId(
                    request.getRazorpayPaymentId()
            );

            // Confirm customer order
            CustomerOrder order = payment.getOrder();

            if (order.getStatus() != OrderStatus.PLACED) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Order status changed. Please contact support"
                );
            }

            order.setStatus(OrderStatus.CONFIRMED);

            orderRepository.save(order);

            Payment savedPayment =
                    paymentRepository.save(payment);

            return convertToResponse(savedPayment);

        } catch (ResponseStatusException ex) {

            throw ex;

        } catch (Exception ex) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Unable to verify Razorpay payment: " +
                            ex.getMessage()
            );
        }
    }

    // GENERATE SIGNATURE
    private String generateSignature(
            String data,
            String secret) throws Exception {

        Mac mac = Mac.getInstance("HmacSHA256");

        SecretKeySpec secretKey = new SecretKeySpec(
                secret.getBytes(StandardCharsets.UTF_8),
                "HmacSHA256"
        );

        mac.init(secretKey);

        byte[] hash = mac.doFinal(
                data.getBytes(StandardCharsets.UTF_8)
        );

        StringBuilder hex = new StringBuilder();

        for (byte value : hash) {

            hex.append(
                    String.format("%02x", value & 0xff)
            );
        }

        return hex.toString();
    }

    // CUSTOMER PAYMENT LIST
    @Transactional(readOnly = true)
    public List<PaymentResponse> getMyPayments(String email) {

        return paymentRepository
                .findByOrder_User_EmailOrderByCreatedAtDesc(email)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // CUSTOMER PAYMENT BY ID
    @Transactional(readOnly = true)
    public PaymentResponse getMyPaymentById(
            String email,
            Long paymentId) {

        Payment payment = paymentRepository
                .findByPaymentIdAndOrder_User_Email(
                        paymentId,
                        email
                )
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Payment not found"
                ));

        return convertToResponse(payment);
    }

    // ADMIN ALL PAYMENTS
    @Transactional(readOnly = true)
    public List<PaymentResponse> getAllPayments() {

        return paymentRepository
                .findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // ADMIN PAYMENT BY ID
    @Transactional(readOnly = true)
    public PaymentResponse getPaymentById(Long paymentId) {

        Payment payment = paymentRepository
                .findById(paymentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Payment not found"
                ));

        return convertToResponse(payment);
    }

    // CONVERT TO RESPONSE
    private PaymentResponse convertToResponse(Payment payment) {

        CustomerOrder order = payment.getOrder();

        return new PaymentResponse(
                payment.getPaymentId(),
                order.getOrderId(),
                order.getOrderNumber(),
                order.getUser().getUserId(),
                order.getUser().getFullName(),
                payment.getAmount(),
                payment.getPaymentMethod(),
                payment.getPaymentStatus(),
                payment.getTransactionId(),
                payment.getCreatedAt()
        );
    }
}
