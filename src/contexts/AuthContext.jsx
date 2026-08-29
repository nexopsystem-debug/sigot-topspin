import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

const ADMIN_PASSWORD = '*SIGOT.Topspin2026';
const AUTH_STORAGE_KEY = 'sigot_admin_authenticated';

export function AuthProvider({ children }) {
    const [isAuthenticated, setIsAuthenticated] = useState(() => {
        const stored = localStorage.getItem(AUTH_STORAGE_KEY);
        return stored === 'true';
    });

    const login = (password) => {
        if (password === ADMIN_PASSWORD) {
            localStorage.setItem(AUTH_STORAGE_KEY, 'true');
            setIsAuthenticated(true);
            return { success: true };
        }
        return { success: false, error: 'Contraseña de administrador incorrecta' };
    };

    const logout = () => {
        localStorage.removeItem(AUTH_STORAGE_KEY);
        setIsAuthenticated(false);
    };

    return (
        <AuthContext.Provider value={{ isAuthenticated, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}

export default AuthContext;
