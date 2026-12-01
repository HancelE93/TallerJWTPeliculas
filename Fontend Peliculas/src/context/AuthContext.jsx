import { createContext, useContext, useMemo, useState } from "react";

const AuthContext = createContext();

function decodePayload(token) {
    if (!token) return null;
    try {
        const payloadBase64 = token.split(".")[1];
        if (!payloadBase64) return null;
        return JSON.parse(atob(payloadBase64));
    } catch {
        return null;
    }
}

function isTokenExpired(token) {
    const payload = decodePayload(token);
    if (!payload) return true;
    if (!payload.exp) return false;
    return Date.now() >= payload.exp * 1000;
}

export function AuthProvider({ children }) {
    const [token, setToken] = useState(() => {
        const saved = localStorage.getItem("token");
        if (saved && !isTokenExpired(saved)) {
            return saved;
        }
        localStorage.removeItem("token");
        return null;
    });

    const login = (nuevoToken) => {
        localStorage.setItem("token", nuevoToken);
        setToken(nuevoToken);
    };

    const logout = () => {
        localStorage.removeItem("token");
        setToken(null);
    };

    const isAuthenticated = Boolean(token) && !isTokenExpired(token);

    const user = useMemo(() => {
        if (!isAuthenticated) return null;
        const payload = decodePayload(token);
        if (!payload) return null;
        return {
            username: payload.sub || "Usuario",
            rol: payload.rol || "USER",
        };
    }, [token, isAuthenticated]);

    return (
        <AuthContext.Provider value={{ token, isAuthenticated, user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
    return useContext(AuthContext);
}
