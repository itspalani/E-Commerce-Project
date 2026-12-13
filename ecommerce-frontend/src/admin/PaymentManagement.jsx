
import React, { useEffect, useMemo, useState } from "react";
import api from "../api/api";
import "./PaymentManagement.css";

function PaymentManagement() {
    const [payments, setPayments] = useState([]);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [methodFilter, setMethodFilter] = useState("ALL");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedPayment, setSelectedPayment] = useState(null);

    const loadPayments = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await api.get("/api/admin/payments");
            setPayments(Array.isArray(response.data) ? response.data : []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load payment details."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadPayments();
    }, []);

    const filteredPayments = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        return payments.filter(payment => {
            const matchesSearch =
                String(payment.paymentId || "").includes(keyword) ||
                String(payment.orderId || "").includes(keyword) ||
                (payment.orderNumber || "").toLowerCase().includes(keyword) ||
                (payment.customerName || "").toLowerCase().includes(keyword) ||
                (payment.transactionId || "").toLowerCase().includes(keyword);

            const matchesStatus =
                statusFilter === "ALL" ||
                payment.paymentStatus === statusFilter;

            const matchesMethod =
                methodFilter === "ALL" ||
                payment.paymentMethod === methodFilter;

            return matchesSearch && matchesStatus && matchesMethod;
        });
    }, [payments, search, statusFilter, methodFilter]);

    const successful = payments.filter(
        payment => payment.paymentStatus === "SUCCESS"
    );

    const failed = payments.filter(
        payment => payment.paymentStatus === "FAILED"
    );

    const refunded = payments.filter(
        payment => payment.paymentStatus === "REFUNDED"
    );

    const totalAmount = successful.reduce(
        (sum, payment) => sum + Number(payment.amount || 0),
        0
    );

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
        String(status || "").toLowerCase();

    return (
        <div className="payment-management">

            <div className="pm-header">
                <div>
                    <span className="pm-eyebrow">SALES MANAGEMENT</span>
                    <h2>Payments Management</h2>
                    <p>View and monitor all customer payment transactions.</p>
                </div>

                <button
                    className="pm-refresh"
                    onClick={loadPayments}
                    disabled={loading}
                >
                    ↻ Refresh
                </button>
            </div>

            {error && (
                <div className="pm-error">
                    {error}
                    <button onClick={() => setError("")}>×</button>
                </div>
            )}

            <div className="pm-stats">
                <div className="pm-stat">
                    <span>Total Payments</span>
                    <strong>{payments.length}</strong>
                </div>

                <div className="pm-stat">
                    <span>Successful</span>
                    <strong className="pm-green">{successful.length}</strong>
                </div>

                <div className="pm-stat">
                    <span>Failed</span>
                    <strong className="pm-red">{failed.length}</strong>
                </div>

                <div className="pm-stat">
                    <span>Refunded</span>
                    <strong className="pm-purple">{refunded.length}</strong>
                </div>

                <div className="pm-stat">
                    <span>Successful Revenue</span>
                    <strong>{formatCurrency(totalAmount)}</strong>
                </div>
            </div>

            <div className="pm-card">
                <div className="pm-controls">
                    <div>
                        <h3>All Transactions</h3>
                        <p>{filteredPayments.length} payment(s) found</p>
                    </div>

                    <div className="pm-filters">
                        <input
                            type="text"
                            placeholder="Search payment, order, customer..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />

                        <select
                            value={statusFilter}
                            onChange={e => setStatusFilter(e.target.value)}
                        >
                            <option value="ALL">All Status</option>
                            <option value="SUCCESS">Success</option>
                            <option value="FAILED">Failed</option>
                            <option value="REFUNDED">Refunded</option>
                        </select>

                        <select
                            value={methodFilter}
                            onChange={e => setMethodFilter(e.target.value)}
                        >
                            <option value="ALL">All Methods</option>
                            <option value="CARD">Card</option>
                            <option value="UPI">UPI</option>
                            <option value="NET_BANKING">Net Banking</option>
                        </select>
                    </div>
                </div>

                {loading ? (
                    <div className="pm-empty">Loading payments...</div>
                ) : filteredPayments.length === 0 ? (
                    <div className="pm-empty">
                        <strong>No payments found</strong>
                        <span>Payment transactions will appear here.</span>
                    </div>
                ) : (
                    <div className="pm-table-wrap">
                        <table className="pm-table">
                            <thead>
                                <tr>
                                    <th>PAYMENT ID</th>
                                    <th>ORDER</th>
                                    <th>CUSTOMER</th>
                                    <th>AMOUNT</th>
                                    <th>METHOD</th>
                                    <th>TRANSACTION ID</th>
                                    <th>STATUS</th>
                                    <th>DATE</th>
                                    <th>ACTION</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredPayments.map(payment => (
                                    <tr key={payment.paymentId}>
                                        <td>
                                            <strong>#{payment.paymentId}</strong>
                                        </td>

                                        <td>
                                            {payment.orderNumber || `#${payment.orderId}`}
                                        </td>

                                        <td>{payment.customerName || "-"}</td>

                                        <td className="pm-amount">
                                            {formatCurrency(payment.amount)}
                                        </td>

                                        <td>
                                            {payment.paymentMethod?.replaceAll("_", " ")}
                                        </td>

                                        <td className="pm-transaction">
                                            {payment.transactionId || "-"}
                                        </td>

                                        <td>
                                            <span className={`pm-status ${statusClass(payment.paymentStatus)}`}>
                                                {payment.paymentStatus}
                                            </span>
                                        </td>

                                        <td>{formatDate(payment.createdAt)}</td>

                                        <td>
                                            <button
                                                className="pm-view-btn"
                                                onClick={() => setSelectedPayment(payment)}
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
            </div>

            {selectedPayment && (
                <div
                    className="pm-modal-overlay"
                    onClick={() => setSelectedPayment(null)}
                >
                    <div
                        className="pm-modal"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="pm-modal-header">
                            <div>
                                <span>PAYMENT DETAILS</span>
                                <h3>Payment #{selectedPayment.paymentId}</h3>
                            </div>

                            <button onClick={() => setSelectedPayment(null)}>
                                ×
                            </button>
                        </div>

                        <div className="pm-detail-grid">
                            <div>
                                <span>Payment ID</span>
                                <strong>{selectedPayment.paymentId}</strong>
                            </div>

                            <div>
                                <span>Order ID</span>
                                <strong>{selectedPayment.orderId}</strong>
                            </div>

                            <div>
                                <span>Order Number</span>
                                <strong>{selectedPayment.orderNumber || "-"}</strong>
                            </div>

                            <div>
                                <span>Customer</span>
                                <strong>{selectedPayment.customerName || "-"}</strong>
                            </div>

                            <div>
                                <span>User ID</span>
                                <strong>{selectedPayment.userId ?? "-"}</strong>
                            </div>

                            <div>
                                <span>Payment Method</span>
                                <strong>{selectedPayment.paymentMethod?.replaceAll("_", " ")}</strong>
                            </div>

                            <div>
                                <span>Transaction ID</span>
                                <strong>{selectedPayment.transactionId || "-"}</strong>
                            </div>

                            <div>
                                <span>Payment Date</span>
                                <strong>{formatDate(selectedPayment.createdAt)}</strong>
                            </div>
                        </div>

                        <div className="pm-modal-total">
                            <span>Payment Amount</span>
                            <strong>{formatCurrency(selectedPayment.amount)}</strong>
                        </div>

                        <div className="pm-modal-footer">
                            <span className={`pm-status ${statusClass(selectedPayment.paymentStatus)}`}>
                                {selectedPayment.paymentStatus}
                            </span>

                            <button onClick={() => setSelectedPayment(null)}>
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default PaymentManagement;
