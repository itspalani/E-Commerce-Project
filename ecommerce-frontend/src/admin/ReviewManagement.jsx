
import React, { useEffect, useMemo, useState } from "react";
import api from "../api/api";
import "./ReviewManagement.css";

function ReviewManagement() {
  const [reviews, setReviews] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/admin/reviews");
      setReviews(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load reviews"
      );
    } finally {
      setLoading(false);
    }
  };

  const deleteReview = async (reviewId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this review?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/api/admin/reviews/${reviewId}`);

      setReviews((previous) =>
        previous.filter((review) => review.reviewId !== reviewId)
      );

      alert("Review deleted successfully");
    } catch (err) {
      alert(
        err.response?.data?.message || "Failed to delete review"
      );
    }
  };

  const filteredReviews = useMemo(() => {
    const value = search.toLowerCase().trim();

    if (!value) return reviews;

    return reviews.filter((review) =>
      [
        review.customerName,
        review.productName,
        review.comment,
        review.rating
      ]
        .join(" ")
        .toLowerCase()
        .includes(value)
    );
  }, [reviews, search]);

  const averageRating =
    reviews.length > 0
      ? (
          reviews.reduce(
            (total, review) => total + Number(review.rating || 0),
            0
          ) / reviews.length
        ).toFixed(2)
      : "0.00";

  const renderStars = (rating) => {
    return (
      <span className="review-stars">
        {"★".repeat(Number(rating) || 0)}
        <span className="empty-stars">
          {"★".repeat(5 - (Number(rating) || 0))}
        </span>
      </span>
    );
  };

  return (
    <div className="review-management">

      <div className="review-header">
        <div>
          <h2>Reviews Management</h2>
          <p>Manage customer product reviews and ratings</p>
        </div>

        <button
          className="review-refresh-btn"
          onClick={fetchReviews}
        >
          Refresh
        </button>
      </div>

      <div className="review-stats">

        <div className="review-stat-card">
          <span>Total Reviews</span>
          <h2>{reviews.length}</h2>
        </div>

        <div className="review-stat-card">
          <span>Average Rating</span>
          <h2>{averageRating} / 5</h2>
        </div>

        <div className="review-stat-card">
          <span>5 Star Reviews</span>
          <h2>
            {reviews.filter((review) => Number(review.rating) === 5).length}
          </h2>
        </div>

        <div className="review-stat-card">
          <span>Low Ratings</span>
          <h2>
            {reviews.filter((review) => Number(review.rating) <= 2).length}
          </h2>
        </div>

      </div>

      <div className="review-table-container">

        <div className="review-toolbar">
          <h3>Customer Reviews</h3>

          <input
            type="text"
            placeholder="Search customer, product or comment..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="review-message">Loading reviews...</div>
        ) : error ? (
          <div className="review-error">{error}</div>
        ) : filteredReviews.length === 0 ? (
          <div className="review-message">No reviews found</div>
        ) : (

          <div className="review-table-scroll">
            <table className="review-table">

              <thead>
                <tr>
                  <th>ID</th>
                  <th>Customer</th>
                  <th>Product</th>
                  <th>Rating</th>
                  <th>Comment</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredReviews.map((review) => (
                  <tr key={review.reviewId}>

                    <td>#{review.reviewId}</td>

                    <td>
                      <strong>{review.customerName || "Customer"}</strong>
                    </td>

                    <td>{review.productName || "Product"}</td>

                    <td>
                      <div className="review-rating">
                        {renderStars(review.rating)}
                        <span>{review.rating}/5</span>
                      </div>
                    </td>

                    <td className="review-comment">
                      {review.comment || "No comment"}
                    </td>

                    <td>
                      {review.createdAt
                        ? new Date(review.createdAt).toLocaleDateString()
                        : "-"}
                    </td>

                    <td>
                      <button
                        className="review-delete-btn"
                        onClick={() => deleteReview(review.reviewId)}
                      >
                        Delete
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}

        <div className="review-footer">
          Showing {filteredReviews.length} of {reviews.length} reviews
        </div>

      </div>

    </div>
  );
}

export default ReviewManagement;
