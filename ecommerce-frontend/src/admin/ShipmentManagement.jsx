
import React, { useEffect, useMemo, useState } from "react";
import api from "../api/api";
import "./ShipmentManagement.css";

function ShipmentManagement() {
    const [shipments, setShipments] = useState([]);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [showCreate, setShowCreate] = useState(false);
    const [selectedShipment, setSelectedShipment] = useState(null);

    const [form, setForm] = useState({
        orderId: "",
        courierName: "",
        estimatedDeliveryDate: ""
    });

    const [newStatus, setNewStatus] = useState("");

    const statuses = [
        "PACKED",
        "SHIPPED",
        "OUT_FOR_DELIVERY",
        "DELIVERED"
    ];

    const loadData = async () => {
        setLoading(true);
        setError("");

        try {
            const [shipmentResponse, orderResponse] =
                await Promise.all([
                    api.get("/api/admin/shipments"),
                    api.get("/api/admin/orders")
                ]);

            setShipments(
                Array.isArray(shipmentResponse.data)
                    ? shipmentResponse.data
                    : []
            );

            setOrders(
                Array.isArray(orderResponse.data)
                    ? orderResponse.data
                    : []
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load shipment information."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const shipmentOrderIds = shipments.map(
        shipment => Number(shipment.orderId)
    );

    const availableOrders = orders.filter(order =>
        order.status === "CONFIRMED" &&
        !shipmentOrderIds.includes(Number(order.orderId))
    );

    const filteredShipments = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        return shipments.filter(shipment => {
            const matchesSearch =
                String(shipment.shipmentId || "")
                    .toLowerCase().includes(keyword) ||
                String(shipment.orderNumber || "")
                    .toLowerCase().includes(keyword) ||
                String(shipment.customerName || "")
                    .toLowerCase().includes(keyword) ||
                String(shipment.trackingNumber || "")
                    .toLowerCase().includes(keyword) ||
                String(shipment.courierName || "")
                    .toLowerCase().includes(keyword);

            const matchesStatus =
                statusFilter === "ALL" ||
                shipment.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [shipments, search, statusFilter]);

    const countStatus = status =>
        shipments.filter(item => item.status === status).length;

    const formatDate = value => {
        if (!value) return "-";

        const date = new Date(value);

        return Number.isNaN(date.getTime())
            ? "-"
            : date.toLocaleDateString("en-IN");
    };

    const formatDateTime = value => {
        if (!value) return "-";

        const date = new Date(value);

        return Number.isNaN(date.getTime())
            ? "-"
            : date.toLocaleString("en-IN");
    };

    const statusClass = status =>
        String(status || "")
            .toLowerCase()
            .replaceAll("_", "-");

    const openCreateForm = () => {
        setError("");
        setSuccess("");

        setForm({
            orderId: "",
            courierName: "",
            estimatedDeliveryDate: ""
        });

        setShowCreate(true);
    };

    const createShipment = async event => {
        event.preventDefault();

        if (!form.orderId || !form.courierName.trim() ||
            !form.estimatedDeliveryDate) {
            setError("Please fill all shipment details.");
            return;
        }

        setSaving(true);
        setError("");
        setSuccess("");

        try {
            await api.post(
                `/api/admin/shipments/orders/${form.orderId}`,
                {
                    courierName: form.courierName.trim(),
                    estimatedDeliveryDate: form.estimatedDeliveryDate
                }
            );

            setShowCreate(false);
            setForm({
                orderId: "",
                courierName: "",
                estimatedDeliveryDate: ""
            });

            setSuccess("Shipment created successfully.");
            await loadData();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to create shipment."
            );
        } finally {
            setSaving(false);
        }
    };

    const openShipmentDetails = shipment => {
        setSelectedShipment(shipment);
        setNewStatus(shipment.status);
        setError("");
        setSuccess("");
    };

    const getNextStatuses = currentStatus => {
        const transitions = {
            PACKED: ["SHIPPED"],
            SHIPPED: ["OUT_FOR_DELIVERY"],
            OUT_FOR_DELIVERY: ["DELIVERED"],
            DELIVERED: []
        };

        return transitions[currentStatus] || [];
    };

    const updateShipmentStatus = async () => {
        if (!selectedShipment || !newStatus) return;

        if (newStatus === selectedShipment.status) {
            setError("Select the next shipment status.");
            return;
        }

        if (!window.confirm(`Update shipment to ${newStatus.replaceAll("_", " ")}?`)) {
            return;
        }

        setSaving(true);
        setError("");
        setSuccess("");

        try {
            const response = await api.patch(
                `/api/admin/shipments/${selectedShipment.shipmentId}/status`,
                { status: newStatus }
            );

            setShipments(previous =>
                previous.map(item =>
                    item.shipmentId === response.data.shipmentId
                        ? response.data
                        : item
                )
            );

            setSelectedShipment(response.data);
            setNewStatus(response.data.status);
            setSuccess("Shipment status updated successfully.");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update shipment status."
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="shipment-management">

            <div className="sm-header">
                <div>
                    <span className="sm-eyebrow">ORDER OPERATIONS</span>
                    <h2>Shipment Management</h2>
                    <p>Create shipments and track customer deliveries.</p>
                </div>

                <div className="sm-header-actions">
                    <button
                        className="sm-refresh"
                        onClick={loadData}
                        disabled={loading}
                    >
                        ↻ Refresh
                    </button>

                    <button
                        className="sm-create-btn"
                        onClick={openCreateForm}
                    >
                        + Create Shipment
                    </button>
                </div>
            </div>

            {error && (
                <div className="sm-alert sm-error">
                    {error}
                    <button onClick={() => setError("")}>×</button>
                </div>
            )}

            {success && (
                <div className="sm-alert sm-success">
                    ✓ {success}
                    <button onClick={() => setSuccess("")}>×</button>
                </div>
            )}

            <div className="sm-stats">
                <div className="sm-stat">
                    <span>Total Shipments</span>
                    <strong>{shipments.length}</strong>
                </div>

                <div className="sm-stat">
                    <span>Packed</span>
                    <strong>{countStatus("PACKED")}</strong>
                </div>

                <div className="sm-stat">
                    <span>Shipped</span>
                    <strong>{countStatus("SHIPPED")}</strong>
                </div>

                <div className="sm-stat">
                    <span>Out for Delivery</span>
                    <strong>{countStatus("OUT_FOR_DELIVERY")}</strong>
                </div>

                <div className="sm-stat">
                    <span>Delivered</span>
                    <strong>{countStatus("DELIVERED")}</strong>
                </div>
            </div>

            <div className="sm-card">
                <div className="sm-controls">
                    <div>
                        <h3>All Shipments</h3>
                        <p>{filteredShipments.length} shipment(s) found</p>
                    </div>

                    <div className="sm-filters">
                        <input
                            type="text"
                            placeholder="Search order, tracking, customer..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />

                        <select
                            value={statusFilter}
                            onChange={e => setStatusFilter(e.target.value)}
                        >
                            <option value="ALL">All Status</option>
                            {statuses.map(status => (
                                <option key={status} value={status}>
                                    {status.replaceAll("_", " ")}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {loading ? (
                    <div className="sm-empty">Loading shipments...</div>
                ) : filteredShipments.length === 0 ? (
                    <div className="sm-empty">
                        <div className="sm-empty-icon">▤</div>
                        <h3>No Shipments Found</h3>
                        <p>Create a shipment for a confirmed order.</p>
                        <button
                            className="sm-create-btn"
                            onClick={openCreateForm}
                        >
                            + Create Shipment
                        </button>
                    </div>
                ) : (
                    <div className="sm-table-scroll">
                        <table className="sm-table">
                            <thead>
                                <tr>
                                    <th>SHIPMENT ID</th>
                                    <th>ORDER NUMBER</th>
                                    <th>CUSTOMER</th>
                                    <th>TRACKING NUMBER</th>
                                    <th>COURIER</th>
                                    <th>DELIVERY DATE</th>
                                    <th>STATUS</th>
                                    <th>ACTION</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredShipments.map(shipment => (
                                    <tr key={shipment.shipmentId}>
                                        <td>
                                            <strong>
                                                #{shipment.shipmentId}
                                            </strong>
                                        </td>

                                        <td>{shipment.orderNumber || "-"}</td>

                                        <td>{shipment.customerName || "-"}</td>

                                        <td>
                                            {shipment.trackingNumber || "-"}
                                        </td>

                                        <td>{shipment.courierName || "-"}</td>

                                        <td>
                                            {formatDate(
                                                shipment.estimatedDeliveryDate
                                            )}
                                        </td>

                                        <td>
                                            <span className={`sm-status ${statusClass(shipment.status)}`}>
                                                {shipment.status?.replaceAll("_", " ")}
                                            </span>
                                        </td>

                                        <td>
                                            <button
                                                className="sm-view-btn"
                                                onClick={() =>
                                                    openShipmentDetails(shipment)
                                                }
                                            >
                                                View / Update
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {showCreate && (
                <div
                    className="sm-modal-overlay"
                    onClick={() => setShowCreate(false)}
                >
                    <div
                        className="sm-modal"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="sm-modal-header">
                            <div>
                                <span className="sm-eyebrow">
                                    ORDER OPERATIONS
                                </span>
                                <h3>Create Shipment</h3>
                            </div>

                            <button
                                onClick={() => setShowCreate(false)}
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={createShipment}>
                            <div className="sm-form-group">
                                <label>Select Confirmed Order</label>

                                <select
                                    value={form.orderId}
                                    onChange={e =>
                                        setForm({
                                            ...form,
                                            orderId: e.target.value
                                        })
                                    }
                                    required
                                >
                                    <option value="">
                                        Choose an order
                                    </option>

                                    {availableOrders.map(order => (
                                        <option
                                            key={order.orderId}
                                            value={order.orderId}
                                        >
                                            {order.orderNumber} - {order.customerName}
                                        </option>
                                    ))}
                                </select>

                                {availableOrders.length === 0 && (
                                    <small>
                                        No confirmed orders are available for shipment.
                                    </small>
                                )}
                            </div>

                            <div className="sm-form-group">
                                <label>Courier Name</label>

                                <input
                                    type="text"
                                    placeholder="Enter courier name"
                                    value={form.courierName}
                                    onChange={e =>
                                        setForm({
                                            ...form,
                                            courierName: e.target.value
                                        })
                                    }
                                    required
                                />
                            </div>

                            <div className="sm-form-group">
                                <label>Estimated Delivery Date</label>

                                <input
                                    type="date"
                                    min={new Date().toISOString().split("T")[0]}
                                    value={form.estimatedDeliveryDate}
                                    onChange={e =>
                                        setForm({
                                            ...form,
                                            estimatedDeliveryDate: e.target.value
                                        })
                                    }
                                    required
                                />
                            </div>

                            <div className="sm-modal-actions">
                                <button
                                    type="button"
                                    className="sm-cancel-btn"
                                    onClick={() => setShowCreate(false)}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="sm-save-btn"
                                    disabled={saving || availableOrders.length === 0}
                                >
                                    {saving ? "Creating..." : "Create Shipment"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {selectedShipment && (
                <div
                    className="sm-modal-overlay"
                    onClick={() => setSelectedShipment(null)}
                >
                    <div
                        className="sm-modal"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="sm-modal-header">
                            <div>
                                <span className="sm-eyebrow">
                                    SHIPMENT DETAILS
                                </span>
                                <h3>
                                    Shipment #{selectedShipment.shipmentId}
                                </h3>
                            </div>

                            <button
                                onClick={() => setSelectedShipment(null)}
                            >
                                ×
                            </button>
                        </div>

                        <div className="sm-details">
                            <div>
                                <span>Order Number</span>
                                <strong>{selectedShipment.orderNumber || "-"}</strong>
                            </div>

                            <div>
                                <span>Customer</span>
                                <strong>{selectedShipment.customerName || "-"}</strong>
                            </div>

                            <div>
                                <span>Tracking Number</span>
                                <strong>{selectedShipment.trackingNumber || "-"}</strong>
                            </div>

                            <div>
                                <span>Courier</span>
                                <strong>{selectedShipment.courierName || "-"}</strong>
                            </div>

                            <div>
                                <span>Delivery Address</span>
                                <strong>{selectedShipment.deliveryAddress || "-"}</strong>
                            </div>

                            <div>
                                <span>Delivery Phone</span>
                                <strong>{selectedShipment.deliveryPhone || "-"}</strong>
                            </div>

                            <div>
                                <span>Estimated Delivery</span>
                                <strong>
                                    {formatDate(selectedShipment.estimatedDeliveryDate)}
                                </strong>
                            </div>

                            <div>
                                <span>Shipped At</span>
                                <strong>{formatDateTime(selectedShipment.shippedAt)}</strong>
                            </div>

                            <div>
                                <span>Delivered At</span>
                                <strong>{formatDateTime(selectedShipment.deliveredAt)}</strong>
                            </div>
                        </div>

                        <div className="sm-update-section">
                            <label>Current Status</label>

                            <span className={`sm-status ${statusClass(selectedShipment.status)}`}>
                                {selectedShipment.status?.replaceAll("_", " ")}
                            </span>

                            <label>Next Status</label>

                            <select
                                value={newStatus}
                                onChange={e => setNewStatus(e.target.value)}
                                disabled={getNextStatuses(selectedShipment.status).length === 0}
                            >
                                <option value={selectedShipment.status}>
                                    {selectedShipment.status?.replaceAll("_", " ")}
                                </option>

                                {getNextStatuses(selectedShipment.status).map(status => (
                                    <option key={status} value={status}>
                                        {status.replaceAll("_", " ")}
                                    </option>
                                ))}
                            </select>

                            {selectedShipment.status === "DELIVERED" && (
                                <small>Shipment has been delivered.</small>
                            )}
                        </div>

                        <div className="sm-modal-actions">
                            <button
                                className="sm-cancel-btn"
                                onClick={() => setSelectedShipment(null)}
                            >
                                Close
                            </button>

                            {getNextStatuses(selectedShipment.status).length > 0 && (
                                <button
                                    className="sm-save-btn"
                                    onClick={updateShipmentStatus}
                                    disabled={saving || newStatus === selectedShipment.status}
                                >
                                    {saving ? "Updating..." : "Update Status"}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}

export default ShipmentManagement;
