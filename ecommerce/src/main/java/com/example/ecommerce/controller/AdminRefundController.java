package com.example.ecommerce.controller;

import com.example.ecommerce.dto.RefundResponse;
import com.example.ecommerce.service.ReturnService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/refunds")
@CrossOrigin(origins = "http://localhost:5173")
public class AdminRefundController {

    private final ReturnService returnService;

    public AdminRefundController(ReturnService returnService) {
        this.returnService = returnService;
    }

    // Admin - Get All Refunds
    @GetMapping
    public List<RefundResponse> getAllRefunds() {
        return returnService.getAllRefunds();
    }

    // Admin - Get Refund By ID
    @GetMapping("/{refundId}")
    public RefundResponse getRefundById(
            @PathVariable Long refundId) {

        return returnService.getRefundById(refundId);
    }
}