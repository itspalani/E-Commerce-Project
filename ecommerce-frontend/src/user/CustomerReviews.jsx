
import React, { useEffect, useState } from "react";
import api from "../api/api";
import "./CustomerReviews.css";

function CustomerReviews() {
    const [reviews, setReviews] = useState([]);
    const [eligibleProducts, setEligibleProducts] = useState([]);
    const [form, setForm] = useState({
        productId: "",
        rating: "5",
        comment: ""
    });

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

            const [reviewsResponse, ordersResponse] = await Promise.all([
                api.get("/api/reviews/my"),
                api.get("/api/orders")
            ]);

            const myReviews = Array.isArray(reviewsResponse.data)
                ? reviewsResponse.data
                : [];

            const orders = Array.isArray(ordersResponse.data)
                ? ordersResponse.data
                : [];

            setReviews(myReviews);

            const reviewedProductIds = new Set(
                myReviews.map(review => Number(review.productId))
            );

            const deliveredProducts = orders
                .filter(order => order.status === "DELIVERED")
                .flatMap(order => Array.isArray(order.items) ? order.items : [])
                .filter(item => !reviewedProductIds.has(Number(item.productId)));

            const uniqueProducts = Array.from(
                new Map(
                    deliveredProducts.map(item => [
                        Number(item.productId),
                        {
                            productId: item.productId,
                            productName: item.productName
                        }
                    ])
                ).values()
            );

            setEligibleProducts(uniqueProducts);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Unable to load reviews"
            );
        } finally {
            setLoading(false);
        }
    };

    const openForm = () => {
        setForm({
            productId: eligibleProducts[0]?.productId || "",
            rating: "5",
            comment: ""
        });

        setError("");
        setSuccess("");
        setShowForm(true);
    };

    const closeForm = () => {
        setShowForm(false);
        setForm({
            productId: "",
            rating: "5",
            comment: ""
        });
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!form.productId) {
            setError("Please select a product");
            return;
        }

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            await api.post("/api/reviews", {
                productId: Number(form.productId),
                rating: Number(form.rating),
                comment: form.comment.trim()
            });

            closeForm();
            setSuccess("Review added successfully");
            await loadData();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Unable to add review"
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (reviewId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this review?"
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            await api.delete(`/api/reviews/${reviewId}`);

            setSuccess("Review deleted successfully");
            await loadData();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Unable to delete review"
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

    const renderStars = (rating) => {
        return (
            <span className="customer-review-stars">
                {"★".repeat(Number(rating) || 0)}
                <span className="customer-review-empty-stars">
                    {"★".repeat(5 - (Number(rating) || 0))}
                </span>
            </span>
        );
    };

    const averageRating = reviews.length
        ? (
            reviews.reduce(
                (total, review) => total + Number(review.rating || 0),
                0
            ) / reviews.length
        ).toFixed(1)
        : "0.0";

    return (
        <div className="customer-reviews">

            <div className="customer-reviews-header">
                <div>
                    <h2>My Reviews</h2>
                    <p>Share your experience about purchased products</p>
                </div>

                <button
                    className="customer-review-add-btn"
                    onClick={openForm}
                    disabled={eligibleProducts.length === 0}
                >
                    + Write a Review
                </button>
            </div>

            {error && (
                <div className="customer-review-alert customer-review-error">
                    {error}
                </div>
            )}

            {success && (
                <div className="customer-review-alert customer-review-success">
                    {success}
                </div>
            )}

            <div className="customer-review-summary">
                <div className="customer-review-summary-card">
                    <span>Total Reviews</span>
                    <h3>{reviews.length}</h3>
                </div>

                <div className="customer-review-summary-card">
                    <span>Average Rating Given</span>
                    <h3>{averageRating} / 5</h3>
                </div>

                <div className="customer-review-summary-card">
                    <span>Products Eligible to Review</span>
                    <h3>{eligibleProducts.length}</h3>
                </div>
            </div>

            <div className="customer-review-content">
                <div className="customer-review-content-header">
                    <div>
                        <h3>Review History</h3>
                        <p>Reviews you have submitted</p>
                    </div>

                    <button
                        className="customer-review-refresh-btn"
                        onClick={loadData}
                        disabled={loading}
                    >
                        Refresh
                    </button>
                </div>

                {loading ? (
                    <div className="customer-review-empty">
                        Loading reviews...
                    </div>
                ) : reviews.length === 0 ? (
                    <div className="customer-review-empty">
                        <div className="customer-review-empty-icon">★</div>
                        <h3>No Reviews Yet</h3>
                        <p>
                            After an order is delivered, you can write
                            a review for the products you purchased.
                        </p>
                    </div>
                ) : (
                    <div className="customer-review-list">
                        {reviews.map(review => (
                            <div
                                className="customer-review-card"
                                key={review.reviewId}
                            >
                                <div className="customer-review-card-top">
                                    <div>
                                        <h3>{review.productName}</h3>
                                        <span className="customer-review-date">
                                            Reviewed on {formatDate(review.createdAt)}
                                        </span>
                                    </div>

                                    <span className="customer-review-id">
                                        Review #{review.reviewId}
                                    </span>
                                </div>

                                <div className="customer-review-rating">
                                    {renderStars(review.rating)}
                                    <strong>{review.rating}/5</strong>
                                </div>

                                <p className="customer-review-comment">
                                    {review.comment || "No comment added."}
                                </p>

                                <div className="customer-review-card-footer">
                                    <span>Product ID: {review.productId}</span>

                                    <button
                                        className="customer-review-delete-btn"
                                        onClick={() => handleDelete(review.reviewId)}
                                    >
                                        Delete Review
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {showForm && (
                <div
                    className="customer-review-modal-overlay"
                    onClick={closeForm}
                >
                    <div
                        className="customer-review-modal"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="customer-review-modal-header">
                            <div>
                                <h2>Write a Review</h2>
                                <p>Rate a product from your delivered orders</p>
                            </div>

                            <button
                                type="button"
                                className="customer-review-close-btn"
                                onClick={closeForm}
                            >
                                ×
                            </button>
                        </div>

                        {eligibleProducts.length === 0 ? (
                            <div className="customer-review-no-products">
                                <h3>No Products Available</h3>
                                <p>
                                    You can review a product only after its
                                    order has been delivered. You can submit
                                    only one review per product.
                                </p>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit}>
                                <div className="customer-review-form-group">
                                    <label>Select Product *</label>

                                    <select
                                        name="productId"
                                        value={form.productId}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="">Choose a product</option>

                                        {eligibleProducts.map(product => (
                                            <option
                                                key={product.productId}
                                                value={product.productId}
                                            >
                                                {product.productName}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="customer-review-form-group">
                                    <label>Rating *</label>

                                    <select
                                        name="rating"
                                        value={form.rating}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="5">5 - Excellent</option>
                                        <option value="4">4 - Very Good</option>
                                        <option value="3">3 - Good</option>
                                        <option value="2">2 - Fair</option>
                                        <option value="1">1 - Poor</option>
                                    </select>
                                </div>

                                <div className="customer-review-form-group">
                                    <label>Comment</label>

                                    <textarea
                                        name="comment"
                                        value={form.comment}
                                        onChange={handleChange}
                                        placeholder="Write your experience..."
                                        rows="5"
                                        maxLength="1000"
                                    />

                                    <span className="customer-review-character-count">
                                        {form.comment.length}/1000 characters
                                    </span>
                                </div>

                                <div className="customer-review-form-actions">
                                    <button
                                        type="button"
                                        className="customer-review-cancel-btn"
                                        onClick={closeForm}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className="customer-review-submit-btn"
                                        disabled={saving}
                                    >
                                        {saving ? "Submitting..." : "Submit Review"}
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            )}

        </div>
    );
}

export default CustomerReviews;
