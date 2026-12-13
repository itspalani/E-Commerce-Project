
import React, { useEffect, useMemo, useState } from "react";
import api from "../api/api";
import "./OrderManagement.css";

const ORDER_STATUSES = [
    "PLACED",
    "CONFIRMED",
    "SHIPPED",
    "DELIVERED",
    "CANCELLED",
    "RETURNED"
];

function OrderManagement() {

    const [orders, setOrders] = useState([]);
    const [selectedOrder, setSelectedOrder] = useState(null);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [newStatus, setNewStatus] = useState("");

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Load all orders
    const loadOrders = async () => {

        setLoading(true);
        setError("");

        try {

            const response = await api.get("/api/admin/orders");

            setOrders(
                Array.isArray(response.data) ? response.data : []
            );

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Unable to load orders."
            );

        } finally {

            setLoading(false);

        }
    };

    useEffect(() => {
        loadOrders();
    }, []);

    // Order statistics
    const totalOrders = orders.length;

    const placedOrders = orders.filter(
        order => order.status === "PLACED"
    ).length;

    const shippedOrders = orders.filter(
        order => order.status === "SHIPPED"
    ).length;

    const deliveredOrders = orders.filter(
        order => order.status === "DELIVERED"
    ).length;

    const cancelledOrders = orders.filter(
        order => order.status === "CANCELLED"
    ).length;

    // Search and filter
    const filteredOrders = useMemo(() => {

        return orders.filter(order => {

            const searchText = search.toLowerCase();

            const matchesSearch =
                String(order.orderNumber || "")
                    .toLowerCase()
                    .includes(searchText) ||
                String(order.customerName || "")
                    .toLowerCase()
                    .includes(searchText) ||
                String(order.userId || "")
                    .toLowerCase()
                    .includes(searchText);

            const matchesStatus =
                statusFilter === "ALL" ||
                order.status === statusFilter;

            return matchesSearch && matchesStatus;

        });

    }, [orders, search, statusFilter]);

    // Currency format
    const formatCurrency = amount => {

        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2
        }).format(Number(amount) || 0);

    };

    // Date format
    const formatDate = date => {

        if (!date) return "-";

        const value = new Date(date);

        if (Number.isNaN(value.getTime())) return "-";

        return value.toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });

    };

    // Status class
    const getStatusClass = status => {

        return String(status || "unknown")
            .toLowerCase()
            .replaceAll("_", "-");

    };

    // Check if order can be updated
    const canUpdateOrder = status => {

        return ![
            "DELIVERED",
            "CANCELLED",
            "RETURNED"
        ].includes(status);

    };

    // Open order details
    const openOrderDetails = async orderId => {

        setError("");
        setSuccess("");

        try {

            const response = await api.get(
                `/api/admin/orders/${orderId}`
            );

            setSelectedOrder(response.data);
            setNewStatus(response.data.status);

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Unable to load order details."
            );

        }
    };

    // Close details
    const closeOrderDetails = () => {

        setSelectedOrder(null);
        setNewStatus("");
    };

    // Update order status
    const handleStatusUpdate = async () => {

        if (!selectedOrder) return;

        if (!newStatus) {
            setError("Please select an order status.");
            return;
        }

        if (newStatus === selectedOrder.status) {
            setError("Please select a different status.");
            return;
        }

        const confirmed = window.confirm(
            `Change order status to ${newStatus}?`
        );

        if (!confirmed) return;

        setUpdating(true);
        setError("");
        setSuccess("");

        try {

            const response = await api.patch(
                `/api/admin/orders/${selectedOrder.orderId}/status`,
                {
                    status: newStatus
                }
            );

            setSelectedOrder(response.data);

            setOrders(previous =>
                previous.map(order =>
                    order.orderId === response.data.orderId
                        ? response.data
                        : order
                )
            );

            setNewStatus(response.data.status);

            setSuccess("Order status updated successfully.");

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Unable to update order status."
            );

        } finally {

            setUpdating(false);

        }
    };

    return (

        <div className="order-management">

            {/* PAGE HEADER */}

            <div className="om-page-header">

                <div>
                    <span className="om-eyebrow">
                        SALES MANAGEMENT
                    </span>

                    <h2>Orders Management</h2>

                    <p>
                        View customer orders and manage order status.
                    </p>
                </div>

                <button
                    className="om-refresh-btn"
                    onClick={loadOrders}
                    disabled={loading}
                >
                    ↻ {loading ? "Loading..." : "Refresh Orders"}
                </button>

            </div>

            {/* ALERTS */}

            {error && (
                <div className="om-alert om-error">
                    <span>!</span>
                    {error}
                    <button onClick={() => setError("")}>×</button>
                </div>
            )}

            {success && (
                <div className="om-alert om-success">
                    <span>✓</span>
                    {success}
                    <button onClick={() => setSuccess("")}>×</button>
                </div>
            )}

            {/* STATISTICS */}

            <div className="om-stats-grid">

                <div className="om-stat-card">
                    <div className="om-stat-icon om-purple">▤</div>
                    <div>
                        <span>Total Orders</span>
                        <h3>{totalOrders}</h3>
                    </div>
                </div>

                <div className="om-stat-card">
                    <div className="om-stat-icon om-orange">◷</div>
                    <div>
                        <span>Placed</span>
                        <h3>{placedOrders}</h3>
                    </div>
                </div>

                <div className="om-stat-card">
                    <div className="om-stat-icon om-blue">♧</div>
                    <div>
                        <span>Shipped</span>
                        <h3>{shippedOrders}</h3>
                    </div>
                </div>

                <div className="om-stat-card">
                    <div className="om-stat-icon om-green">✓</div>
                    <div>
                        <span>Delivered</span>
                        <h3>{deliveredOrders}</h3>
                    </div>
                </div>

                <div className="om-stat-card">
                    <div className="om-stat-icon om-red">×</div>
                    <div>
                        <span>Cancelled</span>
                        <h3>{cancelledOrders}</h3>
                    </div>
                </div>

            </div>

            {/* ORDERS TABLE */}

            <div className="om-table-card">

                <div className="om-table-header">

                    <div>
                        <h3>All Orders</h3>
                        <p>
                            {filteredOrders.length} order(s) found
                        </p>
                    </div>

                    <div className="om-controls">

                        <input
                            type="text"
                            placeholder="Search order, customer or user ID..."
                            value={search}
                            onChange={event =>
                                setSearch(event.target.value)
                            }
                        />

                        <select
                            value={statusFilter}
                            onChange={event =>
                                setStatusFilter(event.target.value)
                            }
                        >
                            <option value="ALL">All Status</option>

                            {ORDER_STATUSES.map(status => (
                                <option key={status} value={status}>
                                    {status}
                                </option>
                            ))}

                        </select>

                    </div>

                </div>

                {loading ? (

                    <div className="om-empty">
                        <div className="om-spinner"></div>
                        <p>Loading orders...</p>
                    </div>

                ) : filteredOrders.length === 0 ? (

                    <div className="om-empty">
                        <div className="om-empty-icon">▤</div>
                        <h3>No orders found</h3>
                        <p>Orders will appear here when customers place them.</p>
                    </div>

                ) : (

                    <div className="om-table-scroll">

                        <table className="om-table">

                            <thead>
                                <tr>
                                    <th>ORDER NUMBER</th>
                                    <th>CUSTOMER</th>
                                    <th>ITEMS</th>
                                    <th>TOTAL AMOUNT</th>
                                    <th>ORDER DATE</th>
                                    <th>STATUS</th>
                                    <th>ACTION</th>
                                </tr>
                            </thead>

                            <tbody>

                                {filteredOrders.map(order => (

                                    <tr key={order.orderId}>

                                        <td>
                                            <strong className="om-order-number">
                                                {order.orderNumber}
                                            </strong>
                                            <span className="om-sub-text">
                                                ID: {order.orderId}
                                            </span>
                                        </td>

                                        <td>
                                            <strong className="om-customer-name">
                                                {order.customerName}
                                            </strong>
                                            <span className="om-sub-text">
                                                User ID: {order.userId}
                                            </span>
                                        </td>

                                        <td>
                                            {order.totalItems ?? order.items?.length ?? 0}
                                        </td>

                                        <td className="om-amount">
                                            {formatCurrency(order.totalAmount)}
                                        </td>

                                        <td>
                                            {formatDate(order.createdAt)}
                                        </td>

                                        <td>
                                            <span className={`om-status ${getStatusClass(order.status)}`}>
                                                {order.status}
                                            </span>
                                        </td>

                                        <td>
                                            <button
                                                className="om-view-btn"
                                                onClick={() =>
                                                    openOrderDetails(order.orderId)
                                                }
                                            >
                                                View Details
                                            </button>
                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

            {/* ORDER DETAILS MODAL */}

            {selectedOrder && (

                <div
                    className="om-modal-overlay"
                    onClick={closeOrderDetails}
                >

                    <div
                        className="om-modal"
                        onClick={event => event.stopPropagation()}
                    >

                        <div className="om-modal-header">

                            <div>
                                <span>ORDER DETAILS</span>
                                <h2>{selectedOrder.orderNumber}</h2>
                            </div>

                            <button onClick={closeOrderDetails}>
                                ×
                            </button>

                        </div>

                        <div className="om-modal-body">

                            {/* CUSTOMER DETAILS */}

                            <div className="om-detail-section">

                                <h3>Customer Information</h3>

                                <div className="om-detail-grid">

                                    <div>
                                        <span>Customer Name</span>
                                        <strong>
                                            {selectedOrder.customerName || "-"}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>User ID</span>
                                        <strong>
                                            {selectedOrder.userId ?? "-"}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Delivery Phone</span>
                                        <strong>
                                            {selectedOrder.deliveryPhone || "-"}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Order Date</span>
                                        <strong>
                                            {formatDate(selectedOrder.createdAt)}
                                        </strong>
                                    </div>

                                    <div className="om-full-width">
                                        <span>Delivery Address</span>
                                        <strong>
                                            {selectedOrder.deliveryAddress || "-"}
                                        </strong>
                                    </div>

                                </div>

                            </div>

                            {/* ORDER ITEMS */}

                            <div className="om-detail-section">

                                <h3>Ordered Products</h3>

                                {selectedOrder.items?.length > 0 ? (

                                    <div className="om-items-list">

                                        {selectedOrder.items.map(item => (

                                            <div
                                                className="om-product-item"
                                                key={item.orderItemId}
                                            >

                                                {item.imageUrl ? (
                                                    <img
                                                        src={item.imageUrl}
                                                        alt={item.productName}
                                                    />
                                                ) : (
                                                    <div className="om-product-placeholder">
                                                        ▣
                                                    </div>
                                                )}

                                                <div className="om-product-info">
                                                    <strong>
                                                        {item.productName}
                                                    </strong>
                                                    <span>
                                                        Product ID: {item.productId}
                                                    </span>
                                                    <span>
                                                        {formatCurrency(item.unitPrice)} × {item.quantity}
                                                    </span>
                                                </div>

                                                <strong className="om-product-subtotal">
                                                    {formatCurrency(item.subtotal)}
                                                </strong>

                                            </div>

                                        ))}

                                    </div>

                                ) : (

                                    <p className="om-no-items">
                                        No product details available.
                                    </p>

                                )}

                            </div>

                            {/* PRICE DETAILS */}

                            <div className="om-detail-section">

                                <h3>Payment Summary</h3>

                                <div className="om-price-row">
                                    <span>Total Items</span>
                                    <strong>
                                        {selectedOrder.totalItems ?? 0}
                                    </strong>
                                </div>

                                <div className="om-price-row">
                                    <span>Coupon Code</span>
                                    <strong>
                                        {selectedOrder.couponCode || "-"}
                                    </strong>
                                </div>

                                <div className="om-price-row">
                                    <span>Discount</span>
                                    <strong>
                                        {formatCurrency(selectedOrder.discountAmount)}
                                    </strong>
                                </div>

                                <div className="om-price-row om-grand-total">
                                    <span>Total Amount</span>
                                    <strong>
                                        {formatCurrency(selectedOrder.totalAmount)}
                                    </strong>
                                </div>

                            </div>

                            {/* STATUS UPDATE */}

                            <div className="om-detail-section">

                                <h3>Order Status</h3>

                                <div className="om-current-status">
                                    <span>Current Status</span>
                                    <span className={`om-status ${getStatusClass(selectedOrder.status)}`}>
                                        {selectedOrder.status}
                                    </span>
                                </div>

                                {canUpdateOrder(selectedOrder.status) ? (

                                    <div className="om-status-update">

                                        <select
                                            value={newStatus}
                                            onChange={event =>
                                                setNewStatus(event.target.value)
                                            }
                                        >

                                            {ORDER_STATUSES.map(status => (
                                                <option
                                                    key={status}
                                                    value={status}
                                                >
                                                    {status}
                                                </option>
                                            ))}

                                        </select>

                                        <button
                                            onClick={handleStatusUpdate}
                                            disabled={
                                                updating ||
                                                newStatus === selectedOrder.status
                                            }
                                        >
                                            {updating
                                                ? "Updating..."
                                                : "Update Status"}
                                        </button>

                                    </div>

                                ) : (

                                    <p className="om-final-status-note">
                                        This order has a final status and cannot
                                        be updated.
                                    </p>

                                )}

                            </div>

                        </div>

                        <div className="om-modal-footer">

                            <button
                                className="om-close-btn"
                                onClick={closeOrderDetails}
                            >
                                Close
                            </button>

                        </div>

                    </div>

                </div>

            )}

        </div>
    );
}

export default OrderManagement;
