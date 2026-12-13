package com.example.ecommerce.service;

import com.example.ecommerce.dto.*;
import com.example.ecommerce.model.*;
import com.example.ecommerce.repository.*;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class ReturnService {

    private final ReturnRepository returnRepository;
    private final RefundRepository refundRepository;
    private final OrderRepository orderRepository;
    private final ShipmentRepository shipmentRepository;
    private final PaymentRepository paymentRepository;
    private final UserRepository userRepository;

    public ReturnService(
            ReturnRepository returnRepository,
            RefundRepository refundRepository,
            OrderRepository orderRepository,
            ShipmentRepository shipmentRepository,
            PaymentRepository paymentRepository,
            UserRepository userRepository) {

        this.returnRepository = returnRepository;
        this.refundRepository = refundRepository;
        this.orderRepository = orderRepository;
        this.shipmentRepository = shipmentRepository;
        this.paymentRepository = paymentRepository;
        this.userRepository = userRepository;
    }

    // Customer - Create Return Request
    @Transactional
    public ReturnResponse createReturnRequest(
            String email, ReturnRequestCreateRequest request) {

        User user = getCustomer(email);

        CustomerOrder order = orderRepository
                .findByOrderIdAndUser_Email(request.getOrderId(), email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Order not found"));

        if (order.getStatus() != OrderStatus.DELIVERED) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only delivered orders can be returned");
        }

        // Check actual shipment delivery date
        Shipment shipment = shipmentRepository
                .findByOrder_OrderId(order.getOrderId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Shipment details not found"));

        if (shipment.getDeliveredAt() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Order delivery is not completed");
        }

        // Return must be requested within 7 days of delivery
        LocalDateTime returnDeadline =
                shipment.getDeliveredAt().plusDays(7);

        if (LocalDateTime.now().isAfter(returnDeadline)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Return period has expired. Returns are allowed within 7 days");
        }

        // Check successful payment
        Payment payment = paymentRepository
                .findByOrder_OrderId(order.getOrderId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Payment not found for this order"));

        if (payment.getPaymentStatus() != PaymentStatus.SUCCESS) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only successfully paid orders can be returned");
        }

        // Only one return request per order
        if (returnRepository
                .findByOrder_OrderId(order.getOrderId()).isPresent()) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Return request already exists for this order");
        }

        ReturnRequest returnRequest = new ReturnRequest();

        returnRequest.setUser(user);
        returnRequest.setOrder(order);
        returnRequest.setReason(request.getReason());
        returnRequest.setDescription(request.getDescription());
        returnRequest.setStatus(ReturnStatus.REQUESTED);

        return convertToReturnResponse(
                returnRepository.save(returnRequest));
    }

    // Customer - Get My Return Requests
    @Transactional(readOnly = true)
    public List<ReturnResponse> getMyReturns(String email) {

        getCustomer(email);

        return returnRepository
                .findByUser_EmailOrderByCreatedAtDesc(email)
                .stream()
                .map(this::convertToReturnResponse)
                .toList();
    }

    // Customer - Get My Return By ID
    @Transactional(readOnly = true)
    public ReturnResponse getMyReturnById(
            String email, Long returnId) {

        getCustomer(email);

        ReturnRequest returnRequest = returnRepository
                .findByReturnIdAndUser_Email(returnId, email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Return request not found"));

        return convertToReturnResponse(returnRequest);
    }

    // Admin - Get All Return Requests
    @Transactional(readOnly = true)
    public List<ReturnResponse> getAllReturns() {

        return returnRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::convertToReturnResponse)
                .toList();
    }

    // Admin - Get Return Request By ID
    @Transactional(readOnly = true)
    public ReturnResponse getReturnById(Long returnId) {

        ReturnRequest returnRequest = findReturnRequest(returnId);

        return convertToReturnResponse(returnRequest);
    }

    // Admin - Approve Or Reject Return Request
    @Transactional
    public ReturnResponse updateReturnStatus(
            Long returnId, ReturnStatusUpdateRequest request) {

        ReturnRequest returnRequest = findReturnRequest(returnId);

        if (returnRequest.getStatus() != ReturnStatus.REQUESTED) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only requested returns can be approved or rejected");
        }

        ReturnStatus newStatus = request.getStatus();

        if (newStatus != ReturnStatus.APPROVED
                && newStatus != ReturnStatus.REJECTED) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Allowed statuses are APPROVED or REJECTED");
        }

        returnRequest.setStatus(newStatus);
        returnRequest.setReviewedAt(LocalDateTime.now());

        return convertToReturnResponse(
                returnRepository.save(returnRequest));
    }

    // Admin - Process Dummy Refund
    @Transactional
    public RefundResponse processRefund(Long returnId) {

        ReturnRequest returnRequest = findReturnRequest(returnId);

        if (returnRequest.getStatus() != ReturnStatus.APPROVED) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only approved returns can be refunded");
        }

        if (refundRepository
                .findByReturnRequest_ReturnId(returnId).isPresent()) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Refund already exists for this return");
        }

        CustomerOrder order = returnRequest.getOrder();

        Payment payment = paymentRepository
                .findByOrder_OrderId(order.getOrderId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Payment not found"));

        if (payment.getPaymentStatus() != PaymentStatus.SUCCESS) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Payment is not eligible for refund");
        }

        Refund refund = new Refund();

        refund.setReturnRequest(returnRequest);
        refund.setPayment(payment);
        refund.setAmount(payment.getAmount());

        // Dummy refund automatically succeeds for testing
        refund.setStatus(RefundStatus.SUCCESS);

        refund.setRefundReference(
                "REF-" + UUID.randomUUID()
                        .toString().substring(0, 12).toUpperCase());

        Refund savedRefund = refundRepository.save(refund);

        // Update payment and order status
        payment.setPaymentStatus(PaymentStatus.REFUNDED);
        paymentRepository.save(payment);

        order.setStatus(OrderStatus.RETURNED);
        orderRepository.save(order);

        returnRequest.setStatus(ReturnStatus.REFUNDED);
        returnRequest.setReviewedAt(LocalDateTime.now());
        returnRepository.save(returnRequest);

        return convertToRefundResponse(savedRefund);
    }

    // Customer - Get My Refunds
    @Transactional(readOnly = true)
    public List<RefundResponse> getMyRefunds(String email) {

        getCustomer(email);

        return refundRepository
                .findByPayment_Order_User_EmailOrderByCreatedAtDesc(email)
                .stream()
                .map(this::convertToRefundResponse)
                .toList();
    }

    // Admin - Get All Refunds
    @Transactional(readOnly = true)
    public List<RefundResponse> getAllRefunds() {

        return refundRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::convertToRefundResponse)
                .toList();
    }

    // Admin - Get Refund By ID
    @Transactional(readOnly = true)
    public RefundResponse getRefundById(Long refundId) {

        Refund refund = refundRepository.findById(refundId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Refund not found"));

        return convertToRefundResponse(refund);
    }

    // Check Customer Role
    private User getCustomer(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"));

        if (user.getRole() != Role.CUSTOMER) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only customers can manage return requests");
        }

        return user;
    }

    // Find Return Request
    private ReturnRequest findReturnRequest(Long returnId) {

        return returnRepository.findById(returnId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Return request not found"));
    }

    // Convert Return Entity To Response
    private ReturnResponse convertToReturnResponse(
            ReturnRequest returnRequest) {

        Refund refund = refundRepository
                .findByReturnRequest_ReturnId(
                        returnRequest.getReturnId())
                .orElse(null);

        Long refundId = null;
        Double refundAmount = null;
        RefundStatus refundStatus = null;

        if (refund != null) {
            refundId = refund.getRefundId();
            refundAmount = refund.getAmount();
            refundStatus = refund.getStatus();
        }

        CustomerOrder order = returnRequest.getOrder();

        return new ReturnResponse(
                returnRequest.getReturnId(),
                order.getOrderId(),
                order.getOrderNumber(),
                returnRequest.getUser().getUserId(),
                returnRequest.getUser().getFullName(),
                returnRequest.getReason(),
                returnRequest.getDescription(),
                returnRequest.getStatus(),
                refundId,
                refundAmount,
                refundStatus,
                returnRequest.getCreatedAt(),
                returnRequest.getReviewedAt()
        );
    }

    // Convert Refund Entity To Response
    private RefundResponse convertToRefundResponse(Refund refund) {

        ReturnRequest returnRequest = refund.getReturnRequest();
        CustomerOrder order = refund.getPayment().getOrder();

        return new RefundResponse(
                refund.getRefundId(),
                returnRequest.getReturnId(),
                order.getOrderId(),
                order.getOrderNumber(),
                refund.getPayment().getPaymentId(),
                refund.getAmount(),
                refund.getStatus(),
                refund.getRefundReference(),
                refund.getCreatedAt()
        );
    }
}