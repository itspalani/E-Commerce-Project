
import React, { useEffect, useState } from "react";
import api from "../api/api";
import "./CustomerOrders.css";

function CustomerOrders() {
    const [orders, setOrders] = useState([]);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [detailsLoading, setDetailsLoading] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    useEffect(() => {
        loadOrders();
    }, []);

    // GET /api/orders
    const loadOrders = async () => {
        try {
            setLoading(true);

            const response = await api.get("/api/orders");

            setOrders(Array.isArray(response.data) ? response.data : []);
            setError("");
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to load your orders"
            );
        } finally {
            setLoading(false);
        }
    };

    // GET /api/orders/{orderId}
    const viewOrderDetails = async (orderId) => {
        try {
            setDetailsLoading(true);
            setError("");
            setSelectedOrder(null);

            const response = await api.get(`/api/orders/${orderId}`);

            setSelectedOrder(response.data);
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to load order details"
            );
        } finally {
            setDetailsLoading(false);
        }
    };

    // PATCH /api/orders/{orderId}/cancel
    const cancelOrder = async (order) => {
        const allowedStatuses = ["PLACED", "CONFIRMED"];

        if (!allowedStatuses.includes(order.status)) {
            setError("This order cannot be cancelled.");
            return;
        }

        if (!window.confirm(`Cancel order ${order.orderNumber}?`)) {
            return;
        }

        try {
            const response = await api.patch(
                `/api/orders/${order.orderId}/cancel`
            );

            const updatedOrder = response.data;

            setOrders((previousOrders) =>
                previousOrders.map((item) =>
                    item.orderId === updatedOrder.orderId
                        ? updatedOrder
                        : item
                )
            );

            if (
                selectedOrder &&
                selectedOrder.orderId === updatedOrder.orderId
            ) {
                setSelectedOrder(updatedOrder);
            }

            setMessage("Order cancelled successfully");
            setError("");
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to cancel order"
            );
        }
    };

    const closeDetails = () => {
        setSelectedOrder(null);
    };

    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(date).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    const getStatusClass = (status) => {
        switch (status) {
            case "PLACED":
                return "order-status-placed";
            case "CONFIRMED":
                return "order-status-confirmed";
            case "SHIPPED":
                return "order-status-shipped";
            case "DELIVERED":
                return "order-status-delivered";
            case "CANCELLED":
                return "order-status-cancelled";
            case "RETURNED":
                return "order-status-returned";
            default:
                return "";
        }
    };

    if (loading) {
        return (
            <div className="customer-orders">
                <p>Loading your orders...</p>
            </div>
        );
    }

    return (
        <div className="customer-orders">

            <div className="orders-header">
                <div>
                    <h2>My Orders</h2>
                    <p>View and manage your orders</p>
                </div>

                <button
                    className="orders-refresh-btn"
                    onClick={loadOrders}
                >
                    ↻ Refresh
                </button>
            </div>

            {message && (
                <div className="orders-success">
                    {message}
                </div>
            )}

            {error && (
                <div className="orders-error">
                    {error}
                </div>
            )}

            <div className="orders-summary">
                <div className="orders-summary-card">
                    <span>Total Orders</span>
                    <strong>{orders.length}</strong>
                </div>

                <div className="orders-summary-card">
                    <span>Delivered</span>
                    <strong>
                        {orders.filter(
                            (order) => order.status === "DELIVERED"
                        ).length}
                    </strong>
                </div>

                <div className="orders-summary-card">
                    <span>Cancelled</span>
                    <strong>
                        {orders.filter(
                            (order) => order.status === "CANCELLED"
                        ).length}
                    </strong>
                </div>
            </div>

            {orders.length === 0 ? (
                <div className="orders-empty">
                    <div className="orders-empty-icon">📦</div>
                    <h3>No Orders Found</h3>
                    <p>Your placed orders will appear here.</p>
                </div>
            ) : (
                <div className="orders-table-wrapper">
                    <table className="orders-table">
                        <thead>
                            <tr>
                                <th>Order Number</th>
                                <th>Order Date</th>
                                <th>Items</th>
                                <th>Total Amount</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {orders.map((order) => (
                                <tr key={order.orderId}>
                                    <td className="order-number">
                                        {order.orderNumber}
                                    </td>

                                    <td>
                                        {formatDate(order.createdAt)}
                                    </td>

                                    <td>
                                        {order.totalItems}
                                    </td>

                                    <td className="order-amount">
                                        ₹{Number(
                                            order.totalAmount || 0
                                        ).toFixed(2)}
                                    </td>

                                    <td>
                                        <span
                                            className={`order-status ${getStatusClass(
                                                order.status
                                            )}`}
                                        >
                                            {order.status}
                                        </span>
                                    </td>

                                    <td>
                                        <div className="order-actions">
                                            <button
                                                className="order-view-btn"
                                                onClick={() =>
                                                    viewOrderDetails(order.orderId)
                                                }
                                            >
                                                View
                                            </button>

                                            {["PLACED", "CONFIRMED"].includes(
                                                order.status
                                            ) && (
                                                <button
                                                    className="order-cancel-btn"
                                                    onClick={() =>
                                                        cancelOrder(order)
                                                    }
                                                >
                                                    Cancel
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {detailsLoading && (
                <div className="order-details-loading">
                    Loading order details...
                </div>
            )}

            {selectedOrder && (
                <div className="order-modal-overlay">
                    <div className="order-details-modal">

                        <div className="order-modal-header">
                            <div>
                                <h3>Order Details</h3>
                                <p>{selectedOrder.orderNumber}</p>
                            </div>

                            <button
                                className="order-modal-close"
                                onClick={closeDetails}
                            >
                                ×
                            </button>
                        </div>

                        <div className="order-detail-info">
                            <div>
                                <span>Order Date</span>
                                <strong>
                                    {formatDate(selectedOrder.createdAt)}
                                </strong>
                            </div>

                            <div>
                                <span>Order Status</span>
                                <strong>
                                    <span
                                        className={`order-status ${getStatusClass(
                                            selectedOrder.status
                                        )}`}
                                    >
                                        {selectedOrder.status}
                                    </span>
                                </strong>
                            </div>

                            <div>
                                <span>Customer Name</span>
                                <strong>
                                    {selectedOrder.customerName}
                                </strong>
                            </div>

                            <div>
                                <span>Delivery Phone</span>
                                <strong>
                                    {selectedOrder.deliveryPhone}
                                </strong>
                            </div>

                            <div className="order-address">
                                <span>Delivery Address</span>
                                <strong>
                                    {selectedOrder.deliveryAddress}
                                </strong>
                            </div>
                        </div>

                        <h4 className="order-items-heading">
                            Ordered Products
                        </h4>

                        <div className="order-items-list">
                            {(selectedOrder.items || []).map((item) => (
                                <div
                                    className="order-item"
                                    key={item.orderItemId}
                                >
                                    {item.imageUrl ? (
                                        <img
                                            src={item.imageUrl}
                                            alt={item.productName}
                                        />
                                    ) : (
                                        <div className="order-item-no-image">
                                            📦
                                        </div>
                                    )}

                                    <div className="order-item-info">
                                        <strong>{item.productName}</strong>
                                        <span>
                                            ₹{Number(
                                                item.unitPrice || 0
                                            ).toFixed(2)} × {item.quantity}
                                        </span>
                                    </div>

                                    <strong className="order-item-subtotal">
                                        ₹{Number(
                                            item.subtotal || 0
                                        ).toFixed(2)}
                                    </strong>
                                </div>
                            ))}
                        </div>

                        <div className="order-payment-summary">
                            <div>
                                <span>Total Items</span>
                                <strong>{selectedOrder.totalItems}</strong>
                            </div>

                            {selectedOrder.couponCode && (
                                <div>
                                    <span>Coupon</span>
                                    <strong>{selectedOrder.couponCode}</strong>
                                </div>
                            )}

                            <div>
                                <span>Discount</span>
                                <strong>
                                    ₹{Number(
                                        selectedOrder.discountAmount || 0
                                    ).toFixed(2)}
                                </strong>
                            </div>

                            <div className="order-final-total">
                                <span>Final Amount</span>
                                <strong>
                                    ₹{Number(
                                        selectedOrder.totalAmount || 0
                                    ).toFixed(2)}
                                </strong>
                            </div>
                        </div>

                        {["PLACED", "CONFIRMED"].includes(
                            selectedOrder.status
                        ) && (
                            <button
                                className="order-modal-cancel-btn"
                                onClick={() => cancelOrder(selectedOrder)}
                            >
                                Cancel This Order
                            </button>
                        )}

                        <button
                            className="order-modal-close-btn"
                            onClick={closeDetails}
                        >
                            Close
                        </button>

                    </div>
                </div>
            )}

        </div>
    );
}

export default CustomerOrders;
