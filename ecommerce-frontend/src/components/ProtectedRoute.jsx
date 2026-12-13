import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ children, allowedRoles }) => {

    const { user, isAuthenticated, getDashboardPath } = useAuth();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    const userRole = String(user.role || "").toUpperCase();

    if (
        allowedRoles &&
        !allowedRoles.includes(userRole)
    ) {
        return (
            <Navigate
                to={getDashboardPath(userRole)}
                replace
            />
        );
    }

    return children;
};

export default ProtectedRoute;