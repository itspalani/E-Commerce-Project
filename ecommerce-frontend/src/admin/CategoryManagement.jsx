
import React, { useEffect, useMemo, useState } from "react";
import api from "../api/api";
import "./CategoryManagement.css";

const initialForm = {
    categoryName: "",
    description: ""
};

function CategoryManagement() {
    const [categories, setCategories] = useState([]);
    const [form, setForm] = useState(initialForm);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    // LOAD CATEGORIES
    const loadCategories = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await api.get("/api/categories");

            setCategories(
                Array.isArray(response.data) ? response.data : []
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Unable to load categories."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadCategories();
    }, []);

    // SEARCH AND FILTER
    const filteredCategories = useMemo(() => {
        return categories.filter(category => {
            const matchesSearch =
                category.categoryName
                    ?.toLowerCase()
                    .includes(search.toLowerCase()) ||
                category.description
                    ?.toLowerCase()
                    .includes(search.toLowerCase());

            const matchesStatus =
                statusFilter === "ALL" ||
                (statusFilter === "ACTIVE" && category.active === true) ||
                (statusFilter === "INACTIVE" && category.active === false);

            return matchesSearch && matchesStatus;
        });
    }, [categories, search, statusFilter]);

    // STATISTICS
    const totalCategories = categories.length;

    const activeCategories = categories.filter(
        category => category.active === true
    ).length;

    const inactiveCategories = categories.filter(
        category => category.active === false
    ).length;

    // DATE FORMAT
    const formatDate = (date) => {
        if (!date) return "-";

        const value = new Date(date);

        if (Number.isNaN(value.getTime())) return "-";

        return value.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    // INPUT CHANGE
    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    };

    // OPEN ADD FORM
    const openAddForm = () => {
        setEditingId(null);
        setForm(initialForm);
        setError("");
        setSuccess("");
        setShowForm(true);
    };

    // OPEN EDIT FORM
    const openEditForm = (category) => {
        setEditingId(category.categoryId);

        setForm({
            categoryName: category.categoryName || "",
            description: category.description || ""
        });

        setError("");
        setSuccess("");
        setShowForm(true);
    };

    // CLOSE FORM
    const closeForm = () => {
        setShowForm(false);
        setEditingId(null);
        setForm(initialForm);
    };

    // ADD OR UPDATE
    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        const categoryName = form.categoryName.trim();
        const description = form.description.trim();

        if (!categoryName) {
            setError("Category name is required.");
            return;
        }

        if (categoryName.length > 100) {
            setError("Category name cannot exceed 100 characters.");
            return;
        }

        const categoryData = {
            categoryName,
            description
        };

        try {
            setSaving(true);

            if (editingId) {
                await api.put(
                    `/api/categories/${editingId}`,
                    categoryData
                );

                setSuccess("Category updated successfully.");
            } else {
                await api.post(
                    "/api/categories",
                    categoryData
                );

                setSuccess("Category added successfully.");
            }

            closeForm();
            await loadCategories();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Unable to save category. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    // DELETE CATEGORY
    const handleDelete = async (category) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${category.categoryName}"?`
        );

        if (!confirmed) return;

        setError("");
        setSuccess("");

        try {
            await api.delete(
                `/api/categories/${category.categoryId}`
            );

            setSuccess("Category deleted successfully.");

            await loadCategories();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Unable to delete category. It may be linked to products."
            );
        }
    };

    return (
        <div className="cm-page">

            {/* HEADER */}
            <div className="cm-heading">
                <div>
                    <span className="cm-eyebrow">
                        PRODUCT MANAGEMENT
                    </span>

                    <h2>Categories</h2>

                    <p>
                        Manage your store product categories.
                    </p>
                </div>

                <button
                    type="button"
                    className="cm-add-button"
                    onClick={openAddForm}
                >
                    <span>+</span>
                    Add Category
                </button>
            </div>

            {/* ALERT */}
            {error && (
                <div className="cm-alert cm-alert-error">
                    <span>!</span>
                    {error}

                    <button
                        type="button"
                        onClick={() => setError("")}
                    >
                        ×
                    </button>
                </div>
            )}

            {success && (
                <div className="cm-alert cm-alert-success">
                    <span>✓</span>
                    {success}

                    <button
                        type="button"
                        onClick={() => setSuccess("")}
                    >
                        ×
                    </button>
                </div>
            )}

            {/* STATISTICS */}
            <div className="cm-stats-grid">

                <div className="cm-stat-card">
                    <div className="cm-stat-icon cm-purple">
                        ▦
                    </div>

                    <span>Total Categories</span>
                    <h3>{totalCategories}</h3>
                    <small>All store categories</small>
                </div>

                <div className="cm-stat-card">
                    <div className="cm-stat-icon cm-green">
                        ✓
                    </div>

                    <span>Active Categories</span>
                    <h3>{activeCategories}</h3>
                    <small>Currently active</small>
                </div>

                <div className="cm-stat-card">
                    <div className="cm-stat-icon cm-orange">
                        ◷
                    </div>

                    <span>Inactive Categories</span>
                    <h3>{inactiveCategories}</h3>
                    <small>Currently inactive</small>
                </div>

            </div>

            {/* CATEGORY TABLE */}
            <div className="cm-panel">

                <div className="cm-panel-heading">
                    <div>
                        <span className="cm-panel-eyebrow">
                            CATEGORY LIST
                        </span>

                        <h3>All Categories</h3>
                    </div>

                    <button
                        type="button"
                        className="cm-refresh-button"
                        onClick={loadCategories}
                        disabled={loading}
                    >
                        ↻ Refresh
                    </button>
                </div>

                {/* SEARCH */}
                <div className="cm-filters">

                    <div className="cm-search">
                        <span>⌕</span>

                        <input
                            type="text"
                            placeholder="Search category name or description..."
                            value={search}
                            onChange={event =>
                                setSearch(event.target.value)
                            }
                        />
                    </div>

                    <select
                        className="cm-status-filter"
                        value={statusFilter}
                        onChange={event =>
                            setStatusFilter(event.target.value)
                        }
                    >
                        <option value="ALL">All Status</option>
                        <option value="ACTIVE">Active</option>
                        <option value="INACTIVE">Inactive</option>
                    </select>

                </div>

                {/* TABLE */}
                {loading ? (
                    <div className="cm-loading">
                        <div className="cm-spinner"></div>
                        <p>Loading categories...</p>
                    </div>
                ) : filteredCategories.length === 0 ? (
                    <div className="cm-empty">
                        <div className="cm-empty-icon">▦</div>

                        <h4>No Categories Found</h4>

                        <p>
                            {search || statusFilter !== "ALL"
                                ? "Try changing your search or filter."
                                : "Start by adding your first category."}
                        </p>

                        {!search && statusFilter === "ALL" && (
                            <button
                                type="button"
                                onClick={openAddForm}
                            >
                                + Add Category
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="cm-table-scroll">

                        <table className="cm-table">

                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>CATEGORY NAME</th>
                                    <th>DESCRIPTION</th>
                                    <th>CREATED DATE</th>
                                    <th>STATUS</th>
                                    <th>ACTIONS</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredCategories.map(category => (
                                    <tr key={category.categoryId}>

                                        <td>
                                            <strong>
                                                #{category.categoryId}
                                            </strong>
                                        </td>

                                        <td>
                                            <div className="cm-category-name">
                                                <div className="cm-category-icon">
                                                    ▦
                                                </div>

                                                <strong>
                                                    {category.categoryName}
                                                </strong>
                                            </div>
                                        </td>

                                        <td className="cm-description">
                                            {category.description || "-"}
                                        </td>

                                        <td>
                                            {formatDate(category.createdAt)}
                                        </td>

                                        <td>
                                            <span className={`cm-status ${
                                                category.active
                                                    ? "cm-active"
                                                    : "cm-inactive"
                                            }`}>
                                                {category.active
                                                    ? "Active"
                                                    : "Inactive"}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="cm-actions">

                                                <button
                                                    type="button"
                                                    className="cm-edit-button"
                                                    onClick={() =>
                                                        openEditForm(category)
                                                    }
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    type="button"
                                                    className="cm-delete-button"
                                                    onClick={() =>
                                                        handleDelete(category)
                                                    }
                                                >
                                                    Delete
                                                </button>

                                            </div>
                                        </td>

                                    </tr>
                                ))}
                            </tbody>

                        </table>
                    </div>
                )}

                <div className="cm-table-footer">
                    Showing {filteredCategories.length} of {totalCategories} categories
                </div>

            </div>

            {/* ADD / EDIT MODAL */}
            {showForm && (
                <div
                    className="cm-modal-overlay"
                    onClick={event => {
                        if (event.target === event.currentTarget) {
                            closeForm();
                        }
                    }}
                >
                    <div className="cm-modal">

                        <div className="cm-modal-heading">
                            <div>
                                <span className="cm-eyebrow">
                                    CATEGORY MANAGEMENT
                                </span>

                                <h3>
                                    {editingId
                                        ? "Edit Category"
                                        : "Add New Category"}
                                </h3>

                                <p>
                                    Enter the category information below.
                                </p>
                            </div>

                            <button
                                type="button"
                                className="cm-close-button"
                                onClick={closeForm}
                            >
                                ×
                            </button>
                        </div>

                        <form
                            className="cm-form"
                            onSubmit={handleSubmit}
                        >

                            <div className="cm-form-group">
                                <label htmlFor="categoryName">
                                    Category Name *
                                </label>

                                <input
                                    id="categoryName"
                                    type="text"
                                    name="categoryName"
                                    placeholder="Example: Electronics"
                                    value={form.categoryName}
                                    onChange={handleChange}
                                    maxLength={100}
                                    required
                                />

                                <small>
                                    Maximum 100 characters.
                                </small>
                            </div>

                            <div className="cm-form-group">
                                <label htmlFor="description">
                                    Description
                                </label>

                                <textarea
                                    id="description"
                                    name="description"
                                    placeholder="Enter category description..."
                                    value={form.description}
                                    onChange={handleChange}
                                    rows={4}
                                />
                            </div>

                            <div className="cm-form-actions">

                                <button
                                    type="button"
                                    className="cm-cancel-button"
                                    onClick={closeForm}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="cm-submit-button"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingId
                                            ? "Update Category"
                                            : "Save Category"}
                                </button>

                            </div>

                        </form>

                    </div>
                </div>
            )}

        </div>
    );
}

export default CategoryManagement;
