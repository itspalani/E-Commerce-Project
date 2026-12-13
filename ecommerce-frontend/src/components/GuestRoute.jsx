import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const GuestRoute = ({ children }) => {

    const { isAuthenticated, user, getDashboardPath } = useAuth();

    if (isAuthenticated) {
        return (
            <Navigate
                to={getDashboardPath(user.role)}
                replace
            />
        );
    }

    return children;
};

export default GuestRoute;