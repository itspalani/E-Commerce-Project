
import React, { useEffect, useState } from "react";

import { useAuth } from "../context/AuthContext";
import api from "../api/api";

import CustomerProducts from "./CustomerProducts";
import CustomerCategories from "./CustomerCategories";
import CustomerCart from "./CustomerCart";
import CustomerWishlist from "./CustomerWishlist";
import CustomerOrders from "./CustomerOrders";
import CustomerPayments from "./CustomerPayments";
import CustomerAddresses from "./CustomerAddresses";
import CustomerShipments from "./CustomerShipments";
import CustomerReturns from "./CustomerReturns";
import CustomerRefunds from "./CustomerRefunds";
import CustomerReviews from "./CustomerReviews";

import "./CustomerDashboard.css";

function CustomerDashboard() {

    const { user, logout } = useAuth();

    const [activePage, setActivePage] = useState("Dashboard");
    const [mobileMenu, setMobileMenu] = useState(false);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [dashboardData, setDashboardData] = useState({
        products: [],
        categories: [],
        orders: [],
        payments: [],
        returns: [],
        refunds: [],
        shipments: [],
        reviews: [],
        cart: {},
        wishlist: {},
        addresses: []
    });

    useEffect(() => {
        loadDashboard();
    }, []);

    // Load Customer Dashboard Data
    const loadDashboard = async () => {

        setLoading(true);
        setError("");

        const endpoints = [
            { key: "products", url: "/api/products" },
            { key: "categories", url: "/api/categories" },
            { key: "orders", url: "/api/orders" },
            { key: "payments", url: "/api/payments/my" },
            { key: "returns", url: "/api/returns/my" },
            { key: "refunds", url: "/api/refunds/my" },
            { key: "shipments", url: "/api/shipments/my" },
            { key: "reviews", url: "/api/reviews/my" },
            { key: "cart", url: "/api/cart" },
            { key: "wishlist", url: "/api/wishlist" },
            { key: "addresses", url: "/api/addresses" }
        ];

        try {

            const results = await Promise.allSettled(
                endpoints.map(item => api.get(item.url))
            );

            const updatedData = {
                products: [],
                categories: [],
                orders: [],
                payments: [],
                returns: [],
                refunds: [],
                shipments: [],
                reviews: [],
                cart: {},
                wishlist: {},
                addresses: []
            };

            let failedCount = 0;

            results.forEach((result, index) => {

                const key = endpoints[index].key;

                if (result.status === "fulfilled") {

                    updatedData[key] = result.value.data ?? updatedData[key];

                } else {

                    failedCount++;
                    console.error(
                        `${key} loading failed:`,
                        result.reason
                    );

                }

            });

            setDashboardData(updatedData);

            if (failedCount > 0) {
                setError(
                    "Some dashboard information could not be loaded. Please check your backend APIs."
                );
            }

        } catch (err) {

            console.error("Dashboard loading error:", err);
            setError("Unable to load dashboard information.");

        } finally {
            setLoading(false);
        }
    };

    // Safe Array
    const getArray = (value) => {

        if (Array.isArray(value)) {
            return value;
        }

        if (Array.isArray(value?.items)) {
            return value.items;
        }

        return [];
    };

    const products = getArray(dashboardData.products);
    const orders = getArray(dashboardData.orders);
    const payments = getArray(dashboardData.payments);
    const reviews = getArray(dashboardData.reviews);
    const addresses = getArray(dashboardData.addresses);

    const cartItems = dashboardData.cart?.totalItems ??
        getArray(dashboardData.cart?.items).reduce(
            (total, item) => total + Number(item.quantity || 0),
            0
        );

    const wishlistItems = dashboardData.wishlist?.totalItems ??
        getArray(dashboardData.wishlist?.items).length;

    const successfulPayments = payments.filter(
        payment => payment.paymentStatus === "SUCCESS"
    );

    const totalPaid = successfulPayments.reduce(
        (total, payment) => total + Number(payment.amount || 0),
        0
    );

    // Sidebar Menu
    const menuGroups = [
        {
            title: "MAIN MENU",
            items: [
                { name: "Dashboard", icon: "▦" },
                { name: "Products", icon: "▣" },
                { name: "Categories", icon: "▤" }
            ]
        },
        {
            title: "MY SHOPPING",
            items: [
                { name: "My Cart", icon: "🛒" },
                { name: "My Wishlist", icon: "♡" },
                { name: "My Orders", icon: "▧" },
                { name: "My Payments", icon: "₹" }
            ]
        },
        {
            title: "MY ACCOUNT",
            items: [
                { name: "My Addresses", icon: "⌖" },
                { name: "My Shipments", icon: "▣" },
                { name: "My Returns", icon: "↩" },
                { name: "My Refunds", icon: "₹" },
                { name: "My Reviews", icon: "★" }
            ]
        }
    ];

    const changePage = (page) => {
        setActivePage(page);
        setMobileMenu(false);
    };

    // Dashboard Content
    const renderDashboard = () => {

        if (loading) {
            return (
                <div className="customer-loading">
                    Loading dashboard...
                </div>
            );
        }

        return (
            <>
                {error && (
                    <div className="customer-warning">
                        {error}
                    </div>
                )}

                {/* Welcome Banner */}
                <div className="customer-welcome">

                    <div>
                        <span>CUSTOMER DASHBOARD</span>

                        <h2>
                            Welcome Back, {user?.fullName || "Customer"}!
                        </h2>

                        <p>
                            Explore products, manage your orders and enjoy
                            shopping with us.
                        </p>

                        <button
                            onClick={() => changePage("Products")}
                        >
                            Explore Products →
                        </button>
                    </div>

                    <div className="customer-welcome-art">
                        <div>SHOP</div>
                        <span>🛍️</span>
                    </div>

                </div>

                {/* Statistics */}
                <div className="customer-section-title">

                    <div>
                        <span>YOUR ACCOUNT</span>
                        <h2>Shopping Overview</h2>
                    </div>

                    <button onClick={loadDashboard}>
                        ↻ Refresh
                    </button>

                </div>

                <div className="customer-stats-grid">

                    <div className="customer-stat-card">
                        <div className="customer-stat-icon purple">
                            🛍️
                        </div>
                        <p>Available Products</p>
                        <h3>{products.length}</h3>
                    </div>

                    <div className="customer-stat-card">
                        <div className="customer-stat-icon blue">
                            📦
                        </div>
                        <p>My Orders</p>
                        <h3>{orders.length}</h3>
                    </div>

                    <div className="customer-stat-card">
                        <div className="customer-stat-icon orange">
                            🛒
                        </div>
                        <p>Cart Items</p>
                        <h3>{cartItems}</h3>
                    </div>

                    <div className="customer-stat-card">
                        <div className="customer-stat-icon pink">
                            ♡
                        </div>
                        <p>Wishlist Items</p>
                        <h3>{wishlistItems}</h3>
                    </div>

                    <div className="customer-stat-card">
                        <div className="customer-stat-icon green">
                            ₹
                        </div>
                        <p>Total Successful Payments</p>
                        <h3>₹{totalPaid.toFixed(2)}</h3>
                    </div>

                    <div className="customer-stat-card">
                        <div className="customer-stat-icon teal">
                            ★
                        </div>
                        <p>My Reviews</p>
                        <h3>{reviews.length}</h3>
                    </div>

                </div>

                {/* Bottom Panels */}
                <div className="customer-bottom-grid">

                    {/* Recent Orders */}
                    <div className="customer-panel">

                        <div className="customer-panel-heading">
                            <h3>Recent Orders</h3>

                            <button
                                onClick={() => changePage("My Orders")}
                            >
                                View All
                            </button>
                        </div>

                        <div className="customer-table-scroll">

                            <table className="customer-table">

                                <thead>
                                    <tr>
                                        <th>Order Number</th>
                                        <th>Amount</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {orders.length === 0 ? (

                                        <tr>
                                            <td colSpan="3">
                                                <div className="customer-empty">
                                                    No orders found
                                                </div>
                                            </td>
                                        </tr>

                                    ) : (

                                        orders.slice(0, 5).map(order => (

                                            <tr key={order.orderId}>
                                                <td>
                                                    {order.orderNumber || `#${order.orderId}`}
                                                </td>

                                                <td>
                                                    ₹{Number(order.totalAmount || 0).toFixed(2)}
                                                </td>

                                                <td>
                                                    <span className="customer-status">
                                                        {order.status || "N/A"}
                                                    </span>
                                                </td>
                                            </tr>

                                        ))

                                    )}

                                </tbody>

                            </table>

                        </div>

                    </div>

                    {/* Quick Links */}
                    <div className="customer-panel">

                        <div className="customer-panel-heading">
                            <h3>Quick Actions</h3>
                        </div>

                        <div className="customer-quick-links">

                            <button onClick={() => changePage("Products")}>
                                <span>🛍️</span>
                                Browse Products
                                <b>→</b>
                            </button>

                            <button onClick={() => changePage("My Cart")}>
                                <span>🛒</span>
                                View My Cart
                                <b>→</b>
                            </button>

                            <button onClick={() => changePage("My Orders")}>
                                <span>📦</span>
                                Track My Orders
                                <b>→</b>
                            </button>

                            <button onClick={() => changePage("My Addresses")}>
                                <span>📍</span>
                                Manage Addresses
                                <b>→</b>
                            </button>

                        </div>

                    </div>

                </div>
            </>
        );
    };

    // Other Pages Placeholder
    const renderPlaceholder = () => {

        const pageIcons = {
            "Categories": "▤",
            "My Cart": "🛒",
            "My Wishlist": "♡",
            "My Orders": "📦",
            "My Payments": "₹",
            "My Addresses": "📍",
            "My Shipments": "🚚",
            "My Returns": "↩",
            "My Refunds": "₹",
            "My Reviews": "★"
        };

        return (
            <div className="customer-coming-soon">

                <div>
                    {pageIcons[activePage] || "▦"}
                </div>

                <h2>{activePage}</h2>

                <p>
                    This page will be connected in the next step.
                </p>

                <button
                    onClick={() => changePage("Dashboard")}
                >
                    Back to Dashboard
                </button>

            </div>
        );
    };

    // Page Renderer
    const renderPage = () => {

        switch (activePage) {

            case "Dashboard":
                return renderDashboard();

            case "Products":
                return <CustomerProducts />;

            case "Categories":
                return <CustomerCategories />;

            case "My Cart":
                return <CustomerCart />;

            case "My Wishlist":
                return <CustomerWishlist />;

            case "My Orders":
                return <CustomerOrders />;

            case "My Payments":
                return <CustomerPayments />;

            case "My Addresses":
                return <CustomerAddresses />;

            case "My Shipments":
                return <CustomerShipments />;
            case "My Returns":
                return <CustomerReturns />;

            case "My Refunds":
                return <CustomerRefunds />;

            case "My Reviews":
                return <CustomerReviews />;
            default:
                return renderPlaceholder();
        }
    };

    return (

        <div className="customer-dashboard">

            {/* Mobile Overlay */}
            {mobileMenu && (
                <div
                    className="customer-overlay"
                    onClick={() => setMobileMenu(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`customer-sidebar ${mobileMenu ? "customer-sidebar-open" : ""
                }`}>

                <div className="customer-brand">

                    <div className="customer-brand-logo">
                        S
                    </div>

                    <div>
                        <h2>ShopEase</h2>
                        <span>CUSTOMER PORTAL</span>
                    </div>

                    <button
                        className="customer-close-menu"
                        onClick={() => setMobileMenu(false)}
                    >
                        ×
                    </button>

                </div>

                {/* Profile */}
                <div className="customer-profile">

                    <div className="customer-avatar">
                        {(user?.fullName || "C").charAt(0).toUpperCase()}
                    </div>

                    <div>
                        <strong>
                            {user?.fullName || "Customer"}
                        </strong>

                        <span>Customer Account</span>
                    </div>

                </div>

                {/* Navigation */}
                <nav className="customer-navigation">

                    {menuGroups.map(group => (

                        <div
                            className="customer-menu-group"
                            key={group.title}
                        >

                            <p>{group.title}</p>

                            {group.items.map(item => (

                                <button
                                    key={item.name}
                                    className={
                                        activePage === item.name
                                            ? "customer-menu-active"
                                            : ""
                                    }
                                    onClick={() => changePage(item.name)}
                                >

                                    <span>{item.icon}</span>
                                    {item.name}

                                </button>

                            ))}

                        </div>

                    ))}

                </nav>

                {/* Sidebar Bottom */}
                <div className="customer-sidebar-bottom">

                    <div className="customer-help">
                        <strong>Need Help?</strong>
                        <span>Contact our support team.</span>
                    </div>

                    <button
                        className="customer-logout"
                        onClick={logout}
                    >
                        ⇥ &nbsp; Logout
                    </button>

                </div>

            </aside>

            {/* Main Area */}
            <main className="customer-main">

                {/* Topbar */}
                <header className="customer-topbar">

                    <div className="customer-top-left">

                        <button
                            className="customer-mobile-menu"
                            onClick={() => setMobileMenu(true)}
                        >
                            ☰
                        </button>

                        <div>
                            <span>Customer Portal / {activePage}</span>
                            <h1>{activePage}</h1>
                        </div>

                    </div>

                    <div className="customer-top-right">

                        <div className="customer-top-avatar">
                            {(user?.fullName || "C").charAt(0).toUpperCase()}
                        </div>

                        <div>
                            <strong>
                                {user?.fullName || "Customer"}
                            </strong>

                            <span>Customer</span>
                        </div>

                    </div>

                </header>

                {/* Content */}
                <section className="customer-content">
                    {renderPage()}
                </section>

                {/* Footer */}
                <footer className="customer-footer">
                    <span>© 2026 ShopEase. All rights reserved.</span>
                    <span>Customer Portal</span>
                </footer>

            </main>

        </div>
    );
}

export default CustomerDashboard;
