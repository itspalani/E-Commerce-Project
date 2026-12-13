
import React, { useEffect, useMemo, useState } from "react";
import api from "../api/api";
import "./ProductManagement.css";

const initialForm = {
    productName: "",
    description: "",
    price: "",
    stock: "",
    imageUrl: "",
    categoryId: ""
};

function ProductManagement() {

    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);

    const [form, setForm] = useState(initialForm);

    const [search, setSearch] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("ALL");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    // Load Products And Categories
    const loadData = async () => {

        setLoading(true);
        setError("");

        const results = await Promise.allSettled([
            api.get("/api/products"),
            api.get("/api/categories")
        ]);

        if (results[0].status === "fulfilled") {
            setProducts(
                Array.isArray(results[0].value.data)
                    ? results[0].value.data
                    : []
            );
        } else {
            setError(
                results[0].reason?.response?.data?.message ||
                "Unable to load products."
            );
        }

        if (results[1].status === "fulfilled") {
            setCategories(
                Array.isArray(results[1].value.data)
                    ? results[1].value.data
                    : []
            );
        }

        setLoading(false);
    };

    useEffect(() => {
        loadData();
    }, []);

    // Search And Category Filter
    const filteredProducts = useMemo(() => {

        return products.filter(product => {

            const matchesSearch =
                product.productName
                    ?.toLowerCase()
                    .includes(search.toLowerCase());

            const matchesCategory =
                categoryFilter === "ALL" ||
                String(product.categoryId) === categoryFilter;

            return matchesSearch && matchesCategory;
        });

    }, [products, search, categoryFilter]);

    // Statistics
    const totalProducts = products.length;

    const activeProducts = products.filter(
        product => product.active === true
    ).length;

    const lowStockProducts = products.filter(
        product => Number(product.stock) <= 5
    ).length;

    const totalStock = products.reduce(
        (total, product) => total + Number(product.stock || 0),
        0
    );

    // Currency Format
    const formatCurrency = (amount) => {

        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2
        }).format(Number(amount) || 0);
    };

    // Input Change
    const handleChange = (event) => {

        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    };

    // Open Add Form
    const openAddForm = () => {

        setEditingId(null);
        setForm(initialForm);
        setError("");
        setSuccess("");
        setShowForm(true);
    };

    // Open Edit Form
    const openEditForm = (product) => {

        setEditingId(product.productId);

        setForm({
            productName: product.productName || "",
            description: product.description || "",
            price: String(product.price ?? ""),
            stock: String(product.stock ?? ""),
            imageUrl: product.imageUrl || "",
            categoryId: String(product.categoryId || "")
        });

        setError("");
        setSuccess("");
        setShowForm(true);
    };

    // Close Form
    const closeForm = () => {

        setShowForm(false);
        setEditingId(null);
        setForm(initialForm);
        setError("");
    };

    // Add Or Update Product
    const handleSubmit = async (event) => {

        event.preventDefault();

        setError("");
        setSuccess("");

        const price = Number(form.price);
        const stock = Number(form.stock);
        const categoryId = Number(form.categoryId);

        if (!form.productName.trim()) {
            setError("Product name is required.");
            return;
        }

        if (!Number.isFinite(price) || price <= 0) {
            setError("Enter a valid product price.");
            return;
        }

        if (!Number.isInteger(stock) || stock < 0) {
            setError("Stock must be zero or a positive whole number.");
            return;
        }

        if (!Number.isInteger(categoryId) || categoryId <= 0) {
            setError("Please select a category.");
            return;
        }

        const productData = {
            productName: form.productName.trim(),
            description: form.description.trim(),
            price,
            stock,
            imageUrl: form.imageUrl.trim(),
            categoryId
        };

        try {

            setSaving(true);

            if (editingId) {

                await api.put(
                    `/api/products/${editingId}`,
                    productData
                );

                setSuccess("Product updated successfully.");

            } else {

                await api.post(
                    "/api/products",
                    productData
                );

                setSuccess("Product added successfully.");
            }

            closeForm();
            await loadData();

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Unable to save product. Please check your details."
            );

        } finally {
            setSaving(false);
        }
    };

    // Delete Product
    const handleDelete = async (productId, productName) => {

        const confirmed = window.confirm(
            `Are you sure you want to delete "${productName}"?`
        );

        if (!confirmed) return;

        setError("");
        setSuccess("");

        try {

            await api.delete(`/api/products/${productId}`);

            setSuccess("Product deleted successfully.");

            await loadData();

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Unable to delete product."
            );
        }
    };

    const getStockClass = (stock) => {

        if (Number(stock) === 0) return "pm-stock-out";

        if (Number(stock) <= 5) return "pm-stock-low";

        return "pm-stock-available";
    };

    return (

        <div className="pm-page">

            {/* PAGE HEADER */}

            <div className="pm-heading">

                <div>
                    <span className="pm-eyebrow">
                        CATALOG MANAGEMENT
                    </span>

                    <h2>Product Management</h2>

                    <p>
                        Add, manage and monitor your store products.
                    </p>
                </div>

                <button
                    type="button"
                    className="pm-add-button"
                    onClick={openAddForm}
                >
                    <span>＋</span>
                    Add Product
                </button>

            </div>

            {/* ALERTS */}

            {error && (
                <div className="pm-alert pm-alert-error">
                    <span>!</span>
                    {error}
                    <button onClick={() => setError("")}>×</button>
                </div>
            )}

            {success && (
                <div className="pm-alert pm-alert-success">
                    <span>✓</span>
                    {success}
                    <button onClick={() => setSuccess("")}>×</button>
                </div>
            )}

            {/* STATISTICS */}

            <section className="pm-stats-grid">

                <div className="pm-stat-card">
                    <div className="pm-stat-icon pm-purple">▣</div>
                    <span>Total Products</span>
                    <h3>{totalProducts}</h3>
                    <small>Products in your store</small>
                </div>

                <div className="pm-stat-card">
                    <div className="pm-stat-icon pm-green">✓</div>
                    <span>Active Products</span>
                    <h3>{activeProducts}</h3>
                    <small>Currently active products</small>
                </div>

                <div className="pm-stat-card">
                    <div className="pm-stat-icon pm-orange">◷</div>
                    <span>Low Stock</span>
                    <h3>{lowStockProducts}</h3>
                    <small>Five or fewer items</small>
                </div>

                <div className="pm-stat-card">
                    <div className="pm-stat-icon pm-blue">▤</div>
                    <span>Total Stock</span>
                    <h3>{totalStock}</h3>
                    <small>Available item quantity</small>
                </div>

            </section>

            {/* PRODUCT TABLE PANEL */}

            <section className="pm-panel">

                <div className="pm-panel-heading">

                    <div>
                        <span className="pm-eyebrow">
                            YOUR INVENTORY
                        </span>

                        <h3>All Products</h3>
                    </div>

                    <button
                        className="pm-refresh-button"
                        type="button"
                        onClick={loadData}
                        disabled={loading}
                    >
                        ⟳ Refresh
                    </button>

                </div>

                {/* SEARCH AND FILTER */}

                <div className="pm-filters">

                    <div className="pm-search">
                        <span>⌕</span>

                        <input
                            type="text"
                            placeholder="Search product name..."
                            value={search}
                            onChange={event =>
                                setSearch(event.target.value)
                            }
                        />
                    </div>

                    <select
                        className="pm-category-filter"
                        value={categoryFilter}
                        onChange={event =>
                            setCategoryFilter(event.target.value)
                        }
                    >
                        <option value="ALL">All Categories</option>

                        {categories.map(category => (
                            <option
                                key={category.categoryId}
                                value={String(category.categoryId)}
                            >
                                {category.categoryName}
                            </option>
                        ))}

                    </select>

                </div>

                {/* PRODUCT TABLE */}

                {loading ? (

                    <div className="pm-loading">
                        <div className="pm-spinner"></div>
                        <p>Loading products...</p>
                    </div>

                ) : filteredProducts.length === 0 ? (

                    <div className="pm-empty">

                        <div className="pm-empty-icon">▣</div>

                        <h4>No products found</h4>

                        <p>
                            Add a new product or change your search.
                        </p>

                        <button
                            onClick={openAddForm}
                            type="button"
                        >
                            + Add Your First Product
                        </button>

                    </div>

                ) : (

                    <div className="pm-table-scroll">

                        <table className="pm-table">

                            <thead>
                                <tr>
                                    <th>PRODUCT</th>
                                    <th>CATEGORY</th>
                                    <th>PRICE</th>
                                    <th>STOCK</th>
                                    <th>STATUS</th>
                                    <th>ACTIONS</th>
                                </tr>
                            </thead>

                            <tbody>

                                {filteredProducts.map(product => (

                                    <tr key={product.productId}>

                                        <td>
                                            <div className="pm-product-info">

                                                {product.imageUrl ? (

                                                    <img
                                                        src={product.imageUrl}
                                                        alt={product.productName}
                                                        className="pm-product-image"
                                                        onError={event => {
                                                            event.currentTarget.style.display = "none";
                                                        }}
                                                    />

                                                ) : (

                                                    <div className="pm-product-placeholder">
                                                        ▣
                                                    </div>

                                                )}

                                                <div>
                                                    <strong>
                                                        {product.productName}
                                                    </strong>

                                                    <small>
                                                        ID: #{product.productId}
                                                    </small>
                                                </div>

                                            </div>
                                        </td>

                                        <td>
                                            <span className="pm-category-badge">
                                                {product.categoryName || "Uncategorized"}
                                            </span>
                                        </td>

                                        <td className="pm-price">
                                            {formatCurrency(product.price)}
                                        </td>

                                        <td>
                                            <span className={`pm-stock ${getStockClass(product.stock)}`}>
                                                {product.stock === 0
                                                    ? "Out of stock"
                                                    : `${product.stock} units`}
                                            </span>
                                        </td>

                                        <td>
                                            <span className={`pm-status ${
                                                product.active
                                                    ? "pm-status-active"
                                                    : "pm-status-inactive"
                                            }`}>
                                                {product.active ? "Active" : "Inactive"}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="pm-actions">

                                                <button
                                                    type="button"
                                                    className="pm-edit-button"
                                                    title="Edit Product"
                                                    onClick={() => openEditForm(product)}
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    type="button"
                                                    className="pm-delete-button"
                                                    title="Delete Product"
                                                    onClick={() =>
                                                        handleDelete(
                                                            product.productId,
                                                            product.productName
                                                        )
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

                <div className="pm-table-footer">
                    Showing {filteredProducts.length} of {products.length} products
                </div>

            </section>

            {/* ADD / EDIT MODAL */}

            {showForm && (

                <div
                    className="pm-modal-overlay"
                    onMouseDown={event => {
                        if (event.target === event.currentTarget) {
                            closeForm();
                        }
                    }}
                >

                    <div className="pm-modal">

                        <div className="pm-modal-heading">

                            <div>
                                <span className="pm-eyebrow">
                                    PRODUCT CATALOG
                                </span>

                                <h3>
                                    {editingId
                                        ? "Edit Product"
                                        : "Add New Product"}
                                </h3>

                                <p>
                                    Enter the product details below.
                                </p>
                            </div>

                            <button
                                type="button"
                                className="pm-modal-close"
                                onClick={closeForm}
                            >
                                ×
                            </button>

                        </div>

                        <form
                            onSubmit={handleSubmit}
                            className="pm-form"
                        >

                            <div className="pm-form-group">

                                <label>Product Name *</label>

                                <input
                                    type="text"
                                    name="productName"
                                    placeholder="Enter product name"
                                    value={form.productName}
                                    onChange={handleChange}
                                    required
                                />

                            </div>

                            <div className="pm-form-group">

                                <label>Description</label>

                                <textarea
                                    name="description"
                                    placeholder="Enter product description"
                                    rows="3"
                                    value={form.description}
                                    onChange={handleChange}
                                />

                            </div>

                            <div className="pm-form-row">

                                <div className="pm-form-group">

                                    <label>Price (₹) *</label>

                                    <input
                                        type="number"
                                        name="price"
                                        min="0.01"
                                        step="0.01"
                                        placeholder="Enter price"
                                        value={form.price}
                                        onChange={handleChange}
                                        required
                                    />

                                </div>

                                <div className="pm-form-group">

                                    <label>Stock *</label>

                                    <input
                                        type="number"
                                        name="stock"
                                        min="0"
                                        step="1"
                                        placeholder="Enter quantity"
                                        value={form.stock}
                                        onChange={handleChange}
                                        required
                                    />

                                </div>

                            </div>

                            <div className="pm-form-group">

                                <label>Category *</label>

                                <select
                                    name="categoryId"
                                    value={form.categoryId}
                                    onChange={handleChange}
                                    required
                                >

                                    <option value="">
                                        Select Category
                                    </option>

                                    {categories.map(category => (

                                        <option
                                            key={category.categoryId}
                                            value={category.categoryId}
                                        >
                                            {category.categoryName}
                                        </option>

                                    ))}

                                </select>

                                {categories.length === 0 && (
                                    <small className="pm-field-help">
                                        Create a category before adding products.
                                    </small>
                                )}

                            </div>

                            <div className="pm-form-group">

                                <label>Product Image URL</label>

                                <input
                                    type="url"
                                    name="imageUrl"
                                    placeholder="https://example.com/product.jpg"
                                    value={form.imageUrl}
                                    onChange={handleChange}
                                />

                            </div>

                            {form.imageUrl && (
                                <div className="pm-image-preview">

                                    <span>Image Preview</span>

                                    <img
                                        src={form.imageUrl}
                                        alt="Product preview"
                                        onError={event => {
                                            event.currentTarget.style.display = "none";
                                        }}
                                    />

                                </div>
                            )}

                            {error && (
                                <div className="pm-alert pm-alert-error">
                                    {error}
                                </div>
                            )}

                            <div className="pm-form-actions">

                                <button
                                    type="button"
                                    className="pm-cancel-button"
                                    onClick={closeForm}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="pm-submit-button"
                                    disabled={saving || categories.length === 0}
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingId
                                            ? "Update Product"
                                            : "Save Product"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

        </div>
    );
}

export default ProductManagement;
