import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";

import {
    ShoppingBag,
    User,
    Mail,
    Phone,
    LockKeyhole,
    Eye,
    EyeOff
} from "lucide-react";

import "./Auth.css";

function Register() {

    const navigate = useNavigate();

    const { register } = useAuth();

    const [formData, setFormData] = useState({
        fullName: "",
        email: "",
        password: "",
        phone: ""
    });

    const [confirmPassword, setConfirmPassword] = useState("");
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

        if (formData.password.length < 6) {
            setError("Password must contain at least 6 characters.");
            return;
        }

        if (formData.password !== confirmPassword) {
            setError("Password and confirm password do not match.");
            return;
        }

        try {

            setLoading(true);

            await register({
                fullName: formData.fullName.trim(),
                email: formData.email.trim(),
                password: formData.password,
                phone: formData.phone.trim()
            });

            navigate("/login", {
                replace: true,
                state: {
                    message: "Account created successfully. Please login."
                }
            });

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Registration failed. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    return (

        <div className="auth-page">

            <div className="auth-decoration auth-decoration-one"></div>
            <div className="auth-decoration auth-decoration-two"></div>

            <div className="auth-card auth-register-card">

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
                        JOIN ELEVORA
                    </span>

                    <h1>Create your account</h1>

                    <p>
                        Register to explore products and start shopping.
                    </p>

                </div>

                {error && (
                    <div className="auth-error">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <div className="auth-field">

                        <label>Full Name</label>

                        <div className="auth-input-wrapper">
                            <User size={18} />

                            <input
                                type="text"
                                name="fullName"
                                placeholder="Enter your full name"
                                value={formData.fullName}
                                onChange={handleChange}
                                autoComplete="name"
                                required
                            />
                        </div>

                    </div>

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

                        <label>Phone Number</label>

                        <div className="auth-input-wrapper">
                            <Phone size={18} />

                            <input
                                type="tel"
                                name="phone"
                                placeholder="Enter your phone number"
                                value={formData.phone}
                                onChange={handleChange}
                                autoComplete="tel"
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
                                placeholder="Minimum 6 characters"
                                value={formData.password}
                                onChange={handleChange}
                                autoComplete="new-password"
                                required
                            />

                            <button
                                type="button"
                                className="auth-password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword
                                    ? <EyeOff size={18} />
                                    : <Eye size={18} />
                                }
                            </button>
                        </div>

                    </div>

                    <div className="auth-field">

                        <label>Confirm Password</label>

                        <div className="auth-input-wrapper">
                            <LockKeyhole size={18} />

                            <input
                                type="password"
                                placeholder="Re-enter your password"
                                value={confirmPassword}
                                onChange={(event) =>
                                    setConfirmPassword(event.target.value)
                                }
                                autoComplete="new-password"
                                required
                            />
                        </div>

                    </div>

                    <button
                        type="submit"
                        className="auth-submit"
                        disabled={loading}
                    >
                        {loading ? "Creating Account..." : "Create Account"}
                    </button>

                </form>

                <div className="auth-register-text">
                    Already have an account?
                    <Link to="/login"> Sign In</Link>
                </div>

                <div className="auth-footer">
                    © 2026 Elevora Commerce. All rights reserved.
                </div>

            </div>

        </div>
    );
}

export default Register;