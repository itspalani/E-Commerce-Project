
import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../api/api";

import ProductManagement from "./ProductManagement";
import CategoryManagement from "./CategoryManagement";
import OrderManagement from "./OrderManagement";
import PaymentManagement from "./PaymentManagement";
import CouponManagement from "./CouponManagement";
import ShipmentManagement from "./ShipmentManagement";
import ReturnManagement from "./ReturnManagement";
import ReviewManagement from "./ReviewManagement";

import "./AdminDashboard.css";

const menuGroups = [
    {
        title: "OVERVIEW",
        items: [
            { name: "Dashboard", icon: "⌂" }
        ]
    },
    {
        title: "PRODUCT MANAGEMENT",
        items: [
            { name: "Products", icon: "▣" },
            { name: "Categories", icon: "▦" }
        ]
    },
    {
        title: "SALES MANAGEMENT",
        items: [
            { name: "Orders", icon: "▤" },
            { name: "Payments", icon: "₹" },
            { name: "Coupons", icon: "%" }
        ]
    },
    {
        title: "ORDER OPERATIONS",
        items: [
            { name: "Shipments", icon: "♧" },
            { name: "Returns", icon: "↩" },
            { name: "Reviews", icon: "☆" }
        ]
    }
];

function AdminDashboard() {

    const { user, logout } = useAuth();

    const [activePage, setActivePage] = useState("Dashboard");
    const [mobileMenu, setMobileMenu] = useState(false);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

    const [dashboard, setDashboard] = useState({
        products: [],
        categories: [],
        orders: [],
        payments: [],
        coupons: [],
        shipments: [],
        returns: [],
        reviews: []
    });

    const adminName =
        user?.fullName || user?.name || "Administrator";

    const loadDashboard = async () => {

        setError("");
        setRefreshing(true);

        const requests = [
            { key: "products", url: "/api/products" },
            { key: "categories", url: "/api/categories" },
            { key: "orders", url: "/api/admin/orders" },
            { key: "payments", url: "/api/admin/payments" },
            { key: "coupons", url: "/api/admin/coupons" },
            { key: "shipments", url: "/api/admin/shipments" },
            { key: "returns", url: "/api/admin/returns" },
            { key: "reviews", url: "/api/admin/reviews" }
        ];

        try {

            const results = await Promise.allSettled(
                requests.map(item => api.get(item.url))
            );

            const newData = {
                products: [],
                categories: [],
                orders: [],
                payments: [],
                coupons: [],
                shipments: [],
                returns: [],
                reviews: []
            };

            const failed = [];

            results.forEach((result, index) => {

                const key = requests[index].key;

                if (result.status === "fulfilled") {

                    const data = result.value.data;

                    newData[key] = Array.isArray(data) ? data : [];

                } else {
                    failed.push(key);
                }
            });

            setDashboard(newData);

            if (failed.length > 0) {
                setError(
                    "Some dashboard data could not load: " +
                    failed.join(", ")
                );
            }

        } catch (err) {

            setError("Unable to load dashboard information.");

        } finally {

            setLoading(false);
            setRefreshing(false);

        }
    };

    useEffect(() => {
        loadDashboard();
    }, []);

    const totalRevenue = dashboard.payments
        .filter(payment => payment.paymentStatus === "SUCCESS")
        .reduce(
            (total, payment) =>
                total + Number(payment.amount || 0),
            0
        );

    const pendingOrders = dashboard.orders.filter(
        order =>
            order.status === "PLACED" ||
            order.status === "CONFIRMED"
    ).length;

    const pendingReturns = dashboard.returns.filter(
        item => item.status === "REQUESTED"
    ).length;

    const activeCoupons = dashboard.coupons.filter(
        coupon => coupon.active === true
    ).length;

    const formatCurrency = amount => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0
        }).format(Number(amount) || 0);
    };

    const formatDate = date => {

        if (!date) return "-";

        const value = new Date(date);

        if (Number.isNaN(value.getTime())) return "-";

        return value.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    const getStatusClass = status => {
        return String(status || "unknown")
            .toLowerCase()
            .replaceAll("_", "-");
    };

    const recentOrders = [...dashboard.orders]
        .sort((a, b) =>
            new Date(b.createdAt || 0) -
            new Date(a.createdAt || 0)
        )
        .slice(0, 6);

    const stats = [
        {
            title: "Total Products",
            value: dashboard.products.length,
            icon: "▣",
            color: "purple",
            description: "Products in your store"
        },
        {
            title: "Total Categories",
            value: dashboard.categories.length,
            icon: "▦",
            color: "blue",
            description: "Available categories"
        },
        {
            title: "Total Reviews",
            value: dashboard.reviews.length,
            icon: "☆",
            color: "teal",
            description: "Customer product reviews"
        },
        {
            title: "Total Orders",
            value: dashboard.orders.length,
            icon: "▤",
            color: "orange",
            description: "Customer orders"
        },
        {
            title: "Total Revenue",
            value: formatCurrency(totalRevenue),
            icon: "₹",
            color: "green",
            description: "Successful payments"
        },
        {
            title: "Pending Orders",
            value: pendingOrders,
            icon: "◷",
            color: "pink",
            description: "Awaiting processing"
        }
    ];

    const handleLogout = () => {
        logout();
        window.location.href = "/login";
    };

    const handleMenuClick = page => {
        setActivePage(page);
        setMobileMenu(false);
        setError("");
    };

    const renderPage = () => {

        switch (activePage) {

            case "Products":
                return <ProductManagement />;

            case "Categories":
                return <CategoryManagement />;

            case "Orders":
                return <OrderManagement />;

            case "Payments":
                return <PaymentManagement />;

            case "Coupons":
                return <CouponManagement />;

            case "Shipments":
                return <ShipmentManagement />;

            case "Returns":
                return <ReturnManagement />;

            case "Reviews":
                return <ReviewManagement />;

            default:
                return null;
        }
    };

    return (

        <div className="admin-dashboard">

            <aside className={`admin-sidebar ${
                mobileMenu ? "admin-sidebar-open" : ""
            }`}>

                <div className="admin-brand">

                    <div className="admin-brand-logo">E</div>

                    <div>
                        <h2>Elevora</h2>
                        <span>COMMERCE ADMIN</span>
                    </div>

                    <button
                        className="admin-close-menu"
                        onClick={() => setMobileMenu(false)}
                    >
                        ×
                    </button>

                </div>

                <div className="admin-sidebar-user">

                    <div className="admin-avatar">
                        {adminName.charAt(0).toUpperCase()}
                    </div>

                    <div className="admin-user-info">
                        <strong>{adminName}</strong>
                        <span>Super Admin</span>
                    </div>

                    <span className="admin-online"></span>

                </div>

                <nav className="admin-navigation">

                    {menuGroups.map(group => (

                        <div
                            className="admin-menu-group"
                            key={group.title}
                        >

                            <p className="admin-menu-heading">
                                {group.title}
                            </p>

                            {group.items.map(item => (

                                <button
                                    type="button"
                                    key={item.name}
                                    className={`admin-menu-item ${
                                        activePage === item.name
                                            ? "admin-menu-active"
                                            : ""
                                    }`}
                                    onClick={() =>
                                        handleMenuClick(item.name)
                                    }
                                >

                                    <span className="admin-menu-icon">
                                        {item.icon}
                                    </span>

                                    <span>{item.name}</span>

                                    {item.name === "Returns" &&
                                        pendingReturns > 0 && (
                                            <span className="admin-menu-count">
                                                {pendingReturns}
                                            </span>
                                        )}

                                </button>

                            ))}

                        </div>

                    ))}

                </nav>

                <div className="admin-sidebar-bottom">

                    <div className="admin-help-box">
                        <div className="admin-help-icon">✦</div>
                        <strong>Manage your business</strong>
                        <span>Your store, your control.</span>
                    </div>

                    <button
                        type="button"
                        className="admin-logout"
                        onClick={handleLogout}
                    >
                        <span>⇥</span>
                        Logout
                    </button>

                </div>

            </aside>

            {mobileMenu && (
                <div
                    className="admin-overlay"
                    onClick={() => setMobileMenu(false)}
                />
            )}

            <main className="admin-main">

                <header className="admin-topbar">

                    <div className="admin-topbar-left">

                        <button
                            className="admin-mobile-menu"
                            onClick={() => setMobileMenu(true)}
                        >
                            ☰
                        </button>

                        <div>
                            <p className="admin-breadcrumb">
                                Dashboard / {activePage}
                            </p>

                            <h1>{activePage}</h1>
                        </div>

                    </div>

                    <div className="admin-topbar-right">

                        <button
                            className="admin-refresh-btn"
                            onClick={loadDashboard}
                            disabled={refreshing}
                        >
                            <span>⟳</span>
                            {refreshing ? "Loading..." : "Refresh"}
                        </button>

                        <div className="admin-top-divider"></div>

                        <div className="admin-top-user">

                            <div className="admin-top-avatar">
                                {adminName.charAt(0).toUpperCase()}
                            </div>

                            <div>
                                <strong>{adminName}</strong>
                                <span>Administrator</span>
                            </div>

                        </div>

                    </div>

                </header>

                <div className="admin-content">

                    {error && (
                        <div className="admin-warning">
                            {error}
                        </div>
                    )}

                    {activePage === "Dashboard" ? (

                        <>

                            <section className="admin-welcome">

                                <div className="admin-welcome-content">

                                    <span className="admin-welcome-tag">
                                        YOUR BUSINESS OVERVIEW
                                    </span>

                                    <h2>
                                        Welcome back, {adminName.split(" ")[0]}!
                                    </h2>

                                    <p>
                                        Here's what's happening with your
                                        E-Commerce store today.
                                    </p>

                                    <button
                                        onClick={() =>
                                            handleMenuClick("Products")
                                        }
                                    >
                                        Explore Products <span>→</span>
                                    </button>

                                </div>

                                <div className="admin-welcome-art">
                                    <div className="admin-art-circle"></div>
                                    <div className="admin-art-circle-two"></div>
                                    <div className="admin-art-card">E</div>
                                    <div className="admin-art-star">✦</div>
                                </div>

                            </section>

                            <div className="admin-section-heading">

                                <div>
                                    <span>STORE PERFORMANCE</span>
                                    <h2>Business Overview</h2>
                                </div>

                                <div className="admin-live-status">
                                    <span></span>
                                    Live Data
                                </div>

                            </div>

                            {loading ? (

                                <div className="admin-loading">
                                    <div className="admin-spinner"></div>
                                    Loading Dashboard...
                                </div>

                            ) : (

                                <section className="admin-stats-grid">

                                    {stats.map(stat => (

                                        <div
                                            className="admin-stat-card"
                                            key={stat.title}
                                        >

                                            <div className="admin-stat-top">
                                                <div className={`admin-stat-icon ${stat.color}`}>
                                                    {stat.icon}
                                                </div>
                                                <span>•••</span>
                                            </div>

                                            <p>{stat.title}</p>
                                            <h3>{stat.value}</h3>
                                            <small>{stat.description}</small>

                                        </div>

                                    ))}

                                </section>

                            )}

                            <section className="admin-lower-grid">

                                <div className="admin-panel admin-orders-panel">

                                    <div className="admin-panel-heading">

                                        <div>
                                            <span>RECENT ACTIVITY</span>
                                            <h2>Recent Orders</h2>
                                        </div>

                                        <button
                                            onClick={() =>
                                                handleMenuClick("Orders")
                                            }
                                        >
                                            View All →
                                        </button>

                                    </div>

                                    {loading ? (

                                        <div className="admin-empty">
                                            Loading orders...
                                        </div>

                                    ) : recentOrders.length === 0 ? (

                                        <div className="admin-empty">
                                            <span>▤</span>
                                            <strong>No orders found</strong>
                                            <p>
                                                Customer orders will appear here.
                                            </p>
                                        </div>

                                    ) : (

                                        <div className="admin-table-scroll">

                                            <table className="admin-table">

                                                <thead>
                                                    <tr>
                                                        <th>ORDER ID</th>
                                                        <th>CUSTOMER</th>
                                                        <th>DATE</th>
                                                        <th>AMOUNT</th>
                                                        <th>STATUS</th>
                                                    </tr>
                                                </thead>

                                                <tbody>

                                                    {recentOrders.map(order => (

                                                        <tr key={order.orderId}>

                                                            <td>
                                                                <strong>
                                                                    {order.orderNumber ||
                                                                        `#${order.orderId}`}
                                                                </strong>
                                                            </td>

                                                            <td>
                                                                {order.customerName || "Customer"}
                                                            </td>

                                                            <td>
                                                                {formatDate(order.createdAt)}
                                                            </td>

                                                            <td className="admin-table-amount">
                                                                {formatCurrency(order.totalAmount)}
                                                            </td>

                                                            <td>
                                                                <span className={`admin-status ${getStatusClass(order.status)}`}>
                                                                    {order.status}
                                                                </span>
                                                            </td>

                                                        </tr>

                                                    ))}

                                                </tbody>

                                            </table>

                                        </div>

                                    )}

                                </div>

                                <div className="admin-panel admin-summary-panel">

                                    <div className="admin-panel-heading">
                                        <div>
                                            <span>STORE ACTIVITY</span>
                                            <h2>Quick Summary</h2>
                                        </div>
                                    </div>

                                    <div className="admin-summary-list">

                                        <div className="admin-summary-item">
                                            <div className="summary-purple">%</div>
                                            <div>
                                                <strong>Active Coupons</strong>
                                                <span>Available offers</span>
                                            </div>
                                            <b>{activeCoupons}</b>
                                        </div>

                                        <div className="admin-summary-item">
                                            <div className="summary-teal">♧</div>
                                            <div>
                                                <strong>Shipments</strong>
                                                <span>Total shipments</span>
                                            </div>
                                            <b>{dashboard.shipments.length}</b>
                                        </div>

                                        <div className="admin-summary-item">
                                            <div className="summary-orange">☆</div>
                                            <div>
                                                <strong>Reviews</strong>
                                                <span>Customer feedback</span>
                                            </div>
                                            <b>{dashboard.reviews.length}</b>
                                        </div>

                                        <div className="admin-summary-item">
                                            <div className="summary-pink">↩</div>
                                            <div>
                                                <strong>Pending Returns</strong>
                                                <span>Awaiting review</span>
                                            </div>
                                            <b>{pendingReturns}</b>
                                        </div>

                                    </div>

                                </div>

                            </section>

                            <footer className="admin-footer">
                                <span>© 2026 Elevora Commerce</span>
                                <span>Admin Dashboard</span>
                            </footer>

                        </>

                    ) : (

                        renderPage()

                    )}

                </div>

            </main>

        </div>
    );
}

export default AdminDashboard;
