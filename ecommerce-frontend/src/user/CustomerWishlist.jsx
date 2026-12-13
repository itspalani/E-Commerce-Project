
import React, { useEffect, useState } from "react";
import api from "../api/api";
import "./CustomerWishlist.css";

function CustomerWishlist() {
    const [wishlist, setWishlist] = useState({
        items: [],
        totalItems: 0
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    useEffect(() => {
        loadWishlist();
    }, []);

    // GET /api/wishlist
    const loadWishlist = async () => {
        try {
            setLoading(true);

            const response = await api.get("/api/wishlist");

            setWishlist(response.data);
            setError("");
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to load wishlist"
            );
        } finally {
            setLoading(false);
        }
    };

    // DELETE /api/wishlist/items/{itemId}
    const removeWishlist = async (item) => {
        if (!window.confirm("Remove this product from wishlist?")) {
            return;
        }

        try {
            const response = await api.delete(
                `/api/wishlist/items/${item.wishlistItemId}`
            );

            setWishlist(response.data);
            setMessage("Product removed from wishlist successfully");
            setError("");
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to remove product"
            );
        }
    };

    // POST /api/cart/items
    const addToCart = async (item) => {
        try {
            await api.post("/api/cart/items", {
                productId: item.productId,
                quantity: 1
            });

            setMessage("Product added to cart successfully");
            setError("");
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to add product to cart"
            );
        }
    };

    // DELETE /api/wishlist
    const clearWishlist = async () => {
        if (!window.confirm("Are you sure you want to clear your wishlist?")) {
            return;
        }

        try {
            await api.delete("/api/wishlist");

            setWishlist({
                items: [],
                totalItems: 0
            });

            setMessage("Wishlist cleared successfully");
            setError("");
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to clear wishlist"
            );
        }
    };

    if (loading) {
        return (
            <div className="customer-wishlist">
                <p>Loading wishlist...</p>
            </div>
        );
    }

    const items = wishlist?.items || [];

    return (
        <div className="customer-wishlist">

            <div className="wishlist-header">
                <div>
                    <h2>My Wishlist</h2>
                    <p>Your favourite products</p>
                </div>

                <div className="wishlist-header-actions">
                    <span className="wishlist-count">
                        {wishlist.totalItems} Products
                    </span>

                    {items.length > 0 && (
                        <button
                            className="wishlist-clear-btn"
                            onClick={clearWishlist}
                        >
                            Clear Wishlist
                        </button>
                    )}
                </div>
            </div>

            {message && (
                <div className="wishlist-success">{message}</div>
            )}

            {error && (
                <div className="wishlist-error">{error}</div>
            )}

            {items.length === 0 ? (
                <div className="wishlist-empty">
                    <div className="wishlist-empty-icon">❤️</div>
                    <h3>Your Wishlist is Empty</h3>
                    <p>Add your favourite products to your wishlist.</p>
                </div>
            ) : (
                <div className="wishlist-grid">

                    {items.map((item) => (
                        <div
                            className="wishlist-card"
                            key={item.wishlistItemId}
                        >
                            <div className="wishlist-image">
                                {item.imageUrl ? (
                                    <img
                                        src={item.imageUrl}
                                        alt={item.productName}
                                    />
                                ) : (
                                    <div className="wishlist-no-image">
                                        📦
                                    </div>
                                )}
                            </div>

                            <div className="wishlist-details">
                                <h3>{item.productName}</h3>

                                <p className="wishlist-description">
                                    {item.description}
                                </p>

                                <p className="wishlist-price">
                                    ₹{Number(item.price || 0).toFixed(2)}
                                </p>

                                <p className="wishlist-stock">
                                    {item.stock > 0
                                        ? `Stock: ${item.stock}`
                                        : "Out of Stock"}
                                </p>

                                <div className="wishlist-actions">
                                    <button
                                        className="wishlist-cart-btn"
                                        onClick={() => addToCart(item)}
                                        disabled={item.stock <= 0}
                                    >
                                        Add to Cart
                                    </button>

                                    <button
                                        className="wishlist-remove-btn"
                                        onClick={() => removeWishlist(item)}
                                    >
                                        Remove
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}

                </div>
            )}
        </div>
    );
}

export default CustomerWishlist;
