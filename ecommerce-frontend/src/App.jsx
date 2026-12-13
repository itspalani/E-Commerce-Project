
import React from "react";

import {
    Routes,
    Route,
    Navigate
} from "react-router-dom";

// Authentication Pages
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

// Route Protection
import ProtectedRoute from "./components/ProtectedRoute";
import GuestRoute from "./components/GuestRoute";

// Authentication Context
import { useAuth } from "./context/AuthContext";

// Admin Dashboard
import AdminDashboard from "./admin/AdminDashboard";

// Customer Dashboard
import CustomerDashboard from "./user/CustomerDashboard";

// Home Page Redirect
function HomeRedirect() {

    const {
        isAuthenticated,
        user,
        getDashboardPath
    } = useAuth();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return (
        <Navigate
            to={getDashboardPath(user?.role)}
            replace
        />
    );
}

// Main App
function App() {

    return (
        <Routes>

            {/* HOME */}
            <Route
                path="/"
                element={<HomeRedirect />}
            />

            {/* LOGIN */}
            <Route
                path="/login"
                element={
                    <GuestRoute>
                        <Login />
                    </GuestRoute>
                }
            />

            {/* CUSTOMER REGISTER */}
            <Route
                path="/register"
                element={
                    <GuestRoute>
                        <Register />
                    </GuestRoute>
                }
            />

            {/* ADMIN DASHBOARD */}
            <Route
                path="/admin"
                element={
                    <ProtectedRoute allowedRoles={["ADMIN"]}>
                        <AdminDashboard />
                    </ProtectedRoute>
                }
            />

            {/* CUSTOMER DASHBOARD */}
            <Route
                path="/customer"
                element={
                    <ProtectedRoute allowedRoles={["CUSTOMER"]}>
                        <CustomerDashboard />
                    </ProtectedRoute>
                }
            />

            {/* INVALID URL */}
            <Route
                path="*"
                element={<Navigate to="/" replace />}
            />

        </Routes>
    );
}

export default App;
