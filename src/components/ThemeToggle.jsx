import React from 'react';
import { useTheme } from '../contexts/ThemeContext';

export function ThemeToggle() {
    const { isDark, toggleTheme } = useTheme();

    return (
        <button
            onClick={toggleTheme}
            className="px-3 py-1.5 border border-slate-200 dark:border-slate-700/60 text-slate-700 dark:text-slate-200 bg-white/80 dark:bg-slate-900/50 hover:bg-slate-50 dark:hover:bg-slate-850 rounded-lg shadow-xs font-semibold text-xs transition-all duration-200 flex items-center gap-2 hover:scale-[1.01] active:scale-95 cursor-pointer backdrop-blur-md"
            title={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
        >
            {isDark ? (
                <>
                    <span className="text-sm">☀️</span>
                    <span className="hidden sm:inline">Modo Claro</span>
                </>
            ) : (
                <>
                    <span className="text-sm">🌙</span>
                    <span className="hidden sm:inline">Modo Oscuro</span>
                </>
            )}
        </button>
    );
}

export default ThemeToggle;
