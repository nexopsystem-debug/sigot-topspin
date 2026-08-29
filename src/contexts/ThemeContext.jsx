import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
    const [isDark, setIsDark] = useState(() => {
        const saved = localStorage.getItem('sigot_theme');
        return saved ? saved === 'dark' : true; // Default to dark
    });

    useEffect(() => {
        const theme = isDark ? 'dark' : 'light';
        localStorage.setItem('sigot_theme', theme);

        const root = document.documentElement;

        // Remover ambas clases primero
        root.classList.remove('light', 'dark');

        // Agregar la clase correspondiente
        root.classList.add(theme);
    }, [isDark]);

    const toggleTheme = () => setIsDark(!isDark);

    return (
        <ThemeContext.Provider value={{ isDark, toggleTheme, theme: isDark ? 'dark' : 'light' }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within ThemeProvider');
    }
    return context;
}

export default ThemeContext;
