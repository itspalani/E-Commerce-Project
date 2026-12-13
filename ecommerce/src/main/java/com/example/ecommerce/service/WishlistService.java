package com.example.ecommerce.service;

import com.example.ecommerce.dto.AddToWishlistRequest;
import com.example.ecommerce.dto.WishlistItemResponse;
import com.example.ecommerce.dto.WishlistResponse;

import com.example.ecommerce.model.Product;
import com.example.ecommerce.model.User;
import com.example.ecommerce.model.Wishlist;
import com.example.ecommerce.model.WishlistItem;

import com.example.ecommerce.repository.ProductRepository;
import com.example.ecommerce.repository.UserRepository;
import com.example.ecommerce.repository.WishlistRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;

@Service
public class WishlistService {

    private final WishlistRepository wishlistRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public WishlistService(
            WishlistRepository wishlistRepository,
            ProductRepository productRepository,
            UserRepository userRepository) {

        this.wishlistRepository = wishlistRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    // Get Existing Wishlist Or Create New Wishlist
    private Wishlist getOrCreateWishlist(String email) {

        return wishlistRepository.findByUser_Email(email)
                .orElseGet(() -> {

                    User user = userRepository.findByEmail(email)
                            .orElseThrow(() ->
                                    new ResponseStatusException(
                                            HttpStatus.NOT_FOUND,
                                            "User not found"));

                    Wishlist wishlist = new Wishlist();
                    wishlist.setUser(user);

                    return wishlistRepository.save(wishlist);
                });
    }

    // Add Product To Wishlist
    @Transactional
    public WishlistResponse addToWishlist(
            String email,
            AddToWishlistRequest request) {

        Wishlist wishlist = getOrCreateWishlist(email);

        Product product = productRepository.findById(
                request.getProductId())
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Product not found"));

        if (!product.isActive()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Product is not available");
        }

        boolean alreadyExists = wishlist.getItems()
                .stream()
                .anyMatch(item ->
                        item.getProduct().getProductId()
                                .equals(product.getProductId()));

        if (alreadyExists) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Product already exists in wishlist");
        }

        WishlistItem item = new WishlistItem();

        item.setWishlist(wishlist);
        item.setProduct(product);

        wishlist.getItems().add(item);

        wishlistRepository.save(wishlist);

        return convertToResponse(wishlist);
    }

    // Get Customer Wishlist
    @Transactional
    public WishlistResponse getWishlist(String email) {

        Wishlist wishlist = getOrCreateWishlist(email);

        return convertToResponse(wishlist);
    }

    // Remove Product From Wishlist
    @Transactional
    public WishlistResponse removeWishlistItem(
            String email,
            Long itemId) {

        Wishlist wishlist = getOrCreateWishlist(email);

        WishlistItem item = wishlist.getItems()
                .stream()
                .filter(wishlistItem ->
                        wishlistItem.getWishlistItemId()
                                .equals(itemId))
                .findFirst()
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Wishlist item not found"));

        wishlist.getItems().remove(item);

        wishlistRepository.save(wishlist);

        return convertToResponse(wishlist);
    }

    // Clear Entire Wishlist
    @Transactional
    public String clearWishlist(String email) {

        Wishlist wishlist = getOrCreateWishlist(email);

        wishlist.getItems().clear();

        wishlistRepository.save(wishlist);

        return "Wishlist cleared successfully";
    }

    // Convert Entity To Response DTO
    private WishlistResponse convertToResponse(
            Wishlist wishlist) {

        List<WishlistItemResponse> responses =
                new ArrayList<>();

        for (WishlistItem item : wishlist.getItems()) {

            Product product = item.getProduct();

            WishlistItemResponse response =
                    new WishlistItemResponse(
                            item.getWishlistItemId(),
                            product.getProductId(),
                            product.getProductName(),
                            product.getDescription(),
                            product.getImageUrl(),
                            product.getPrice(),
                            product.getStock()
                    );

            responses.add(response);
        }

        return new WishlistResponse(
                wishlist.getWishlistId(),
                wishlist.getUser().getUserId(),
                responses,
                responses.size()
        );
    }
}