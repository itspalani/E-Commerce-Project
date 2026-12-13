package com.example.ecommerce.controller;

import com.example.ecommerce.dto.ReturnResponse;
import com.example.ecommerce.dto.ReturnStatusUpdateRequest;
import com.example.ecommerce.service.ReturnService;

import jakarta.validation.Valid;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/returns")
@CrossOrigin(origins = "http://localhost:5173")
public class AdminReturnController {

    private final ReturnService returnService;

    public AdminReturnController(ReturnService returnService) {
        this.returnService = returnService;
    }

    // Admin - Get All Return Requests
    @GetMapping
    public List<ReturnResponse> getAllReturns() {
        return returnService.getAllReturns();
    }

    // Admin - Get Return By ID
    @GetMapping("/{returnId}")
    public ReturnResponse getReturnById(
            @PathVariable Long returnId) {

        return returnService.getReturnById(returnId);
    }

    // Admin - Approve Or Reject Return
    @PatchMapping("/{returnId}/status")
    public ReturnResponse updateReturnStatus(
            @PathVariable Long returnId,
            @Valid @RequestBody ReturnStatusUpdateRequest request) {

        return returnService.updateReturnStatus(
                returnId, request);
    }

    // Admin - Process Dummy Refund
    @PostMapping("/{returnId}/refund")
    public Object processRefund(@PathVariable Long returnId) {
        return returnService.processRefund(returnId);
    }
    
    
}