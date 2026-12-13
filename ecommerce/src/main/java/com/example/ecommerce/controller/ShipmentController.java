package com.example.ecommerce.controller;

import com.example.ecommerce.dto.ShipmentResponse;
import com.example.ecommerce.service.ShipmentService;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/shipments")
@CrossOrigin(origins = "http://localhost:5173")
public class ShipmentController {

    private final ShipmentService shipmentService;

    public ShipmentController(ShipmentService shipmentService) {
        this.shipmentService = shipmentService;
    }

    // Customer - Get My Shipments
    @GetMapping("/my")
    public List<ShipmentResponse> getMyShipments(
            Authentication authentication) {

        return shipmentService.getMyShipments(
                authentication.getName());
    }

    // Customer - Get Shipment By ID
    @GetMapping("/{shipmentId}")
    public ShipmentResponse getMyShipmentById(
            Authentication authentication,
            @PathVariable Long shipmentId) {

        return shipmentService.getMyShipmentById(
                authentication.getName(), shipmentId);
    }
}