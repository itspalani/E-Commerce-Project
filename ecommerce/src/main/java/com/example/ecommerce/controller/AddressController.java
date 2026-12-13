package com.example.ecommerce.controller;

import com.example.ecommerce.dto.AddressRequest;
import com.example.ecommerce.dto.AddressResponse;
import com.example.ecommerce.service.AddressService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/addresses")
@CrossOrigin(origins = "http://localhost:5173")
public class AddressController {

    private final AddressService addressService;

    public AddressController(AddressService addressService) {
        this.addressService = addressService;
    }

    // Add Address
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AddressResponse addAddress(
            Authentication authentication,
            @Valid @RequestBody AddressRequest request) {

        return addressService.addAddress(
                authentication.getName(), request);
    }

    // Get My Addresses
    @GetMapping
    public List<AddressResponse> getMyAddresses(
            Authentication authentication) {

        return addressService.getMyAddresses(
                authentication.getName());
    }

    // Get Address By ID
    @GetMapping("/{addressId}")
    public AddressResponse getAddressById(
            Authentication authentication,
            @PathVariable Long addressId) {

        return addressService.getAddressById(
                authentication.getName(), addressId);
    }

    // Update Address
    @PutMapping("/{addressId}")
    public AddressResponse updateAddress(
            Authentication authentication,
            @PathVariable Long addressId,
            @Valid @RequestBody AddressRequest request) {

        return addressService.updateAddress(
                authentication.getName(), addressId, request);
    }

    // Set Default Address
    @PatchMapping("/{addressId}/default")
    public AddressResponse setDefaultAddress(
            Authentication authentication,
            @PathVariable Long addressId) {

        return addressService.setDefaultAddress(
                authentication.getName(), addressId);
    }

    // Delete Address
    @DeleteMapping("/{addressId}")
    public String deleteAddress(
            Authentication authentication,
            @PathVariable Long addressId) {

        return addressService.deleteAddress(
                authentication.getName(), addressId);
    }
}