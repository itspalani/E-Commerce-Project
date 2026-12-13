package com.example.ecommerce.service;

import com.example.ecommerce.dto.ShipmentRequest;
import com.example.ecommerce.dto.ShipmentResponse;
import com.example.ecommerce.dto.ShipmentStatusUpdateRequest;

import com.example.ecommerce.model.*;
import com.example.ecommerce.repository.OrderRepository;
import com.example.ecommerce.repository.ShipmentRepository;
import com.example.ecommerce.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class ShipmentService {

    private final ShipmentRepository shipmentRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;

    public ShipmentService(
            ShipmentRepository shipmentRepository,
            OrderRepository orderRepository,
            UserRepository userRepository) {

        this.shipmentRepository = shipmentRepository;
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
    }

    // Admin - Create Shipment For An Order
    @Transactional
    public ShipmentResponse createShipment(
            Long orderId, ShipmentRequest request) {

        CustomerOrder order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Order not found"));

        if (order.getStatus() != OrderStatus.CONFIRMED) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only confirmed orders can be shipped");
        }

        if (shipmentRepository.existsByOrder_OrderId(orderId)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Shipment already exists for this order");
        }

        Shipment shipment = new Shipment();

        shipment.setOrder(order);
        shipment.setTrackingNumber(
                "TRK-" + UUID.randomUUID()
                        .toString().substring(0, 12).toUpperCase());

        shipment.setCourierName(request.getCourierName());
        shipment.setEstimatedDeliveryDate(
                request.getEstimatedDeliveryDate());

        shipment.setStatus(ShipmentStatus.PACKED);

        return convertToResponse(
                shipmentRepository.save(shipment));
    }

    // Customer - Get My Shipments
    @Transactional(readOnly = true)
    public List<ShipmentResponse> getMyShipments(String email) {

        getCustomer(email);

        return shipmentRepository
                .findByOrder_User_EmailOrderByCreatedAtDesc(email)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Customer - Get Shipment By ID
    @Transactional(readOnly = true)
    public ShipmentResponse getMyShipmentById(
            String email, Long shipmentId) {

        getCustomer(email);

        Shipment shipment = shipmentRepository
                .findByShipmentIdAndOrder_User_Email(
                        shipmentId, email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Shipment not found"));

        return convertToResponse(shipment);
    }

    // Admin - Get All Shipments
    @Transactional(readOnly = true)
    public List<ShipmentResponse> getAllShipments() {

        return shipmentRepository
                .findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Admin - Get Shipment By ID
    @Transactional(readOnly = true)
    public ShipmentResponse getShipmentById(Long shipmentId) {

        Shipment shipment = shipmentRepository.findById(shipmentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Shipment not found"));

        return convertToResponse(shipment);
    }

    // Admin - Update Shipment Status
    @Transactional
    public ShipmentResponse updateShipmentStatus(
            Long shipmentId,
            ShipmentStatusUpdateRequest request) {

        Shipment shipment = shipmentRepository.findById(shipmentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Shipment not found"));

        ShipmentStatus currentStatus = shipment.getStatus();
        ShipmentStatus newStatus = request.getStatus();

        // Check valid status movement
        boolean validTransition =
                (currentStatus == ShipmentStatus.PACKED
                        && newStatus == ShipmentStatus.SHIPPED)
                ||
                (currentStatus == ShipmentStatus.SHIPPED
                        && newStatus == ShipmentStatus.OUT_FOR_DELIVERY)
                ||
                (currentStatus == ShipmentStatus.OUT_FOR_DELIVERY
                        && newStatus == ShipmentStatus.DELIVERED);

        if (!validTransition) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid shipment status change. Current status: "
                            + currentStatus);
        }

        if (newStatus == ShipmentStatus.SHIPPED) {
            shipment.setShippedAt(LocalDateTime.now());

            shipment.getOrder().setStatus(OrderStatus.SHIPPED);

            orderRepository.save(shipment.getOrder());
        }

        if (newStatus == ShipmentStatus.DELIVERED) {
            shipment.setDeliveredAt(LocalDateTime.now());

            shipment.getOrder().setStatus(OrderStatus.DELIVERED);

            orderRepository.save(shipment.getOrder());
        }

        shipment.setStatus(newStatus);

        return convertToResponse(
                shipmentRepository.save(shipment));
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
                    "Only customers can view their shipments");
        }

        return user;
    }

    // Convert Entity To Response DTO
    private ShipmentResponse convertToResponse(Shipment shipment) {

        CustomerOrder order = shipment.getOrder();

        return new ShipmentResponse(
                shipment.getShipmentId(),
                order.getOrderId(),
                order.getOrderNumber(),
                order.getUser().getUserId(),
                order.getUser().getFullName(),
                shipment.getTrackingNumber(),
                shipment.getCourierName(),
                order.getDeliveryAddress(),
                order.getDeliveryPhone(),
                shipment.getStatus(),
                shipment.getEstimatedDeliveryDate(),
                shipment.getShippedAt(),
                shipment.getDeliveredAt(),
                shipment.getCreatedAt(),
                shipment.getUpdatedAt()
        );
    }
}