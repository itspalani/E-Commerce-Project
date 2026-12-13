
import React, { useEffect, useState } from "react";
import api from "../api/api";
import "./CustomerRefunds.css";

function CustomerRefunds() {
    const [refunds, setRefunds] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        loadRefunds();
    }, []);

    const loadRefunds = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/api/refunds/my");

            setRefunds(
                Array.isArray(response.data) ? response.data : []
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Unable to load refund details"
            );
        } finally {
            setLoading(false);
        }
    };

    const formatAmount = (amount) => {
        return Number(amount || 0).toLocaleString("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2
        });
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
            case "SUCCESS":
                return "refund-success";

            case "PENDING":
                return "refund-pending";

            case "FAILED":
                return "refund-failed";

            default:
                return "refund-unknown";
        }
    };

    const totalRefundAmount = refunds
        .filter(refund => refund.status === "SUCCESS")
        .reduce((total, refund) => total + Number(refund.amount || 0), 0);

    const successfulCount = refunds.filter(
        refund => refund.status === "SUCCESS"
    ).length;

    const pendingCount = refunds.filter(
        refund => refund.status === "PENDING"
    ).length;

    const failedCount = refunds.filter(
        refund => refund.status === "FAILED"
    ).length;

    return (
        <div className="customer-refunds">

            <div className="refunds-header">
                <div>
                    <h2>My Refunds</h2>
                    <p>View your refund transactions and status</p>
                </div>

                <button
                    className="refund-refresh-btn"
                    onClick={loadRefunds}
                    disabled={loading}
                >
                    Refresh
                </button>
            </div>

            {error && (
                <div className="refund-alert">
                    {error}
                </div>
            )}

            <div className="refund-summary">
                <div className="refund-summary-card">
                    <span>Total Refunds</span>
                    <h3>{refunds.length}</h3>
                </div>

                <div className="refund-summary-card">
                    <span>Successful</span>
                    <h3>{successfulCount}</h3>
                </div>

                <div className="refund-summary-card">
                    <span>Pending</span>
                    <h3>{pendingCount}</h3>
                </div>

                <div className="refund-summary-card">
                    <span>Failed</span>
                    <h3>{failedCount}</h3>
                </div>

                <div className="refund-summary-card refund-total-card">
                    <span>Total Refunded</span>
                    <h3>{formatAmount(totalRefundAmount)}</h3>
                </div>
            </div>

            <div className="refunds-content">

                <div className="refunds-content-header">
                    <div>
                        <h3>Refund History</h3>
                        <p>Your refund transaction records</p>
                    </div>
                </div>

                {loading ? (
                    <div className="refund-empty">
                        Loading refund details...
                    </div>
                ) : refunds.length === 0 ? (
                    <div className="refund-empty">
                        <div className="refund-empty-icon">₹</div>
                        <h3>No Refunds Found</h3>
                        <p>
                            Your refund transactions will appear here
                            after an eligible return is approved and processed.
                        </p>
                    </div>
                ) : (
                    <div className="refund-table-wrapper">
                        <table className="refund-table">
                            <thead>
                                <tr>
                                    <th>Refund ID</th>
                                    <th>Order Number</th>
                                    <th>Return ID</th>
                                    <th>Payment ID</th>
                                    <th>Amount</th>
                                    <th>Status</th>
                                    <th>Refund Reference</th>
                                    <th>Created At</th>
                                </tr>
                            </thead>

                            <tbody>
                                {refunds.map((refund) => (
                                    <tr key={refund.refundId}>
                                        <td>#{refund.refundId}</td>

                                        <td>
                                            {refund.orderNumber || `#${refund.orderId}`}
                                        </td>

                                        <td>#{refund.returnId}</td>

                                        <td>#{refund.paymentId}</td>

                                        <td className="refund-amount">
                                            {formatAmount(refund.amount)}
                                        </td>

                                        <td>
                                            <span className={`refund-status ${getStatusClass(refund.status)}`}>
                                                {refund.status || "UNKNOWN"}
                                            </span>
                                        </td>

                                        <td className="refund-reference">
                                            {refund.refundReference || "-"}
                                        </td>

                                        <td>{formatDate(refund.createdAt)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

            </div>

        </div>
    );
}

export default CustomerRefunds;
