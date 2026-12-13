import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";

import {
    ShoppingBag,
    Eye,
    EyeOff,
    LockKeyhole,
    Mail
} from "lucide-react";

import "./Auth.css";

function Login() {

    const navigate = useNavigate();

    const { login, getDashboardPath } = useAuth();

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (event) => {

        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (event) => {

        event.preventDefault();

        setError("");

        if (!formData.email.trim() || !formData.password) {
            setError("Please enter email and password.");
            return;
        }

        try {

            setLoading(true);

            const response = await login(
                formData.email.trim(),
                formData.password
            );

            navigate(
                getDashboardPath(response.role),
                { replace: true }
            );

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Invalid email or password."
            );

        } finally {
            setLoading(false);
        }
    };

    return (

        <div className="auth-page">

            <div className="auth-decoration auth-decoration-one"></div>
            <div className="auth-decoration auth-decoration-two"></div>

            <div className="auth-card">

                <div className="auth-brand">

                    <div className="auth-brand-icon">
                        <ShoppingBag size={25} />
                    </div>

                    <div>
                        <h2>Elevora</h2>
                        <span>SMART ONLINE SHOPPING</span>
                    </div>

                </div>

                <div className="auth-heading">

                    <span className="auth-eyebrow">
                        WELCOME BACK
                    </span>

                    <h1>Sign in to your account</h1>

                    <p>
                        Enter your account details to continue shopping.
                    </p>

                </div>

                {error && (
                    <div className="auth-error">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <div className="auth-field">

                        <label>Email Address</label>

                        <div className="auth-input-wrapper">

                            <Mail size={18} />

                            <input
                                type="email"
                                name="email"
                                placeholder="Enter your email"
                                value={formData.email}
                                onChange={handleChange}
                                autoComplete="email"
                                required
                            />

                        </div>

                    </div>

                    <div className="auth-field">

                        <label>Password</label>

                        <div className="auth-input-wrapper">

                            <LockKeyhole size={18} />

                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                placeholder="Enter your password"
                                value={formData.password}
                                onChange={handleChange}
                                autoComplete="current-password"
                                required
                            />

                            <button
                                type="button"
                                className="auth-password-toggle"
                                onClick={() =>
                                    setShowPassword(!showPassword)
                                }
                            >
                                {showPassword
                                    ? <EyeOff size={18} />
                                    : <Eye size={18} />
                                }
                            </button>

                        </div>

                    </div>

                    <button
                        type="submit"
                        className="auth-submit"
                        disabled={loading}
                    >
                        {loading ? "Signing in..." : "Sign In"}
                    </button>

                </form>

                <div className="auth-register-text">
                    Don't have an account?
                    <Link to="/register"> Create account</Link>
                </div>

                <div className="auth-footer">
                    © 2026 Elevora Commerce. All rights reserved.
                </div>

            </div>

        </div>
    );
}

export default Login;