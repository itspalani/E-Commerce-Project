package com.example.ecommerce.controller;

import com.example.ecommerce.dto.ReturnRequestCreateRequest;
import com.example.ecommerce.dto.ReturnResponse;
import com.example.ecommerce.service.ReturnService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/returns")
@CrossOrigin(origins = "http://localhost:5173")
public class ReturnController {

    private final ReturnService returnService;

    public ReturnController(ReturnService returnService) {
        this.returnService = returnService;
    }

    // Customer - Create Return Request
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ReturnResponse createReturnRequest(
            Authentication authentication,
            @Valid @RequestBody ReturnRequestCreateRequest request) {

        return returnService.createReturnRequest(
                authentication.getName(), request);
    }

    // Customer - Get My Returns
    @GetMapping("/my")
    public List<ReturnResponse> getMyReturns(
            Authentication authentication) {

        return returnService.getMyReturns(
                authentication.getName());
    }

    // Customer - Get My Return By ID
    @GetMapping("/{returnId}")
    public ReturnResponse getMyReturnById(
            Authentication authentication,
            @PathVariable Long returnId) {

        return returnService.getMyReturnById(
                authentication.getName(), returnId);
    }
}