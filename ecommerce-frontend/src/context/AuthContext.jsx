
import React, {
    createContext,
    useContext,
    useState
} from "react";

import api from "../api/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(() => {
        try {
            return JSON.parse(
                localStorage.getItem("user") || "null"
            );
        } catch {
            return null;
        }
    });

    const [token, setToken] = useState(
        () => localStorage.getItem("token") || ""
    );

    const login = async (email, password) => {

        const response = await api.post(
            "/api/auth/login",
            {
                email,
                password
            }
        );

        const loginData = response.data;

        if (!loginData.token || !loginData.role) {
            throw new Error("Invalid login response");
        }

        localStorage.setItem("token", loginData.token);

        localStorage.setItem(
            "user",
            JSON.stringify(loginData)
        );

        setToken(loginData.token);
        setUser(loginData);

        return loginData;
    };

    const register = async formData => {

        const response = await api.post(
            "/api/auth/register",
            formData
        );

        return response.data;
    };

    const logout = () => {

        localStorage.removeItem("token");
        localStorage.removeItem("authToken");
        localStorage.removeItem("user");

        setToken("");
        setUser(null);
    };

    const getDashboardPath = role => {

        switch (String(role || "").toUpperCase()) {

            case "ADMIN":
                return "/admin";

            case "CUSTOMER":
                return "/customer";

            default:
                return "/login";
        }
    };

    const value = {
        user,
        token,
        isAuthenticated: Boolean(token && user),
        login,
        register,
        logout,
        getDashboardPath
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {

    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used inside AuthProvider"
        );
    }

    return context;
};
