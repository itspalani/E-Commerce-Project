
import React, { useEffect, useState } from "react";
import api from "../api/api";
import "./CustomerReturns.css";

const emptyForm = {
    orderId: "",
    reason: "",
    description: ""
};

function CustomerReturns() {
    const [returns, setReturns] = useState([]);
    const [orders, setOrders] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [selectedReturn, setSelectedReturn] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            setError("");

            const [returnResponse, orderResponse] = await Promise.all([
                api.get("/api/returns/my"),
                api.get("/api/orders")
            ]);

            setReturns(
                Array.isArray(returnResponse.data)
                    ? returnResponse.data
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
                err.response?.data?.detail ||
                "Unable to load return details"
            );
        } finally {
            setLoading(false);
        }
    };

    const existingOrderIds = returns.map(
        (item) => Number(item.orderId)
    );

    const eligibleOrders = orders.filter(
        (order) =>
            order.status === "DELIVERED" &&
            !existingOrderIds.includes(Number(order.orderId))
    );

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm({
            ...form,
            [name]: value
        });
    };

    const openForm = () => {
        setForm(emptyForm);
        setError("");
        setSuccess("");
        setShowForm(true);
    };

    const closeForm = () => {
        setShowForm(false);
        setForm(emptyForm);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            await api.post("/api/returns", {
                orderId: Number(form.orderId),
                reason: form.reason.trim(),
                description: form.description.trim()
            });

            setSuccess("Return request submitted successfully");
            closeForm();
            await loadData();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                err.response?.data?.error ||
                "Unable to submit return request"
            );
        } finally {
            setSaving(false);
        }
    };

    const viewDetails = async (returnId) => {
        try {
            setError("");

            const response = await api.get(
                `/api/returns/${returnId}`
            );

            setSelectedReturn(response.data);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Unable to load return details"
            );
        }
    };

    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    const formatDateTime = (date) => {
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
            case "REQUESTED":
                return "requested";
            case "APPROVED":
                return "approved";
            case "REJECTED":
                return "rejected";
            case "REFUNDED":
                return "refunded";
            default:
                return "";
        }
    };

    const getRefundClass = (status) => {
        switch (status) {
            case "SUCCESS":
                return "refund-success";
            case "FAILED":
                return "refund-failed";
            case "PENDING":
                return "refund-pending";
            default:
                return "";
        }
    };

    return (
        <div className="customer-returns">

            <div className="returns-header">
                <div>
                    <h2>My Returns</h2>
                    <p>Request and track your product returns</p>
                </div>

                <button
                    className="return-add-btn"
                    onClick={openForm}
                >
                    + Request Return
                </button>
            </div>

            {error && (
                <div className="return-alert return-error">
                    {error}
                </div>
            )}

            {success && (
                <div className="return-alert return-success">
                    {success}
                </div>
            )}

            <div className="return-summary">
                <div className="return-summary-card">
                    <span>Total Requests</span>
                    <h3>{returns.length}</h3>
                </div>

                <div className="return-summary-card">
                    <span>Requested</span>
                    <h3>
                        {returns.filter(
                            item => item.status === "REQUESTED"
                        ).length}
                    </h3>
                </div>

                <div className="return-summary-card">
                    <span>Approved</span>
                    <h3>
                        {returns.filter(
                            item => item.status === "APPROVED"
                        ).length}
                    </h3>
                </div>

                <div className="return-summary-card">
                    <span>Refunded</span>
                    <h3>
                        {returns.filter(
                            item => item.status === "REFUNDED"
                        ).length}
                    </h3>
                </div>
            </div>

            {loading ? (
                <div className="return-empty">
                    Loading return requests...
                </div>
            ) : returns.length === 0 ? (
                <div className="return-empty">
                    <div className="return-empty-icon">↩</div>
                    <h3>No Return Requests</h3>
                    <p>
                        Your return requests will appear here.
                    </p>

                    <button
                        className="return-add-btn"
                        onClick={openForm}
                    >
                        Request Return
                    </button>
                </div>
            ) : (
                <div className="return-table-wrapper">
                    <table className="return-table">
                        <thead>
                            <tr>
                                <th>Return ID</th>
                                <th>Order Number</th>
                                <th>Reason</th>
                                <th>Request Date</th>
                                <th>Status</th>
                                <th>Refund Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {returns.map((item) => (
                                <tr key={item.returnId}>
                                    <td>#{item.returnId}</td>

                                    <td>
                                        {item.orderNumber || `#${item.orderId}`}
                                    </td>

                                    <td>{item.reason}</td>

                                    <td>{formatDate(item.createdAt)}</td>

                                    <td>
                                        <span className={`return-status ${getStatusClass(item.status)}`}>
                                            {item.status}
                                        </span>
                                    </td>

                                    <td>
                                        {item.refundStatus ? (
                                            <span className={`refund-status ${getRefundClass(item.refundStatus)}`}>
                                                {item.refundStatus}
                                            </span>
                                        ) : (
                                            <span className="refund-not-available">
                                                Not processed
                                            </span>
                                        )}
                                    </td>

                                    <td>
                                        <button
                                            className="return-view-btn"
                                            onClick={() => viewDetails(item.returnId)}
                                        >
                                            View
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {showForm && (
                <div className="return-modal-overlay">
                    <div className="return-modal">

                        <div className="return-modal-header">
                            <div>
                                <h2>Request Product Return</h2>
                                <p>Submit your return request details</p>
                            </div>

                            <button
                                type="button"
                                className="return-close-btn"
                                onClick={closeForm}
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="return-form-group">
                                <label>Select Delivered Order *</label>

                                <select
                                    name="orderId"
                                    value={form.orderId}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">
                                        Select an order
                                    </option>

                                    {eligibleOrders.map((order) => (
                                        <option
                                            key={order.orderId}
                                            value={order.orderId}
                                        >
                                            {order.orderNumber || `Order #${order.orderId}`}
                                            {" - "}
                                            ₹{Number(order.totalAmount || 0).toFixed(2)}
                                        </option>
                                    ))}
                                </select>

                                {eligibleOrders.length === 0 && (
                                    <small>
                                        No delivered orders available for a new return request.
                                    </small>
                                )}
                            </div>

                            <div className="return-form-group">
                                <label>Return Reason *</label>

                                <input
                                    type="text"
                                    name="reason"
                                    value={form.reason}
                                    onChange={handleChange}
                                    placeholder="Enter reason for return"
                                    maxLength="200"
                                    required
                                />
                            </div>

                            <div className="return-form-group">
                                <label>Description</label>

                                <textarea
                                    name="description"
                                    value={form.description}
                                    onChange={handleChange}
                                    placeholder="Explain your return reason..."
                                    rows="4"
                                    maxLength="1000"
                                />

                                <small>
                                    Maximum 1000 characters
                                </small>
                            </div>

                            <div className="return-form-note">
                                Return requests are allowed within 7 days
                                of delivery for successfully paid orders.
                                The backend will verify eligibility.
                            </div>

                            <div className="return-form-actions">
                                <button
                                    type="button"
                                    className="return-cancel-btn"
                                    onClick={closeForm}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="return-submit-btn"
                                    disabled={
                                        saving ||
                                        eligibleOrders.length === 0
                                    }
                                >
                                    {saving ? "Submitting..." : "Submit Request"}
                                </button>
                            </div>
                        </form>

                    </div>
                </div>
            )}

            {selectedReturn && (
                <div
                    className="return-modal-overlay"
                    onClick={() => setSelectedReturn(null)}
                >
                    <div
                        className="return-modal return-details-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="return-modal-header">
                            <div>
                                <h2>Return Details</h2>
                                <p>Return ID: #{selectedReturn.returnId}</p>
                            </div>

                            <button
                                className="return-close-btn"
                                onClick={() => setSelectedReturn(null)}
                            >
                                ×
                            </button>
                        </div>

                        <div className="return-detail-grid">
                            <div>
                                <span>Order Number</span>
                                <strong>
                                    {selectedReturn.orderNumber || `#${selectedReturn.orderId}`}
                                </strong>
                            </div>

                            <div>
                                <span>Customer Name</span>
                                <strong>{selectedReturn.customerName || "-"}</strong>
                            </div>

                            <div>
                                <span>Return Reason</span>
                                <strong>{selectedReturn.reason}</strong>
                            </div>

                            <div>
                                <span>Return Status</span>
                                <strong>
                                    <span className={`return-status ${getStatusClass(selectedReturn.status)}`}>
                                        {selectedReturn.status}
                                    </span>
                                </strong>
                            </div>

                            <div>
                                <span>Request Date</span>
                                <strong>{formatDateTime(selectedReturn.createdAt)}</strong>
                            </div>

                            <div>
                                <span>Reviewed Date</span>
                                <strong>{formatDateTime(selectedReturn.reviewedAt)}</strong>
                            </div>

                            <div>
                                <span>Refund ID</span>
                                <strong>{selectedReturn.refundId || "Not available"}</strong>
                            </div>

                            <div>
                                <span>Refund Amount</span>
                                <strong>
                                    {selectedReturn.refundAmount != null
                                        ? `₹${Number(selectedReturn.refundAmount).toFixed(2)}`
                                        : "Not available"}
                                </strong>
                            </div>

                            <div>
                                <span>Refund Status</span>
                                <strong>
                                    {selectedReturn.refundStatus || "Not processed"}
                                </strong>
                            </div>

                            <div className="return-detail-full">
                                <span>Description</span>
                                <strong>
                                    {selectedReturn.description || "No description provided"}
                                </strong>
                            </div>
                        </div>

                        <button
                            className="return-submit-btn return-detail-close"
                            onClick={() => setSelectedReturn(null)}
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}

        </div>
    );
}

export default CustomerReturns;
