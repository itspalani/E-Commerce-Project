
import React, { useEffect, useMemo, useState } from "react";
import api from "../api/api";
import "./ReturnManagement.css";

function ReturnManagement() {
    const [returns, setReturns] = useState([]);
    const [refunds, setRefunds] = useState([]);
    const [activeTab, setActiveTab] = useState("RETURNS");
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [selectedReturn, setSelectedReturn] = useState(null);
    const [updating, setUpdating] = useState(false);

    const loadData = async () => {
        setLoading(true);
        setError("");

        try {
            const [returnResponse, refundResponse] = await Promise.all([
                api.get("/api/admin/returns"),
                api.get("/api/admin/refunds")
            ]);

            setReturns(Array.isArray(returnResponse.data)
                ? returnResponse.data : []);

            setRefunds(Array.isArray(refundResponse.data)
                ? refundResponse.data : []);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load return and refund details."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const requested = returns.filter(r => r.status === "REQUESTED").length;
    const approved = returns.filter(r => r.status === "APPROVED").length;
    const rejected = returns.filter(r => r.status === "REJECTED").length;
    const refunded = returns.filter(r => r.status === "REFUNDED").length;

    const successfulRefunds = refunds.filter(
        r => r.status === "SUCCESS"
    ).length;

    const formatCurrency = amount =>
        new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2
        }).format(Number(amount || 0));

    const formatDate = value => {
        if (!value) return "-";
        const date = new Date(value);

        return Number.isNaN(date.getTime())
            ? "-"
            : date.toLocaleString("en-IN");
    };

    const statusClass = status =>
        String(status || "unknown").toLowerCase();

    const filteredReturns = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        return returns.filter(item => {
            const matchesSearch =
                String(item.returnId || "").includes(keyword) ||
                String(item.orderNumber || "").toLowerCase().includes(keyword) ||
                String(item.customerName || "").toLowerCase().includes(keyword) ||
                String(item.reason || "").toLowerCase().includes(keyword);

            const matchesStatus =
                statusFilter === "ALL" || item.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [returns, search, statusFilter]);

    const filteredRefunds = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        return refunds.filter(item => {
            const matchesSearch =
                String(item.refundId || "").includes(keyword) ||
                String(item.returnId || "").includes(keyword) ||
                String(item.orderNumber || "").toLowerCase().includes(keyword) ||
                String(item.refundReference || "").toLowerCase().includes(keyword);

            const matchesStatus =
                statusFilter === "ALL" || item.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [refunds, search, statusFilter]);

    const openReturnDetails = async item => {
        setError("");
        setSuccess("");

        try {
            const response = await api.get(
                `/api/admin/returns/${item.returnId}`
            );

            setSelectedReturn(response.data);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load return details."
            );
        }
    };

    const closeDetails = () => {
        setSelectedReturn(null);
    };

    const updateReturnStatus = async status => {
        if (!selectedReturn) return;

        const action = status === "APPROVED" ? "approve" : "reject";

        if (!window.confirm(`Are you sure you want to ${action} this return?`)) {
            return;
        }

        setUpdating(true);
        setError("");
        setSuccess("");

        try {
            const response = await api.patch(
                `/api/admin/returns/${selectedReturn.returnId}/status`,
                { status }
            );

            setSelectedReturn(response.data);

            setReturns(previous =>
                previous.map(item =>
                    item.returnId === response.data.returnId
                        ? response.data
                        : item
                )
            );

            setSuccess(`Return request ${action}d successfully.`);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                `Unable to ${action} return request.`
            );
        } finally {
            setUpdating(false);
        }
    };

    const processRefund = async returnId => {
        if (!window.confirm(
            "Process refund for this approved return?"
        )) {
            return;
        }

        setUpdating(true);
        setError("");
        setSuccess("");

        try {
            await api.post(
                `/api/admin/returns/${returnId}/refund`
            );

            setSuccess("Refund processed successfully.");

            await loadData();

            if (selectedReturn?.returnId === returnId) {
                const response = await api.get(
                    `/api/admin/returns/${returnId}`
                );
                setSelectedReturn(response.data);
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to process refund."
            );
        } finally {
            setUpdating(false);
        }
    };

    return (
        <div className="return-management">

            <div className="rm-header">
                <div>
                    <span className="rm-eyebrow">ORDER OPERATIONS</span>
                    <h2>Returns & Refund Management</h2>
                    <p>Manage customer return requests and refunds.</p>
                </div>

                <button
                    className="rm-refresh"
                    onClick={loadData}
                    disabled={loading}
                >
                    ↻ {loading ? "Loading..." : "Refresh"}
                </button>
            </div>

            {error && (
                <div className="rm-alert rm-error">
                    {error}
                    <button onClick={() => setError("")}>×</button>
                </div>
            )}

            {success && (
                <div className="rm-alert rm-success">
                    {success}
                    <button onClick={() => setSuccess("")}>×</button>
                </div>
            )}

            <div className="rm-stats">
                <div className="rm-stat">
                    <span>Total Returns</span>
                    <strong>{returns.length}</strong>
                </div>

                <div className="rm-stat">
                    <span>Requested</span>
                    <strong>{requested}</strong>
                </div>

                <div className="rm-stat">
                    <span>Approved</span>
                    <strong>{approved}</strong>
                </div>

                <div className="rm-stat">
                    <span>Rejected</span>
                    <strong>{rejected}</strong>
                </div>

                <div className="rm-stat">
                    <span>Refunded</span>
                    <strong>{refunded}</strong>
                </div>

                <div className="rm-stat">
                    <span>Successful Refunds</span>
                    <strong>{successfulRefunds}</strong>
                </div>
            </div>

            <div className="rm-card">

                <div className="rm-tabs">
                    <button
                        className={activeTab === "RETURNS" ? "active" : ""}
                        onClick={() => {
                            setActiveTab("RETURNS");
                            setStatusFilter("ALL");
                            setSearch("");
                        }}
                    >
                        Return Requests ({returns.length})
                    </button>

                    <button
                        className={activeTab === "REFUNDS" ? "active" : ""}
                        onClick={() => {
                            setActiveTab("REFUNDS");
                            setStatusFilter("ALL");
                            setSearch("");
                        }}
                    >
                        Refunds ({refunds.length})
                    </button>
                </div>

                <div className="rm-controls">
                    <div>
                        <h3>
                            {activeTab === "RETURNS"
                                ? "All Return Requests"
                                : "All Refund Transactions"}
                        </h3>

                        <p>
                            {activeTab === "RETURNS"
                                ? `${filteredReturns.length} request(s) found`
                                : `${filteredRefunds.length} refund(s) found`}
                        </p>
                    </div>

                    <div className="rm-filters">
                        <input
                            type="text"
                            placeholder="Search customer, order, ID..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />

                        <select
                            value={statusFilter}
                            onChange={e => setStatusFilter(e.target.value)}
                        >
                            <option value="ALL">All Status</option>

                            {activeTab === "RETURNS" ? (
                                <>
                                    <option value="REQUESTED">Requested</option>
                                    <option value="APPROVED">Approved</option>
                                    <option value="REJECTED">Rejected</option>
                                    <option value="REFUNDED">Refunded</option>
                                </>
                            ) : (
                                <>
                                    <option value="PENDING">Pending</option>
                                    <option value="SUCCESS">Success</option>
                                    <option value="FAILED">Failed</option>
                                </>
                            )}
                        </select>
                    </div>
                </div>

                {loading ? (
                    <div className="rm-empty">Loading data...</div>
                ) : activeTab === "RETURNS" ? (
                    filteredReturns.length === 0 ? (
                        <div className="rm-empty">No return requests found.</div>
                    ) : (
                        <div className="rm-table-scroll">
                            <table className="rm-table">
                                <thead>
                                    <tr>
                                        <th>RETURN ID</th>
                                        <th>ORDER NUMBER</th>
                                        <th>CUSTOMER</th>
                                        <th>REASON</th>
                                        <th>REQUEST DATE</th>
                                        <th>STATUS</th>
                                        <th>ACTION</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredReturns.map(item => (
                                        <tr key={item.returnId}>
                                            <td><strong>#{item.returnId}</strong></td>
                                            <td>{item.orderNumber || `#${item.orderId}`}</td>
                                            <td>{item.customerName || "-"}</td>
                                            <td>{item.reason || "-"}</td>
                                            <td>{formatDate(item.createdAt)}</td>
                                            <td>
                                                <span className={`rm-status ${statusClass(item.status)}`}>
                                                    {item.status}
                                                </span>
                                            </td>
                                            <td>
                                                <button
                                                    className="rm-view-btn"
                                                    onClick={() => openReturnDetails(item)}
                                                >
                                                    View Details
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )
                ) : (
                    filteredRefunds.length === 0 ? (
                        <div className="rm-empty">No refund transactions found.</div>
                    ) : (
                        <div className="rm-table-scroll">
                            <table className="rm-table">
                                <thead>
                                    <tr>
                                        <th>REFUND ID</th>
                                        <th>RETURN ID</th>
                                        <th>ORDER NUMBER</th>
                                        <th>AMOUNT</th>
                                        <th>REFERENCE</th>
                                        <th>DATE</th>
                                        <th>STATUS</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredRefunds.map(item => (
                                        <tr key={item.refundId}>
                                            <td><strong>#{item.refundId}</strong></td>
                                            <td>#{item.returnId}</td>
                                            <td>{item.orderNumber || `#${item.orderId}`}</td>
                                            <td>{formatCurrency(item.amount)}</td>
                                            <td>{item.refundReference || "-"}</td>
                                            <td>{formatDate(item.createdAt)}</td>
                                            <td>
                                                <span className={`rm-status ${statusClass(item.status)}`}>
                                                    {item.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )
                )}

            </div>

            {selectedReturn && (
                <div className="rm-overlay" onClick={closeDetails}>
                    <div
                        className="rm-modal"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="rm-modal-header">
                            <div>
                                <span className="rm-eyebrow">RETURN DETAILS</span>
                                <h3>Return #{selectedReturn.returnId}</h3>
                            </div>

                            <button onClick={closeDetails}>×</button>
                        </div>

                        <div className="rm-details">
                            <div>
                                <span>Order Number</span>
                                <strong>{selectedReturn.orderNumber || `#${selectedReturn.orderId}`}</strong>
                            </div>

                            <div>
                                <span>Customer</span>
                                <strong>{selectedReturn.customerName || "-"}</strong>
                            </div>

                            <div>
                                <span>Customer ID</span>
                                <strong>{selectedReturn.userId ?? "-"}</strong>
                            </div>

                            <div>
                                <span>Reason</span>
                                <strong>{selectedReturn.reason || "-"}</strong>
                            </div>

                            <div>
                                <span>Request Date</span>
                                <strong>{formatDate(selectedReturn.createdAt)}</strong>
                            </div>

                            <div>
                                <span>Reviewed Date</span>
                                <strong>{formatDate(selectedReturn.reviewedAt)}</strong>
                            </div>

                            <div className="rm-full">
                                <span>Description</span>
                                <strong>{selectedReturn.description || "-"}</strong>
                            </div>

                            <div>
                                <span>Return Status</span>
                                <strong>
                                    <span className={`rm-status ${statusClass(selectedReturn.status)}`}>
                                        {selectedReturn.status}
                                    </span>
                                </strong>
                            </div>

                            <div>
                                <span>Refund Amount</span>
                                <strong>
                                    {selectedReturn.refundAmount == null
                                        ? "-"
                                        : formatCurrency(selectedReturn.refundAmount)}
                                </strong>
                            </div>

                            <div>
                                <span>Refund Status</span>
                                <strong>{selectedReturn.refundStatus || "-"}</strong>
                            </div>

                            <div>
                                <span>Refund ID</span>
                                <strong>{selectedReturn.refundId ?? "-"}</strong>
                            </div>
                        </div>

                        {selectedReturn.status === "REQUESTED" && (
                            <div className="rm-actions">
                                <button
                                    className="rm-reject"
                                    disabled={updating}
                                    onClick={() => updateReturnStatus("REJECTED")}
                                >
                                    Reject Return
                                </button>

                                <button
                                    className="rm-approve"
                                    disabled={updating}
                                    onClick={() => updateReturnStatus("APPROVED")}
                                >
                                    Approve Return
                                </button>
                            </div>
                        )}

                        {selectedReturn.status === "APPROVED" && (
                            <div className="rm-actions">
                                <button
                                    className="rm-refund"
                                    disabled={updating}
                                    onClick={() => processRefund(selectedReturn.returnId)}
                                >
                                    {updating ? "Processing..." : "Process Refund"}
                                </button>
                            </div>
                        )}

                        {selectedReturn.status === "REFUNDED" && (
                            <div className="rm-refund-complete">
                                Refund has been processed successfully.
                            </div>
                        )}

                        <div className="rm-bottom">
                            <button onClick={closeDetails}>Close</button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}

export default ReturnManagement;
