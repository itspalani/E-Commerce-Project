
import React, { useEffect, useState } from "react";
import api from "../api/api";
import "./CustomerAddresses.css";

const emptyForm = {
    fullName: "",
    phone: "",
    addressLine: "",
    city: "",
    state: "",
    postalCode: "",
    country: "",
    defaultAddress: false
};

function CustomerAddresses() {
    const [addresses, setAddresses] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        loadAddresses();
    }, []);

    const loadAddresses = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/api/addresses");
            setAddresses(Array.isArray(response.data) ? response.data : []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load addresses"
            );
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setForm({
            ...form,
            [name]: type === "checkbox" ? checked : value
        });
    };

    const openAddForm = () => {
        setEditingId(null);
        setForm(emptyForm);
        setError("");
        setSuccess("");
        setShowForm(true);
    };

    const openEditForm = (address) => {
        setEditingId(address.addressId);

        setForm({
            fullName: address.fullName || "",
            phone: address.phone || "",
            addressLine: address.addressLine || "",
            city: address.city || "",
            state: address.state || "",
            postalCode: address.postalCode || "",
            country: address.country || "",
            defaultAddress: address.defaultAddress || false
        });

        setError("");
        setSuccess("");
        setShowForm(true);
    };

    const closeForm = () => {
        setShowForm(false);
        setEditingId(null);
        setForm(emptyForm);
        setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            if (editingId) {
                await api.put(`/api/addresses/${editingId}`, form);
                setSuccess("Address updated successfully");
            } else {
                await api.post("/api/addresses", form);
                setSuccess("Address added successfully");
            }

            closeForm();
            await loadAddresses();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save address"
            );
        } finally {
            setSaving(false);
        }
    };

    const handleSetDefault = async (addressId) => {
        try {
            setError("");
            setSuccess("");

            await api.patch(`/api/addresses/${addressId}/default`);

            setSuccess("Default address updated successfully");
            await loadAddresses();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to set default address"
            );
        }
    };

    const handleDelete = async (addressId) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this address?"
        );

        if (!confirmDelete) return;

        try {
            setError("");
            setSuccess("");

            await api.delete(`/api/addresses/${addressId}`);

            setSuccess("Address deleted successfully");
            await loadAddresses();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete address"
            );
        }
    };

    return (
        <div className="customer-addresses">

            <div className="addresses-header">
                <div>
                    <h2>My Addresses</h2>
                    <p>Manage your delivery addresses</p>
                </div>

                <button
                    className="address-add-btn"
                    onClick={openAddForm}
                >
                    + Add New Address
                </button>
            </div>

            {error && (
                <div className="address-alert address-error">
                    {error}
                </div>
            )}

            {success && (
                <div className="address-alert address-success">
                    {success}
                </div>
            )}

            {loading ? (
                <div className="address-loading">
                    Loading addresses...
                </div>
            ) : addresses.length === 0 ? (
                <div className="address-empty">
                    <div className="address-empty-icon">⌂</div>
                    <h3>No Addresses Found</h3>
                    <p>Add your first delivery address.</p>

                    <button
                        className="address-add-btn"
                        onClick={openAddForm}
                    >
                        Add Address
                    </button>
                </div>
            ) : (
                <div className="address-grid">
                    {addresses.map((address) => (
                        <div
                            className="address-card"
                            key={address.addressId}
                        >
                            <div className="address-card-top">
                                <div className="address-user-icon">
                                    {address.fullName?.charAt(0)?.toUpperCase() || "U"}
                                </div>

                                {address.defaultAddress && (
                                    <span className="default-address-badge">
                                        Default Address
                                    </span>
                                )}
                            </div>

                            <h3>{address.fullName}</h3>

                            <p className="address-phone">
                                Phone: {address.phone}
                            </p>

                            <div className="address-details">
                                <p>{address.addressLine}</p>
                                <p>
                                    {address.city}, {address.state}
                                </p>
                                <p>
                                    {address.postalCode}, {address.country}
                                </p>
                            </div>

                            <div className="address-card-actions">
                                <button
                                    className="address-edit-btn"
                                    onClick={() => openEditForm(address)}
                                >
                                    Edit
                                </button>

                                <button
                                    className="address-delete-btn"
                                    onClick={() => handleDelete(address.addressId)}
                                >
                                    Delete
                                </button>

                                {!address.defaultAddress && (
                                    <button
                                        className="address-default-btn"
                                        onClick={() => handleSetDefault(address.addressId)}
                                    >
                                        Set Default
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {showForm && (
                <div className="address-modal-overlay">
                    <div className="address-modal">

                        <div className="address-modal-header">
                            <div>
                                <h2>
                                    {editingId ? "Edit Address" : "Add New Address"}
                                </h2>
                                <p>Enter your delivery address details</p>
                            </div>

                            <button
                                className="address-close-btn"
                                onClick={closeForm}
                                type="button"
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="address-form-grid">

                                <div className="address-form-group">
                                    <label>Full Name *</label>
                                    <input
                                        type="text"
                                        name="fullName"
                                        value={form.fullName}
                                        onChange={handleChange}
                                        placeholder="Enter full name"
                                        required
                                    />
                                </div>

                                <div className="address-form-group">
                                    <label>Phone Number *</label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={form.phone}
                                        onChange={handleChange}
                                        placeholder="Enter phone number"
                                        required
                                    />
                                </div>

                                <div className="address-form-group full-width">
                                    <label>Address Line *</label>
                                    <textarea
                                        name="addressLine"
                                        value={form.addressLine}
                                        onChange={handleChange}
                                        placeholder="House number, street, area"
                                        rows="3"
                                        required
                                    />
                                </div>

                                <div className="address-form-group">
                                    <label>City *</label>
                                    <input
                                        type="text"
                                        name="city"
                                        value={form.city}
                                        onChange={handleChange}
                                        placeholder="Enter city"
                                        required
                                    />
                                </div>

                                <div className="address-form-group">
                                    <label>State *</label>
                                    <input
                                        type="text"
                                        name="state"
                                        value={form.state}
                                        onChange={handleChange}
                                        placeholder="Enter state"
                                        required
                                    />
                                </div>

                                <div className="address-form-group">
                                    <label>Postal Code *</label>
                                    <input
                                        type="text"
                                        name="postalCode"
                                        value={form.postalCode}
                                        onChange={handleChange}
                                        placeholder="Enter postal code"
                                        required
                                    />
                                </div>

                                <div className="address-form-group">
                                    <label>Country *</label>
                                    <input
                                        type="text"
                                        name="country"
                                        value={form.country}
                                        onChange={handleChange}
                                        placeholder="Enter country"
                                        required
                                    />
                                </div>

                            </div>

                            <label className="address-default-checkbox">
                                <input
                                    type="checkbox"
                                    name="defaultAddress"
                                    checked={form.defaultAddress}
                                    onChange={handleChange}
                                />
                                Set as default address
                            </label>

                            <div className="address-form-actions">
                                <button
                                    type="button"
                                    className="address-cancel-btn"
                                    onClick={closeForm}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="address-save-btn"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingId
                                            ? "Update Address"
                                            : "Save Address"}
                                </button>
                            </div>
                        </form>

                    </div>
                </div>
            )}

        </div>
    );
}

export default CustomerAddresses;
