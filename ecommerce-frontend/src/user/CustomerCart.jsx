
import React, { useEffect, useState } from "react";
import api from "../api/api";
import "./CustomerCart.css";

function CustomerCart() {
    const [cart, setCart] = useState({
        items: [],
        totalItems: 0,
        totalAmount: 0
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    useEffect(() => {
        loadCart();
    }, []);

    // GET /api/cart
    const loadCart = async () => {
        try {
            setLoading(true);

            const response = await api.get("/api/cart");

            setCart(response.data);
            setError("");
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to load cart"
            );
        } finally {
            setLoading(false);
        }
    };

    // PUT /api/cart/items/{itemId}
    const updateQuantity = async (item, quantity) => {
        if (quantity < 1) return;

        try {
            const response = await api.put(
                `/api/cart/items/${item.cartItemId}`,
                { quantity }
            );

            setCart(response.data);
            setMessage("Cart quantity updated successfully");
            setError("");
        } catch (err) {
            setError(
                err.response?.data?.message || "Quantity update failed"
            );
        }
    };

    // DELETE /api/cart/items/{itemId}
    const removeItem = async (cartItemId) => {
        if (!window.confirm("Remove this product from cart?")) {
            return;
        }

        try {
            const response = await api.delete(
                `/api/cart/items/${cartItemId}`
            );

            setCart(response.data);
            setMessage("Product removed from cart successfully");
            setError("");
        } catch (err) {
            setError(
                err.response?.data?.message || "Product removal failed"
            );
        }
    };

    // DELETE /api/cart
    const clearCart = async () => {
        if (!window.confirm("Are you sure you want to clear your cart?")) {
            return;
        }

        try {
            await api.delete("/api/cart");

            setCart({
                items: [],
                totalItems: 0,
                totalAmount: 0
            });

            setMessage("Cart cleared successfully");
            setError("");
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to clear cart"
            );
        }
    };

    if (loading) {
        return (
            <div className="customer-cart">
                <p>Loading cart...</p>
            </div>
        );
    }

    const items = cart?.items || [];

    return (
        <div className="customer-cart">

            <div className="customer-cart-header">
                <div>
                    <h2>My Shopping Cart</h2>
                    <p>Manage your selected products</p>
                </div>

                {items.length > 0 && (
                    <button
                        className="cart-clear-btn"
                        onClick={clearCart}
                    >
                        Clear Cart
                    </button>
                )}
            </div>

            {message && (
                <div className="cart-success">{message}</div>
            )}

            {error && (
                <div className="cart-error">{error}</div>
            )}

            {items.length === 0 ? (
                <div className="cart-empty">
                    <div className="cart-empty-icon">🛒</div>
                    <h3>Your Cart is Empty</h3>
                    <p>Add products to your cart to see them here.</p>
                </div>
            ) : (
                <>
                    <div className="cart-table-wrapper">
                        <table className="cart-table">
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>Price</th>
                                    <th>Quantity</th>
                                    <th>Subtotal</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {items.map((item) => (
                                    <tr key={item.cartItemId}>
                                        <td>
                                            <div className="cart-product">
                                                {item.imageUrl ? (
                                                    <img
                                                        src={item.imageUrl}
                                                        alt={item.productName}
                                                    />
                                                ) : (
                                                    <div className="cart-no-image">
                                                        📦
                                                    </div>
                                                )}

                                                <span>{item.productName}</span>
                                            </div>
                                        </td>

                                        <td>
                                            ₹{Number(item.price || 0).toFixed(2)}
                                        </td>

                                        <td>
                                            <div className="cart-quantity">
                                                <button
                                                    onClick={() =>
                                                        updateQuantity(
                                                            item,
                                                            item.quantity - 1
                                                        )
                                                    }
                                                    disabled={item.quantity <= 1}
                                                >
                                                    −
                                                </button>

                                                <span>{item.quantity}</span>

                                                <button
                                                    onClick={() =>
                                                        updateQuantity(
                                                            item,
                                                            item.quantity + 1
                                                        )
                                                    }
                                                >
                                                    +
                                                </button>
                                            </div>
                                        </td>

                                        <td>
                                            ₹{Number(item.subtotal || 0).toFixed(2)}
                                        </td>

                                        <td>
                                            <button
                                                className="cart-remove-btn"
                                                onClick={() =>
                                                    removeItem(item.cartItemId)
                                                }
                                            >
                                                Remove
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="cart-summary">
                        <h3>Cart Summary</h3>

                        <div>
                            <span>Total Items</span>
                            <strong>{cart.totalItems}</strong>
                        </div>

                        <div className="cart-total">
                            <span>Total Amount</span>
                            <strong>
                                ₹{Number(cart.totalAmount || 0).toFixed(2)}
                            </strong>
                        </div>

                        <button
                            className="cart-checkout-btn"
                            onClick={() =>
                                setMessage(
                                    "Checkout page will be connected next."
                                )
                            }
                        >
                            Proceed to Checkout
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}

export default CustomerCart;
