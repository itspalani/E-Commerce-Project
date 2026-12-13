
import React, { useEffect, useState } from "react";
import api from "../api/api";
import "./CustomerPayments.css";

const loadRazorpayScript = () => {
    return new Promise((resolve) => {

        if (window.Razorpay) {
            resolve(true);
            return;
        }

        const script = document.createElement("script");

        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);

        document.body.appendChild(script);
    });
};

function CustomerPayments() {

    const [payments, setPayments] = useState([]);
    const [orders, setOrders] = useState([]);
    const [selectedPayment, setSelectedPayment] = useState(null);

    const [selectedOrderId, setSelectedOrderId] = useState("");

    const [loading, setLoading] = useState(true);
    const [paying, setPaying] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    useEffect(() => {
        loadPaymentData();
    }, []);

    const loadPaymentData = async () => {

        try {

            setLoading(true);

            const [paymentResponse, orderResponse] =
                await Promise.all([
                    api.get("/api/payments/my"),
                    api.get("/api/orders")
                ]);

            setPayments(
                Array.isArray(paymentResponse.data)
                    ? paymentResponse.data
                    : []
            );

            setOrders(
                Array.isArray(orderResponse.data)
                    ? orderResponse.data
                    : []
            );

            setError("");

        } catch (err) {

            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Unable to load payment information"
            );

        } finally {

            setLoading(false);

        }
    };

    // Only successful orders are excluded.
    // Pending payments can be retried using the same Razorpay order.
    const paidOrderIds = payments
        .filter(payment => payment.paymentStatus === "SUCCESS")
        .map(payment => payment.orderId);

    const unpaidOrders = orders.filter(
        order =>
            order.status === "PLACED" &&
            !paidOrderIds.includes(order.orderId)
    );

    // Start Razorpay Checkout
    const makePayment = async (event) => {

        event.preventDefault();

        if (!selectedOrderId) {
            setError("Please select an order");
            return;
        }

        try {

            setPaying(true);
            setError("");
            setMessage("");

            const scriptLoaded = await loadRazorpayScript();

            if (!scriptLoaded) {
                throw new Error(
                    "Razorpay Checkout could not be loaded. Please check your internet connection."
                );
            }

            // Create Razorpay Order in backend
            const response = await api.post(
                `/api/payments/order/${selectedOrderId}`
            );

            const razorpayData = response.data;

            const options = {

                key: razorpayData.keyId,

                amount: razorpayData.amount,

                currency: razorpayData.currency,

                name: "Elevora Commerce",

                description:
                    `Payment for ${razorpayData.orderNumber}`,

                order_id: razorpayData.razorpayOrderId,

                prefill: {
                    name: razorpayData.customerName,
                    email: razorpayData.email,
                    contact: razorpayData.phone
                },

                notes: {
                    orderNumber: razorpayData.orderNumber
                },

                theme: {
                    color: "#2563eb"
                },

                handler: async function (paymentResponse) {

                    try {

                        setError("");
                        setMessage(
                            "Payment received. Verifying payment..."
                        );

                        // Verify payment signature in backend
                        const verifyResponse = await api.post(
                            "/api/payments/verify",
                            {
                                razorpayOrderId:
                                    paymentResponse.razorpay_order_id,

                                razorpayPaymentId:
                                    paymentResponse.razorpay_payment_id,

                                razorpaySignature:
                                    paymentResponse.razorpay_signature
                            }
                        );

                        if (
                            verifyResponse.data.paymentStatus === "SUCCESS"
                        ) {

                            setMessage(
                                "Payment successful! Your order is confirmed."
                            );

                            setSelectedOrderId("");

                            await loadPaymentData();

                        } else {

                            setError(
                                "Payment verification was not successful."
                            );

                        }

                    } catch (err) {

                        setMessage("");

                        setError(
                            err.response?.data?.message ||
                            err.response?.data?.detail ||
                            "Payment verification failed. Contact support before retrying."
                        );

                        await loadPaymentData();

                    } finally {

                        setPaying(false);

                    }
                },

                modal: {

                    ondismiss: function () {

                        setPaying(false);

                        setMessage(
                            "Payment window closed. You can try again."
                        );

                    }

                }

            };

            const razorpay = new window.Razorpay(options);

            razorpay.on("payment.failed", function (failureResponse) {

                setPaying(false);

                setMessage("");

                setError(
                    failureResponse.error?.description ||
                    "Payment failed. Please try again."
                );

                loadPaymentData();

            });

            razorpay.open();

        } catch (err) {

            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                err.message ||
                "Unable to start payment"
            );

            setPaying(false);

        }
    };

    // View Payment Details
    const viewPaymentDetails = async (paymentId) => {

        try {

            setError("");
            setSelectedPayment(null);

            const response = await api.get(
                `/api/payments/${paymentId}`
            );

            setSelectedPayment(response.data);

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Unable to load payment details"
            );

        }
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
                return "payment-status-success";

            case "FAILED":
                return "payment-status-failed";

            case "REFUNDED":
                return "payment-status-refunded";

            case "PENDING":
                return "payment-status-pending";

            default:
                return "";
        }
    };

    const totalPaid = payments
        .filter(payment => payment.paymentStatus === "SUCCESS")
        .reduce(
            (total, payment) =>
                total + Number(payment.amount || 0),
            0
        );

    const successCount = payments.filter(
        payment => payment.paymentStatus === "SUCCESS"
    ).length;

    const failedCount = payments.filter(
        payment => payment.paymentStatus === "FAILED"
    ).length;

    const pendingCount = payments.filter(
        payment => payment.paymentStatus === "PENDING"
    ).length;

    if (loading) {

        return (
            <div className="customer-payments">
                <p>Loading payment information...</p>
            </div>
        );

    }

    return (

        <div className="customer-payments">

            <div className="payments-header">

                <div>
                    <h2>My Payments</h2>
                    <p>
                        Manage your payment history and transactions
                    </p>
                </div>

                <button
                    className="payments-refresh-btn"
                    onClick={loadPaymentData}
                    disabled={paying}
                >
                    ↻ Refresh
                </button>

            </div>

            {message && (
                <div className="payments-success">
                    {message}
                </div>
            )}

            {error && (
                <div className="payments-error">
                    {error}
                </div>
            )}

            {/* Payment Summary */}
            <div className="payments-summary">

                <div className="payments-summary-card">
                    <span>Total Payments</span>
                    <strong>{payments.length}</strong>
                </div>

                <div className="payments-summary-card">
                    <span>Successful Payments</span>
                    <strong>{successCount}</strong>
                </div>

                <div className="payments-summary-card">
                    <span>Pending Payments</span>
                    <strong>{pendingCount}</strong>
                </div>

                <div className="payments-summary-card">
                    <span>Total Amount Paid</span>
                    <strong>₹{totalPaid.toFixed(2)}</strong>
                </div>

            </div>

            {/* Make Payment */}
            <div className="make-payment-card">

                <div className="make-payment-heading">

                    <div>
                        <h3>Make a Payment</h3>
                        <p>
                            Pay securely using Razorpay
                        </p>
                    </div>

                    <span className="payment-icon">💳</span>

                </div>

                {unpaidOrders.length === 0 ? (

                    <div className="no-pending-payment">
                        No unpaid placed orders available.
                    </div>

                ) : (

                    <form onSubmit={makePayment}>

                        <div className="payment-form-grid">

                            <div className="payment-form-group">

                                <label>Select Order</label>

                                <select
                                    value={selectedOrderId}
                                    onChange={(e) =>
                                        setSelectedOrderId(e.target.value)
                                    }
                                    required
                                    disabled={paying}
                                >

                                    <option value="">
                                        Choose an order
                                    </option>

                                    {unpaidOrders.map(order => (

                                        <option
                                            key={order.orderId}
                                            value={order.orderId}
                                        >
                                            {order.orderNumber} - ₹
                                            {Number(
                                                order.totalAmount || 0
                                            ).toFixed(2)}
                                        </option>

                                    ))}

                                </select>

                            </div>

                        </div>

                        <button
                            type="submit"
                            className="make-payment-btn"
                            disabled={paying || !selectedOrderId}
                        >
                            {paying
                                ? "Opening Razorpay..."
                                : "Pay Securely"}
                        </button>

                        <p className="payment-test-note">
                            Secure checkout powered by Razorpay.
                            UPI, Cards and Net Banking are available
                            according to your Razorpay account settings.
                        </p>

                    </form>

                )}

            </div>

            {/* Payment History */}
            <div className="payment-history-section">

                <div className="payment-history-heading">

                    <h3>Payment History</h3>

                    <span>
                        {payments.length} Transactions
                    </span>

                </div>

                {payments.length === 0 ? (

                    <div className="payments-empty">

                        <div className="payments-empty-icon">
                            💳
                        </div>

                        <h3>No Payments Found</h3>

                        <p>
                            Your payment transactions will appear here.
                        </p>

                    </div>

                ) : (

                    <div className="payments-table-wrapper">

                        <table className="payments-table">

                            <thead>
                                <tr>
                                    <th>Transaction ID</th>
                                    <th>Order Number</th>
                                    <th>Date</th>
                                    <th>Payment Method</th>
                                    <th>Amount</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>

                                {payments.map(payment => (

                                    <tr key={payment.paymentId}>

                                        <td className="transaction-id">
                                            {payment.transactionId}
                                        </td>

                                        <td>
                                            {payment.orderNumber}
                                        </td>

                                        <td>
                                            {formatDate(payment.createdAt)}
                                        </td>

                                        <td>
                                            {payment.paymentMethod}
                                        </td>

                                        <td className="payment-amount">
                                            ₹{Number(
                                                payment.amount || 0
                                            ).toFixed(2)}
                                        </td>

                                        <td>

                                            <span
                                                className={`payment-status ${getStatusClass(
                                                    payment.paymentStatus
                                                )}`}
                                            >
                                                {payment.paymentStatus}
                                            </span>

                                        </td>

                                        <td>

                                            <button
                                                className="payment-view-btn"
                                                onClick={() =>
                                                    viewPaymentDetails(
                                                        payment.paymentId
                                                    )
                                                }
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

            {/* Payment Details Modal */}
            {selectedPayment && (

                <div className="payment-modal-overlay">

                    <div className="payment-details-modal">

                        <div className="payment-modal-header">

                            <div>
                                <h3>Payment Details</h3>
                                <p>Transaction Information</p>
                            </div>

                            <button
                                className="payment-modal-close"
                                onClick={() => setSelectedPayment(null)}
                            >
                                ×
                            </button>

                        </div>

                        <div className="payment-detail-list">

                            <div>
                                <span>Payment ID</span>
                                <strong>
                                    {selectedPayment.paymentId}
                                </strong>
                            </div>

                            <div>
                                <span>Order Number</span>
                                <strong>
                                    {selectedPayment.orderNumber}
                                </strong>
                            </div>

                            <div>
                                <span>Transaction ID</span>
                                <strong>
                                    {selectedPayment.transactionId}
                                </strong>
                            </div>

                            <div>
                                <span>Payment Method</span>
                                <strong>
                                    {selectedPayment.paymentMethod}
                                </strong>
                            </div>

                            <div>
                                <span>Payment Date</span>
                                <strong>
                                    {formatDate(selectedPayment.createdAt)}
                                </strong>
                            </div>

                            <div>
                                <span>Payment Status</span>
                                <strong>
                                    <span
                                        className={`payment-status ${getStatusClass(
                                            selectedPayment.paymentStatus
                                        )}`}
                                    >
                                        {selectedPayment.paymentStatus}
                                    </span>
                                </strong>
                            </div>

                            <div className="payment-detail-total">
                                <span>Amount Paid</span>
                                <strong>
                                    ₹{Number(
                                        selectedPayment.amount || 0
                                    ).toFixed(2)}
                                </strong>
                            </div>

                        </div>

                        <button
                            className="payment-modal-close-btn"
                            onClick={() => setSelectedPayment(null)}
                        >
                            Close
                        </button>

                    </div>

                </div>

            )}

        </div>

    );
}

export default CustomerPayments;
