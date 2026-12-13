package com.example.ecommerce.service;

import com.example.ecommerce.dto.*;
import com.example.ecommerce.model.*;
import com.example.ecommerce.repository.CartRepository;
import com.example.ecommerce.repository.ProductRepository;
import com.example.ecommerce.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;

@Service
public class CartService {

    private final CartRepository cartRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public CartService(CartRepository cartRepository,
                       ProductRepository productRepository,
                       UserRepository userRepository) {

        this.cartRepository = cartRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    // Get existing cart or create new cart
    private Cart getOrCreateCart(String email) {

        return cartRepository.findByUser_Email(email)
                .orElseGet(() -> {

                    User user = userRepository.findByEmail(email)
                            .orElseThrow(() -> new ResponseStatusException(
                                    HttpStatus.NOT_FOUND,
                                    "User not found"));

                    Cart cart = new Cart();
                    cart.setUser(user);

                    return cartRepository.save(cart);
                });
    }

    // Add Product To Cart
    @Transactional
    public CartResponse addToCart(
            String email, AddToCartRequest request) {

        Cart cart = getOrCreateCart(email);

        Product product = productRepository.findById(
                request.getProductId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Product not found"));

        if (!product.isActive()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Product is not available");
        }

        if (request.getQuantity() > product.getStock()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Requested quantity exceeds available stock");
        }

        CartItem existingItem = cart.getItems()
                .stream()
                .filter(item -> item.getProduct().getProductId()
                        .equals(product.getProductId()))
                .findFirst()
                .orElse(null);

        if (existingItem != null) {

            int newQuantity = existingItem.getQuantity()
                    + request.getQuantity();

            if (newQuantity > product.getStock()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Requested quantity exceeds available stock");
            }

            existingItem.setQuantity(newQuantity);

        } else {

            CartItem cartItem = new CartItem();
            cartItem.setCart(cart);
            cartItem.setProduct(product);
            cartItem.setQuantity(request.getQuantity());

            cart.getItems().add(cartItem);
        }

        cartRepository.save(cart);

        return convertToResponse(cart);
    }

    // Get Customer Cart
    @Transactional
    public CartResponse getCart(String email) {

        Cart cart = getOrCreateCart(email);

        return convertToResponse(cart);
    }

    // Update Cart Item Quantity
    @Transactional
    public CartResponse updateCartItem(
            String email, Long itemId,
            UpdateCartItemRequest request) {

        Cart cart = getOrCreateCart(email);

        CartItem cartItem = cart.getItems()
                .stream()
                .filter(item -> item.getCartItemId().equals(itemId))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Cart item not found"));

        if (request.getQuantity() > cartItem.getProduct().getStock()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Requested quantity exceeds available stock");
        }

        cartItem.setQuantity(request.getQuantity());

        cartRepository.save(cart);

        return convertToResponse(cart);
    }

    // Remove One Item From Cart
    @Transactional
    public CartResponse removeCartItem(String email, Long itemId) {

        Cart cart = getOrCreateCart(email);

        CartItem cartItem = cart.getItems()
                .stream()
                .filter(item -> item.getCartItemId().equals(itemId))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Cart item not found"));

        cart.getItems().remove(cartItem);

        cartRepository.save(cart);

        return convertToResponse(cart);
    }

    // Clear Entire Cart
    @Transactional
    public String clearCart(String email) {

        Cart cart = getOrCreateCart(email);

        cart.getItems().clear();

        cartRepository.save(cart);

        return "Cart cleared successfully";
    }

    // Convert Cart Entity To Response DTO
    private CartResponse convertToResponse(Cart cart) {

        List<CartItemResponse> itemResponses = new ArrayList<>();

        int totalItems = 0;
        double totalAmount = 0;

        for (CartItem item : cart.getItems()) {

            Product product = item.getProduct();

            double subtotal = product.getPrice() * item.getQuantity();

            totalItems += item.getQuantity();
            totalAmount += subtotal;

            CartItemResponse itemResponse = new CartItemResponse(
                    item.getCartItemId(),
                    product.getProductId(),
                    product.getProductName(),
                    product.getImageUrl(),
                    product.getPrice(),
                    item.getQuantity(),
                    subtotal
            );

            itemResponses.add(itemResponse);
        }

        return new CartResponse(
                cart.getCartId(),
                cart.getUser().getUserId(),
                itemResponses,
                totalItems,
                totalAmount
        );
    }
}