package com.example.ecommerce.controller;

import com.example.ecommerce.dto.RefundResponse;
import com.example.ecommerce.service.ReturnService;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/refunds")
@CrossOrigin(origins = "http://localhost:5173")
public class RefundController {

    private final ReturnService returnService;

    public RefundController(ReturnService returnService) {
        this.returnService = returnService;
    }

    // Customer - Get My Refunds
    @GetMapping("/my")
    public List<RefundResponse> getMyRefunds(
            Authentication authentication) {

        return returnService.getMyRefunds(
                authentication.getName());
    }
}
