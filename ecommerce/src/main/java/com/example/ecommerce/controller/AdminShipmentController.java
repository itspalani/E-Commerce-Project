package com.example.ecommerce.controller;

import com.example.ecommerce.dto.ShipmentRequest;
import com.example.ecommerce.dto.ShipmentResponse;
import com.example.ecommerce.dto.ShipmentStatusUpdateRequest;
import com.example.ecommerce.service.ShipmentService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/shipments")
@CrossOrigin(origins = "http://localhost:5173")
public class AdminShipmentController {

    private final ShipmentService shipmentService;

    public AdminShipmentController(ShipmentService shipmentService) {
        this.shipmentService = shipmentService;
    }

    // Create Shipment
    @PostMapping("/orders/{orderId}")
    @ResponseStatus(HttpStatus.CREATED)
    public ShipmentResponse createShipment(
            @PathVariable Long orderId,
            @Valid @RequestBody ShipmentRequest request) {

        return shipmentService.createShipment(orderId, request);
    }

    // Get All Shipments
    @GetMapping
    public List<ShipmentResponse> getAllShipments() {
        return shipmentService.getAllShipments();
    }

    // Get Shipment By ID
    @GetMapping("/{shipmentId}")
    public ShipmentResponse getShipmentById(
            @PathVariable Long shipmentId) {

        return shipmentService.getShipmentById(shipmentId);
    }

    // Update Shipment Status
    @PatchMapping("/{shipmentId}/status")
    public ShipmentResponse updateShipmentStatus(
            @PathVariable Long shipmentId,
            @Valid @RequestBody ShipmentStatusUpdateRequest request) {

        return shipmentService.updateShipmentStatus(
                shipmentId, request);
    }
}