
import React, { useEffect, useMemo, useState } from "react";
import api from "../api/api";
import "./CouponManagement.css";

const emptyForm = {
    couponCode: "",
    description: "",
    discountType: "PERCENTAGE",
    discountValue: "",
    minimumOrderAmount: "0",
    maximumDiscount: "",
    startDate: "",
    endDate: "",
    usageLimit: "",
    active: true
};

function CouponManagement() {
    const [coupons, setCoupons] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const loadCoupons = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await api.get("/api/admin/coupons");
            setCoupons(Array.isArray(response.data) ? response.data : []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load coupons."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadCoupons();
    }, []);

    const filteredCoupons = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        return coupons.filter(coupon => {
            const matchesSearch =
                (coupon.couponCode || "").toLowerCase().includes(keyword) ||
                (coupon.description || "").toLowerCase().includes(keyword);

            const matchesStatus =
                statusFilter === "ALL" ||
                (statusFilter === "ACTIVE" && coupon.active) ||
                (statusFilter === "INACTIVE" && !coupon.active);

            return matchesSearch && matchesStatus;
        });
    }, [coupons, search, statusFilter]);

    const activeCount = coupons.filter(item => item.active).length;
    const inactiveCount = coupons.filter(item => !item.active).length;

    const formatCurrency = value =>
        new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2
        }).format(Number(value || 0));

    const formatDate = value => {
        if (!value) return "-";

        const date = new Date(value);

        return Number.isNaN(date.getTime())
            ? "-"
            : date.toLocaleString("en-IN", {
                dateStyle: "medium",
                timeStyle: "short"
            });
    };

    const openAddForm = () => {
        setEditingId(null);
        setForm({ ...emptyForm });
        setError("");
        setSuccess("");
        setShowForm(true);
    };

    const openEditForm = coupon => {
        setEditingId(coupon.couponId);

        const toDateTimeLocal = value => {
            if (!value) return "";

            const date = new Date(value);
            const offset = date.getTimezoneOffset() * 60000;

            return new Date(date.getTime() - offset)
                .toISOString()
                .slice(0, 16);
        };

        setForm({
            couponCode: coupon.couponCode || "",
            description: coupon.description || "",
            discountType: coupon.discountType || "PERCENTAGE",
            discountValue: coupon.discountValue ?? "",
            minimumOrderAmount: coupon.minimumOrderAmount ?? 0,
            maximumDiscount: coupon.maximumDiscount ?? "",
            startDate: toDateTimeLocal(coupon.startDate),
            endDate: toDateTimeLocal(coupon.endDate),
            usageLimit: coupon.usageLimit ?? "",
            active: coupon.active
        });

        setError("");
        setSuccess("");
        setShowForm(true);
    };

    const closeForm = () => {
        setShowForm(false);
        setEditingId(null);
        setForm({ ...emptyForm });
        setError("");
    };

    const handleChange = event => {
        const { name, value, type, checked } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: type === "checkbox" ? checked : value
        }));
    };

    const handleSubmit = async event => {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (!form.couponCode.trim() || !form.description.trim()) {
            setError("Please enter coupon code and description.");
            return;
        }

        if (!form.startDate || !form.endDate) {
            setError("Please select start date and end date.");
            return;
        }

        if (new Date(form.startDate) >= new Date(form.endDate)) {
            setError("End date must be after start date.");
            return;
        }

        if (Number(form.discountValue) <= 0) {
            setError("Discount value must be greater than zero.");
            return;
        }

        if (
            form.discountType === "PERCENTAGE" &&
            Number(form.discountValue) > 100
        ) {
            setError("Percentage discount cannot exceed 100.");
            return;
        }

        if (
            form.discountType === "FIXED" &&
            form.maximumDiscount !== ""
        ) {
            setError("Maximum discount is only for percentage coupons.");
            return;
        }

        const payload = {
            couponCode: form.couponCode.trim().toUpperCase(),
            description: form.description.trim(),
            discountType: form.discountType,
            discountValue: Number(form.discountValue),
            minimumOrderAmount: Number(form.minimumOrderAmount || 0),
            maximumDiscount:
                form.discountType === "PERCENTAGE" &&
                form.maximumDiscount !== ""
                    ? Number(form.maximumDiscount)
                    : null,
            startDate: `${form.startDate}:00`,
            endDate: `${form.endDate}:00`,
            usageLimit:
                form.usageLimit === "" ? null : Number(form.usageLimit),
            active: form.active
        };

        setSaving(true);

        try {
            if (editingId) {
                await api.put(
                    `/api/admin/coupons/${editingId}`,
                    payload
                );
                setSuccess("Coupon updated successfully.");
            } else {
                await api.post("/api/admin/coupons", payload);
                setSuccess("Coupon created successfully.");
            }

            closeForm();
            await loadCoupons();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Unable to save coupon."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleActivation = async coupon => {
        const nextStatus = !coupon.active;

        const confirmed = window.confirm(
            `Are you sure you want to ${
                nextStatus ? "activate" : "deactivate"
            } this coupon?`
        );

        if (!confirmed) return;

        setError("");
        setSuccess("");

        try {
            await api.patch(
                `/api/admin/coupons/${coupon.couponId}/activation`,
                { active: nextStatus }
            );

            setSuccess(
                nextStatus
                    ? "Coupon activated successfully."
                    : "Coupon deactivated successfully."
            );

            await loadCoupons();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update coupon status."
            );
        }
    };

    const handleDelete = async coupon => {
        const confirmed = window.confirm(
            `Delete coupon ${coupon.couponCode}? This action cannot be undone.`
        );

        if (!confirmed) return;

        setError("");
        setSuccess("");

        try {
            await api.delete(
                `/api/admin/coupons/${coupon.couponId}`
            );

            setSuccess("Coupon deleted successfully.");
            await loadCoupons();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete coupon."
            );
        }
    };

    return (
        <div className="coupon-management">

            <div className="cm-header">
                <div>
                    <span className="cm-eyebrow">SALES MANAGEMENT</span>
                    <h2>Coupons Management</h2>
                    <p>Create and manage discount coupons for customers.</p>
                </div>

                <div className="cm-header-actions">
                    <button
                        className="cm-refresh-btn"
                        onClick={loadCoupons}
                        disabled={loading}
                    >
                        ↻ Refresh
                    </button>

                    <button
                        className="cm-add-btn"
                        onClick={openAddForm}
                    >
                        + Add Coupon
                    </button>
                </div>
            </div>

            {error && !showForm && (
                <div className="cm-alert cm-error">
                    {error}
                    <button onClick={() => setError("")}>×</button>
                </div>
            )}

            {success && (
                <div className="cm-alert cm-success">
                    {success}
                    <button onClick={() => setSuccess("")}>×</button>
                </div>
            )}

            <div className="cm-stats">
                <div className="cm-stat-card">
                    <span className="cm-stat-icon purple">%</span>
                    <div>
                        <p>Total Coupons</p>
                        <h3>{coupons.length}</h3>
                    </div>
                </div>

                <div className="cm-stat-card">
                    <span className="cm-stat-icon green">✓</span>
                    <div>
                        <p>Active Coupons</p>
                        <h3>{activeCount}</h3>
                    </div>
                </div>

                <div className="cm-stat-card">
                    <span className="cm-stat-icon orange">○</span>
                    <div>
                        <p>Inactive Coupons</p>
                        <h3>{inactiveCount}</h3>
                    </div>
                </div>
            </div>

            <div className="cm-toolbar">
                <input
                    type="text"
                    placeholder="Search coupon code or description..."
                    value={search}
                    onChange={event => setSearch(event.target.value)}
                />

                <select
                    value={statusFilter}
                    onChange={event => setStatusFilter(event.target.value)}
                >
                    <option value="ALL">All Coupons</option>
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                </select>
            </div>

            <div className="cm-table-card">
                <div className="cm-table-heading">
                    <div>
                        <h3>All Coupons</h3>
                        <p>Manage your store discount offers</p>
                    </div>
                    <span>{filteredCoupons.length} coupons</span>
                </div>

                {loading ? (
                    <div className="cm-empty">Loading coupons...</div>
                ) : (
                    <div className="cm-table-scroll">
                        <table className="cm-table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Coupon</th>
                                    <th>Discount</th>
                                    <th>Minimum Order</th>
                                    <th>Usage</th>
                                    <th>Validity</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredCoupons.length === 0 ? (
                                    <tr>
                                        <td colSpan="8" className="cm-empty">
                                            No coupons found.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredCoupons.map((coupon, index) => (
                                        <tr key={coupon.couponId}>
                                            <td>{index + 1}</td>

                                            <td>
                                                <div className="cm-coupon-code">
                                                    <strong>{coupon.couponCode}</strong>
                                                    <span>{coupon.description}</span>
                                                </div>
                                            </td>

                                            <td>
                                                <strong className="cm-discount">
                                                    {coupon.discountType === "PERCENTAGE"
                                                        ? `${coupon.discountValue}%`
                                                        : formatCurrency(coupon.discountValue)}
                                                </strong>
                                                {coupon.maximumDiscount != null && (
                                                    <small className="cm-sub-text">
                                                        Max {formatCurrency(coupon.maximumDiscount)}
                                                    </small>
                                                )}
                                            </td>

                                            <td>
                                                {formatCurrency(coupon.minimumOrderAmount)}
                                            </td>

                                            <td>
                                                <strong>{coupon.usedCount || 0}</strong>
                                                <span className="cm-sub-text">
                                                    / {coupon.usageLimit ?? "Unlimited"}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="cm-validity">
                                                    <span>From: {formatDate(coupon.startDate)}</span>
                                                    <span>To: {formatDate(coupon.endDate)}</span>
                                                </div>
                                            </td>

                                            <td>
                                                <span className={`cm-status ${
                                                    coupon.active ? "active" : "inactive"
                                                }`}>
                                                    {coupon.active ? "ACTIVE" : "INACTIVE"}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="cm-actions">
                                                    <button
                                                        className="cm-edit-btn"
                                                        title="Edit coupon"
                                                        onClick={() => openEditForm(coupon)}
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        className="cm-toggle-btn"
                                                        title="Change status"
                                                        onClick={() => handleActivation(coupon)}
                                                    >
                                                        {coupon.active ? "Deactivate" : "Activate"}
                                                    </button>

                                                    <button
                                                        className="cm-delete-btn"
                                                        title="Delete coupon"
                                                        onClick={() => handleDelete(coupon)}
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {showForm && (
                <div className="cm-modal-overlay">
                    <div className="cm-modal">

                        <div className="cm-modal-header">
                            <div>
                                <span className="cm-eyebrow">COUPON DETAILS</span>
                                <h3>{editingId ? "Update Coupon" : "Create Coupon"}</h3>
                                <p>Enter the discount coupon information.</p>
                            </div>

                            <button
                                className="cm-close-btn"
                                onClick={closeForm}
                                type="button"
                            >
                                ×
                            </button>
                        </div>

                        {error && (
                            <div className="cm-alert cm-error">
                                {error}
                                <button onClick={() => setError("")}>×</button>
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>
                            <div className="cm-form-grid">

                                <div className="cm-form-group">
                                    <label>Coupon Code *</label>
                                    <input
                                        name="couponCode"
                                        value={form.couponCode}
                                        onChange={handleChange}
                                        placeholder="Example: SAVE20"
                                        maxLength="30"
                                        required
                                    />
                                </div>

                                <div className="cm-form-group">
                                    <label>Discount Type *</label>
                                    <select
                                        name="discountType"
                                        value={form.discountType}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="PERCENTAGE">Percentage (%)</option>
                                        <option value="FIXED">Fixed Amount (₹)</option>
                                    </select>
                                </div>

                                <div className="cm-form-group cm-full">
                                    <label>Description *</label>
                                    <input
                                        name="description"
                                        value={form.description}
                                        onChange={handleChange}
                                        placeholder="Enter coupon description"
                                        required
                                    />
                                </div>

                                <div className="cm-form-group">
                                    <label>
                                        Discount Value *
                                        {form.discountType === "PERCENTAGE" ? " (%)" : " (₹)"}
                                    </label>
                                    <input
                                        type="number"
                                        name="discountValue"
                                        value={form.discountValue}
                                        onChange={handleChange}
                                        min="0.01"
                                        step="0.01"
                                        max={form.discountType === "PERCENTAGE" ? "100" : undefined}
                                        required
                                    />
                                </div>

                                <div className="cm-form-group">
                                    <label>Minimum Order Amount (₹) *</label>
                                    <input
                                        type="number"
                                        name="minimumOrderAmount"
                                        value={form.minimumOrderAmount}
                                        onChange={handleChange}
                                        min="0"
                                        step="0.01"
                                        required
                                    />
                                </div>

                                {form.discountType === "PERCENTAGE" && (
                                    <div className="cm-form-group">
                                        <label>Maximum Discount (₹)</label>
                                        <input
                                            type="number"
                                            name="maximumDiscount"
                                            value={form.maximumDiscount}
                                            onChange={handleChange}
                                            min="0.01"
                                            step="0.01"
                                            placeholder="Optional"
                                        />
                                    </div>
                                )}

                                <div className="cm-form-group">
                                    <label>Usage Limit</label>
                                    <input
                                        type="number"
                                        name="usageLimit"
                                        value={form.usageLimit}
                                        onChange={handleChange}
                                        min="1"
                                        step="1"
                                        placeholder="Leave empty for unlimited"
                                    />
                                </div>

                                <div className="cm-form-group">
                                    <label>Start Date & Time *</label>
                                    <input
                                        type="datetime-local"
                                        name="startDate"
                                        value={form.startDate}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="cm-form-group">
                                    <label>End Date & Time *</label>
                                    <input
                                        type="datetime-local"
                                        name="endDate"
                                        value={form.endDate}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="cm-form-group cm-checkbox-group">
                                    <label className="cm-checkbox-label">
                                        <input
                                            type="checkbox"
                                            name="active"
                                            checked={form.active}
                                            onChange={handleChange}
                                        />
                                        <span>Coupon is active</span>
                                    </label>
                                </div>
                            </div>

                            <div className="cm-form-actions">
                                <button
                                    type="button"
                                    className="cm-cancel-btn"
                                    onClick={closeForm}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="cm-save-btn"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingId
                                            ? "Update Coupon"
                                            : "Create Coupon"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default CouponManagement;
