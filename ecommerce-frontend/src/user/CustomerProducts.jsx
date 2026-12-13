
import React, { useEffect, useMemo, useState } from "react";
import api from "../api/api";
import "./CustomerProducts.css";

function CustomerProducts() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);

    const [search, setSearch] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("ALL");

    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const [addingCart, setAddingCart] = useState(null);
    const [addingWishlist, setAddingWishlist] = useState(null);

    const [buyNowProduct, setBuyNowProduct] = useState(null);
    const [deliveryAddress, setDeliveryAddress] = useState("");
    const [deliveryPhone, setDeliveryPhone] = useState("");
    const [placingOrder, setPlacingOrder] = useState(false);

    useEffect(() => {
        loadProducts();
    }, []);

    const loadProducts = async () => {
        setLoading(true);
        setError("");

        try {
            const [productResponse, categoryResponse] =
                await Promise.all([
                    api.get("/api/products"),
                    api.get("/api/categories")
                ]);

            setProducts(
                Array.isArray(productResponse.data)
                    ? productResponse.data
                    : []
            );

            setCategories(
                Array.isArray(categoryResponse.data)
                    ? categoryResponse.data.filter(
                        category => category.active
                    )
                    : []
            );
        } catch (err) {
            console.error("Product loading error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load products. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const filteredProducts = useMemo(() => {
        return products.filter(product => {
            const isActive = product.active === true;

            const matchesSearch =
                product.productName
                    ?.toLowerCase()
                    .includes(search.toLowerCase()) ||
                product.description
                    ?.toLowerCase()
                    .includes(search.toLowerCase());

            const matchesCategory =
                selectedCategory === "ALL" ||
                String(product.categoryId) === selectedCategory;

            return isActive && matchesSearch && matchesCategory;
        });
    }, [products, search, selectedCategory]);

    const addToCart = async (product) => {
        setAddingCart(product.productId);
        setMessage("");
        setError("");

        try {
            await api.post("/api/cart/items", {
                productId: product.productId,
                quantity: 1
            });

            setMessage(
                `${product.productName} added to cart successfully.`
            );
        } catch (err) {
            console.error("Add to Cart error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to add product to cart."
            );
        } finally {
            setAddingCart(null);
        }
    };

    const addToWishlist = async (product) => {
        setAddingWishlist(product.productId);
        setMessage("");
        setError("");

        try {
            await api.post("/api/wishlist/items", {
                productId: product.productId
            });

            setMessage(
                `${product.productName} added to wishlist successfully.`
            );
        } catch (err) {
            console.error("Add to Wishlist error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to add product to wishlist."
            );
        } finally {
            setAddingWishlist(null);
        }
    };

    const openBuyNow = (product) => {
        setError("");
        setMessage("");
        setDeliveryAddress("");
        setDeliveryPhone("");
        setBuyNowProduct(product);
    };

    const closeBuyNow = () => {
        if (placingOrder) return;
        setBuyNowProduct(null);
    };

    const loadRazorpayScript = () => {
        return new Promise((resolve) => {
            if (window.Razorpay) {
                resolve(true);
                return;
            }

            const script = document.createElement("script");

            script.src =
                "https://checkout.razorpay.com/v1/checkout.js";

            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);

            document.body.appendChild(script);
        });
    };

    const handleBuyNow = async (e) => {
        e.preventDefault();

        if (!buyNowProduct) return;

        if (!deliveryAddress.trim() || !deliveryPhone.trim()) {
            setError(
                "Please enter delivery address and phone number."
            );
            return;
        }

        if (!/^[0-9]{10}$/.test(deliveryPhone.trim())) {
            setError(
                "Please enter a valid 10 digit phone number."
            );
            return;
        }

        setPlacingOrder(true);
        setError("");
        setMessage("");

        let currentStep = "Create Buy Now Order";

        try {
            /*
             * STEP 1:
             * Backend-ல் POST /api/orders/buy-now/{productId}
             * endpoint இருக்க வேண்டும்.
             *
             * Current uploaded backend ZIP-ல் இந்த endpoint இல்லை.
             * Backend endpoint சேர்த்த பிறகுதான் இது work ஆகும்.
             */

            const orderResponse = await api.post(
                `/api/orders/buy-now/${buyNowProduct.productId}`,
                {
                    deliveryAddress: deliveryAddress.trim(),
                    deliveryPhone: deliveryPhone.trim()
                }
            );

            const order = orderResponse.data;

            if (!order || !order.orderId) {
                throw new Error(
                    "Order ID was not returned by backend."
                );
            }

            /*
             * STEP 2:
             * Backend ZIP-ல் உள்ள correct Razorpay URL.
             */

            currentStep = "Create Razorpay Order";

            const razorpayResponse = await api.post(
                `/api/payments/order/${order.orderId}`
            );

            const razorpayData = razorpayResponse.data;

            if (
                !razorpayData ||
                !razorpayData.keyId ||
                !razorpayData.razorpayOrderId
            ) {
                throw new Error(
                    "Invalid Razorpay order response from backend."
                );
            }

            /*
             * STEP 3:
             * Load Razorpay Checkout.
             */

            currentStep = "Load Razorpay Checkout";

            const scriptLoaded = await loadRazorpayScript();

            if (!scriptLoaded) {
                throw new Error(
                    "Unable to load Razorpay Checkout."
                );
            }

            /*
             * STEP 4:
             * Open Razorpay Checkout.
             */

            const options = {
                key: razorpayData.keyId,
                amount: razorpayData.amount,
                currency: razorpayData.currency,

                name: "Elevora Commerce",

                description:
                    `Order ${razorpayData.orderNumber}`,

                order_id: razorpayData.razorpayOrderId,

                prefill: {
                    name: razorpayData.customerName,
                    email: razorpayData.email,
                    contact: deliveryPhone.trim()
                },

                theme: {
                    color: "#465bd1"
                },

                handler: async function (response) {
                    try {
                        /*
                         * STEP 5:
                         * Backend ZIP-ல் உள்ள correct Verify URL.
                         */

                        const verifyResponse = await api.post(
                            "/api/payments/verify",
                            {
                                razorpayOrderId:
                                    response.razorpay_order_id,

                                razorpayPaymentId:
                                    response.razorpay_payment_id,

                                razorpaySignature:
                                    response.razorpay_signature
                            }
                        );

                        if (
                            verifyResponse.data?.paymentStatus !==
                            "SUCCESS"
                        ) {
                            throw new Error(
                                "Payment was not confirmed by backend."
                            );
                        }

                        setMessage(
                            `Payment successful! Order ${order.orderNumber} confirmed.`
                        );

                        setError("");
                        setBuyNowProduct(null);

                        await loadProducts();

                    } catch (verifyError) {
                        console.error(
                            "Payment verification error:",
                            verifyError
                        );

                        setError(
                            verifyError.response?.data?.message ||
                            verifyError.message ||
                            "Payment verification failed."
                        );
                    }
                },

                modal: {
                    ondismiss: function () {
                        setMessage(
                            "Payment window closed. Your order is still pending payment."
                        );
                    }
                }
            };

            const razorpay = new window.Razorpay(options);

            razorpay.on("payment.failed", function (response) {
                console.error(
                    "Razorpay payment failed:",
                    response.error
                );

                setError(
                    response.error?.description ||
                    "Payment failed. Please try again."
                );
            });

            setBuyNowProduct(null);
            razorpay.open();

        } catch (err) {
            console.error(
                `${currentStep} error:`,
                err
            );

            console.error(
                "Failed Request URL:",
                err.config?.url
            );

            console.error(
                "Server Response:",
                err.response?.data
            );

            setError(
                err.response?.data?.message ||
                err.message ||
                `${currentStep} failed.`
            );

        } finally {
            setPlacingOrder(false);
        }
    };

    return (
        <div className="customer-products">

            <div className="customer-products-header">
                <div>
                    <span className="customer-products-subtitle">
                        CUSTOMER STORE
                    </span>

                    <h2>Explore Products</h2>

                    <p>
                        Discover and shop your favourite products.
                    </p>
                </div>

                <button
                    className="customer-products-refresh"
                    onClick={loadProducts}
                    disabled={loading}
                >
                    ↻ Refresh
                </button>
            </div>

            {message && (
                <div className="customer-products-success">
                    {message}
                </div>
            )}

            {error && (
                <div className="customer-products-error">
                    {error}
                </div>
            )}

            <div className="customer-products-toolbar">

                <div className="customer-products-search">
                    <span>⌕</span>

                    <input
                        type="text"
                        placeholder="Search products..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <select
                    value={selectedCategory}
                    onChange={(e) =>
                        setSelectedCategory(e.target.value)
                    }
                >
                    <option value="ALL">
                        All Categories
                    </option>

                    {categories.map(category => (
                        <option
                            key={category.categoryId}
                            value={String(category.categoryId)}
                        >
                            {category.categoryName}
                        </option>
                    ))}
                </select>

            </div>

            <div className="customer-products-count">
                <div>
                    <h3>Our Products</h3>

                    <span>
                        {filteredProducts.length} products available
                    </span>
                </div>
            </div>

            {loading && (
                <div className="customer-products-empty">
                    <div className="customer-products-loader"></div>
                    <p>Loading products...</p>
                </div>
            )}

            {!loading && !error && (
                <div className="customer-products-grid">

                    {filteredProducts.length === 0 ? (
                        <div className="customer-products-empty">
                            <div>🛍️</div>
                            <h3>No Products Found</h3>
                            <p>
                                Try another product name or category.
                            </p>
                        </div>
                    ) : (
                        filteredProducts.map(product => (
                            <div
                                className="customer-product-card"
                                key={product.productId}
                            >

                                <div className="customer-product-image">

                                    {product.imageUrl ? (
                                        <img
                                            src={product.imageUrl}
                                            alt={product.productName}
                                            onError={(e) => {
                                                e.currentTarget.style.display =
                                                    "none";

                                                e.currentTarget.nextSibling.style.display =
                                                    "grid";
                                            }}
                                        />
                                    ) : null}

                                    <div
                                        className="customer-product-image-fallback"
                                        style={{
                                            display: product.imageUrl
                                                ? "none"
                                                : "grid"
                                        }}
                                    >
                                        🛍️
                                    </div>

                                    <span className={
                                        product.stock > 0
                                            ? "customer-product-stock available"
                                            : "customer-product-stock unavailable"
                                    }>
                                        {product.stock > 0
                                            ? "In Stock"
                                            : "Out of Stock"}
                                    </span>

                                </div>

                                <div className="customer-product-details">

                                    <span className="customer-product-category">
                                        {product.categoryName || "General"}
                                    </span>

                                    <h3>{product.productName}</h3>

                                    <p className="customer-product-description">
                                        {product.description ||
                                            "No description available."}
                                    </p>

                                    <div className="customer-product-price">
                                        ₹{Number(
                                            product.price || 0
                                        ).toFixed(2)}
                                    </div>

                                    <div className="customer-product-stock-text">
                                        {product.stock > 0
                                            ? `${product.stock} items available`
                                            : "Currently unavailable"}
                                    </div>

                                    <div className="customer-product-actions">

                                        <button
                                            className="customer-product-cart-btn"
                                            onClick={() => addToCart(product)}
                                            disabled={
                                                product.stock <= 0 ||
                                                addingCart === product.productId
                                            }
                                        >
                                            {addingCart === product.productId
                                                ? "Adding..."
                                                : "🛒 Add to Cart"}
                                        </button>

                                        <button
                                            className="customer-product-wishlist-btn"
                                            onClick={() =>
                                                addToWishlist(product)
                                            }
                                            disabled={
                                                addingWishlist ===
                                                product.productId
                                            }
                                            title="Add to Wishlist"
                                        >
                                            {addingWishlist === product.productId
                                                ? "..."
                                                : "♡"}
                                        </button>

                                    </div>

                                    <button
                                        className="customer-product-buy-btn"
                                        onClick={() => openBuyNow(product)}
                                        disabled={product.stock <= 0}
                                    >
                                        Buy Now
                                    </button>

                                </div>
                            </div>
                        ))
                    )}

                </div>
            )}

            {/* Delivery Details Modal */}

            {buyNowProduct && (
                <div className="customer-buy-modal-overlay">

                    <div className="customer-buy-modal">

                        <div className="customer-buy-modal-header">

                            <div>
                                <span>CHECKOUT</span>
                                <h3>Delivery Details</h3>
                            </div>

                            <button
                                type="button"
                                onClick={closeBuyNow}
                                disabled={placingOrder}
                            >
                                ×
                            </button>

                        </div>

                        <div className="customer-buy-product">

                            <div>
                                <strong>
                                    {buyNowProduct.productName}
                                </strong>

                                <span>
                                    Quantity: 1
                                </span>
                            </div>

                            <strong>
                                ₹{Number(
                                    buyNowProduct.price || 0
                                ).toFixed(2)}
                            </strong>

                        </div>

                        <form onSubmit={handleBuyNow}>

                            <div className="customer-buy-form-group">

                                <label>
                                    Delivery Address
                                </label>

                                <textarea
                                    rows="3"
                                    value={deliveryAddress}
                                    onChange={(e) =>
                                        setDeliveryAddress(e.target.value)
                                    }
                                    placeholder="Enter your complete delivery address"
                                    required
                                />

                            </div>

                            <div className="customer-buy-form-group">

                                <label>
                                    Delivery Phone Number
                                </label>

                                <input
                                    type="tel"
                                    maxLength="10"
                                    value={deliveryPhone}
                                    onChange={(e) =>
                                        setDeliveryPhone(
                                            e.target.value.replace(/\D/g, "")
                                        )
                                    }
                                    placeholder="Enter 10 digit mobile number"
                                    required
                                />

                            </div>

                            <div className="customer-buy-total">

                                <span>Total Amount</span>

                                <strong>
                                    ₹{Number(
                                        buyNowProduct.price || 0
                                    ).toFixed(2)}
                                </strong>

                            </div>

                            <button
                                type="submit"
                                className="customer-buy-pay-btn"
                                disabled={placingOrder}
                            >
                                {placingOrder
                                    ? "Please wait..."
                                    : "Continue to Razorpay Payment"}
                            </button>

                            <p className="customer-buy-secure-note">
                                Secure payment powered by Razorpay
                            </p>

                        </form>

                    </div>
                </div>
            )}

        </div>
    );
}

export default CustomerProducts;
