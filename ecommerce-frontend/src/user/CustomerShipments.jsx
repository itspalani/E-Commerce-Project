
import React, { useEffect, useState } from "react";
import api from "../api/api";
import "./CustomerShipments.css";

const shipmentSteps = [
    "PACKED",
    "SHIPPED",
    "OUT_FOR_DELIVERY",
    "DELIVERED"
];

function CustomerShipments() {
    const [shipments, setShipments] = useState([]);
    const [selectedShipment, setSelectedShipment] = useState(null);
    const [loading, setLoading] = useState(true);
    const [detailsLoading, setDetailsLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        loadShipments();
    }, []);

    const loadShipments = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/api/shipments/my");
            setShipments(Array.isArray(response.data) ? response.data : []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Unable to load shipments"
            );
        } finally {
            setLoading(false);
        }
    };

    const viewShipment = async (shipmentId) => {
        try {
            setDetailsLoading(true);
            setError("");

            const response = await api.get(`/api/shipments/${shipmentId}`);
            setSelectedShipment(response.data);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Unable to load shipment details"
            );
        } finally {
            setDetailsLoading(false);
        }
    };

    const formatDate = (date) => {
        if (!date) return "Not available";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    const formatDateTime = (date) => {
        if (!date) return "Not available";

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
            case "PACKED":
                return "packed";

            case "SHIPPED":
                return "shipped";

            case "OUT_FOR_DELIVERY":
                return "out-for-delivery";

            case "DELIVERED":
                return "delivered";

            default:
                return "";
        }
    };

    const getStatusLabel = (status) => {
        if (!status) return "Unknown";

        return status.replaceAll("_", " ");
    };

    const getProgress = (status) => {
        const index = shipmentSteps.indexOf(status);
        return index >= 0 ? index : 0;
    };

    return (
        <div className="customer-shipments">

            <div className="shipments-header">
                <div>
                    <h2>My Shipments</h2>
                    <p>Track your orders and delivery status</p>
                </div>

                <button
                    className="shipment-refresh-btn"
                    onClick={loadShipments}
                    disabled={loading}
                >
                    Refresh
                </button>
            </div>

            {error && (
                <div className="shipment-alert">
                    {error}
                </div>
            )}

            <div className="shipment-summary">
                <div className="shipment-summary-card">
                    <span>Total Shipments</span>
                    <h3>{shipments.length}</h3>
                </div>

                <div className="shipment-summary-card">
                    <span>In Progress</span>
                    <h3>
                        {shipments.filter(
                            item => item.status !== "DELIVERED"
                        ).length}
                    </h3>
                </div>

                <div className="shipment-summary-card">
                    <span>Delivered</span>
                    <h3>
                        {shipments.filter(
                            item => item.status === "DELIVERED"
                        ).length}
                    </h3>
                </div>
            </div>

            {loading ? (
                <div className="shipment-empty">
                    Loading shipments...
                </div>
            ) : shipments.length === 0 ? (
                <div className="shipment-empty">
                    <div className="shipment-empty-icon">📦</div>
                    <h3>No Shipments Found</h3>
                    <p>
                        Your shipment details will appear here
                        once your order is shipped by the seller.
                    </p>
                </div>
            ) : (
                <div className="shipment-list">

                    {shipments.map((shipment) => (
                        <div
                            className="shipment-card"
                            key={shipment.shipmentId}
                        >
                            <div className="shipment-card-header">
                                <div>
                                    <span className="shipment-label">
                                        Tracking Number
                                    </span>

                                    <h3>
                                        {shipment.trackingNumber || "Not assigned"}
                                    </h3>
                                </div>

                                <span className={`shipment-status ${getStatusClass(shipment.status)}`}>
                                    {getStatusLabel(shipment.status)}
                                </span>
                            </div>

                            <div className="shipment-info-grid">
                                <div>
                                    <span>Order Number</span>
                                    <strong>{shipment.orderNumber || "-"}</strong>
                                </div>

                                <div>
                                    <span>Courier</span>
                                    <strong>{shipment.courierName || "Not assigned"}</strong>
                                </div>

                                <div>
                                    <span>Estimated Delivery</span>
                                    <strong>
                                        {formatDate(shipment.estimatedDeliveryDate)}
                                    </strong>
                                </div>

                                <div>
                                    <span>Shipment Created</span>
                                    <strong>{formatDate(shipment.createdAt)}</strong>
                                </div>
                            </div>

                            <div className="shipment-progress">
                                {shipmentSteps.map((step, index) => {
                                    const currentProgress = getProgress(shipment.status);
                                    const completed = index <= currentProgress;

                                    return (
                                        <div
                                            className={`shipment-step ${completed ? "completed" : ""}`}
                                            key={step}
                                        >
                                            <div className="shipment-step-circle">
                                                {completed ? "✓" : index + 1}
                                            </div>

                                            <span>
                                                {getStatusLabel(step)}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="shipment-card-footer">
                                <span>
                                    Delivery to: {shipment.deliveryAddress || "-"}
                                </span>

                                <button
                                    className="shipment-details-btn"
                                    onClick={() => viewShipment(shipment.shipmentId)}
                                >
                                    View Details
                                </button>
                            </div>
                        </div>
                    ))}

                </div>
            )}

            {detailsLoading && (
                <div className="shipment-loading-overlay">
                    Loading shipment details...
                </div>
            )}

            {selectedShipment && (
                <div
                    className="shipment-modal-overlay"
                    onClick={() => setSelectedShipment(null)}
                >
                    <div
                        className="shipment-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="shipment-modal-header">
                            <div>
                                <h2>Shipment Details</h2>
                                <p>
                                    Tracking: {selectedShipment.trackingNumber}
                                </p>
                            </div>

                            <button
                                className="shipment-modal-close"
                                onClick={() => setSelectedShipment(null)}
                            >
                                ×
                            </button>
                        </div>

                        <div className="shipment-detail-status">
                            <span className={`shipment-status ${getStatusClass(selectedShipment.status)}`}>
                                {getStatusLabel(selectedShipment.status)}
                            </span>
                        </div>

                        <div className="shipment-detail-grid">
                            <div>
                                <span>Shipment ID</span>
                                <strong>{selectedShipment.shipmentId}</strong>
                            </div>

                            <div>
                                <span>Order ID</span>
                                <strong>{selectedShipment.orderId}</strong>
                            </div>

                            <div>
                                <span>Order Number</span>
                                <strong>{selectedShipment.orderNumber || "-"}</strong>
                            </div>

                            <div>
                                <span>Customer Name</span>
                                <strong>{selectedShipment.customerName || "-"}</strong>
                            </div>

                            <div>
                                <span>Courier Name</span>
                                <strong>{selectedShipment.courierName || "-"}</strong>
                            </div>

                            <div>
                                <span>Tracking Number</span>
                                <strong>{selectedShipment.trackingNumber || "-"}</strong>
                            </div>

                            <div>
                                <span>Estimated Delivery</span>
                                <strong>{formatDate(selectedShipment.estimatedDeliveryDate)}</strong>
                            </div>

                            <div>
                                <span>Shipped At</span>
                                <strong>{formatDateTime(selectedShipment.shippedAt)}</strong>
                            </div>

                            <div>
                                <span>Delivered At</span>
                                <strong>{formatDateTime(selectedShipment.deliveredAt)}</strong>
                            </div>

                            <div>
                                <span>Created At</span>
                                <strong>{formatDateTime(selectedShipment.createdAt)}</strong>
                            </div>

                            <div className="shipment-detail-full">
                                <span>Delivery Address</span>
                                <strong>{selectedShipment.deliveryAddress || "-"}</strong>
                            </div>

                            <div>
                                <span>Delivery Phone</span>
                                <strong>{selectedShipment.deliveryPhone || "-"}</strong>
                            </div>
                        </div>

                        <button
                            className="shipment-modal-done"
                            onClick={() => setSelectedShipment(null)}
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}

        </div>
    );
}

export default CustomerShipments;
