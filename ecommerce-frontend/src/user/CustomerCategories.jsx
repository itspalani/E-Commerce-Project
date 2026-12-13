
import React, { useEffect, useState } from "react";
import api from "../api/api";
import "./CustomerCategories.css";

function CustomerCategories() {

    const [categories, setCategories] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        loadCategories();
    }, []);

    const loadCategories = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await api.get("/api/categories");

            const data = Array.isArray(response.data)
                ? response.data
                : [];

            setCategories(data.filter(category => category.active === true));

        } catch (err) {
            console.error("Category loading error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load categories."
            );
        } finally {
            setLoading(false);
        }
    };

    const filteredCategories = categories.filter(category =>
        category.categoryName?.toLowerCase().includes(search.toLowerCase()) ||
        category.description?.toLowerCase().includes(search.toLowerCase())
    );

    const categoryIcons = ["🛍️", "👕", "📱", "💻", "⌚", "🎧", "🏠", "🎒"];

    return (
        <div className="customer-categories">

            {/* Header */}
            <div className="customer-categories-header">
                <div>
                    <span className="customer-categories-subtitle">
                        CUSTOMER STORE
                    </span>

                    <h2>Explore Categories</h2>

                    <p>
                        Browse our product categories and find what you need.
                    </p>
                </div>

                <button
                    className="customer-category-refresh"
                    onClick={loadCategories}
                    disabled={loading}
                >
                    ↻ Refresh
                </button>
            </div>

            {/* Search */}
            <div className="customer-category-toolbar">
                <div className="customer-category-search">
                    <span>⌕</span>

                    <input
                        type="text"
                        placeholder="Search categories..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {/* Count */}
            <div className="customer-category-heading">
                <div>
                    <h3>All Categories</h3>
                    <span>
                        {filteredCategories.length} categories available
                    </span>
                </div>
            </div>

            {/* Error */}
            {error && (
                <div className="customer-category-error">
                    {error}
                </div>
            )}

            {/* Loading */}
            {loading && (
                <div className="customer-category-empty">
                    <div className="customer-category-loader"></div>
                    <p>Loading categories...</p>
                </div>
            )}

            {/* Categories */}
            {!loading && !error && (
                <div className="customer-category-grid">

                    {filteredCategories.length === 0 ? (

                        <div className="customer-category-empty">
                            <div>📂</div>
                            <h3>No Categories Found</h3>
                            <p>Try searching with another category name.</p>
                        </div>

                    ) : (

                        filteredCategories.map((category, index) => (

                            <div
                                className="customer-category-card"
                                key={category.categoryId}
                            >
                                <div className="customer-category-icon">
                                    {categoryIcons[index % categoryIcons.length]}
                                </div>

                                <div className="customer-category-info">
                                    <span>
                                        CATEGORY #{category.categoryId}
                                    </span>

                                    <h3>{category.categoryName}</h3>

                                    <p>
                                        {category.description ||
                                            "Explore products in this category."}
                                    </p>
                                </div>

                                <div className="customer-category-footer">
                                    <span className="customer-category-status">
                                        Active
                                    </span>

                                    <span className="customer-category-arrow">
                                        →
                                    </span>
                                </div>
                            </div>

                        ))

                    )}

                </div>
            )}

        </div>
    );
}

export default CustomerCategories;
