import React, { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);

    const removeToast = useCallback((id) => {
        setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, []);

    const triggerExitToast = useCallback((id) => {
        setToasts((prev) =>
            prev.map((toast) =>
                toast.id === id ? { ...toast, isExiting: true } : toast
            )
        );
        // Esperar a que termine la animación de salida (300ms) antes de remover
        setTimeout(() => {
            removeToast(id);
        }, 300);
    }, [removeToast]);

    const addToast = useCallback((message, type = 'info') => {
        const id = Math.random().toString(36).substring(2, 9);
        const newToast = { id, message, type, isExiting: false };

        setToasts((prev) => [...prev, newToast]);

        // Programar transición de salida tras 6.7 segundos (duración total 7s)
        setTimeout(() => {
            triggerExitToast(id);
        }, 6700);
    }, [triggerExitToast]);

    return (
        <ToastContext.Provider value={{ addToast }}>
            {children}
            {/* Renderizar Toasts */}
            <div className="toast-container">
                {toasts.map((toast) => (
                    <div
                        key={toast.id}
                        className={`toast-item toast-${toast.type} ${
                            toast.isExiting ? 'toast-exit' : ''
                        }`}
                    >
                        <div className="flex-1 text-sm font-semibold text-white">
                            {toast.message}
                        </div>
                        <button
                            onClick={() => triggerExitToast(toast.id)}
                            className="text-white opacity-60 hover:opacity-100 transition-opacity ml-2 self-start focus:outline-none"
                            aria-label="Cerrar"
                        >
                            ✕
                        </button>
                        {/* Barra de progreso */}
                        {!toast.isExiting && (
                            <div
                                className="toast-progress"
                                style={{
                                    animation: 'toastProgressRun 6.7s linear forwards',
                                }}
                            />
                        )}
                    </div>
                ))}
            </div>
            {/* Animación de la barra de progreso en CSS temporal */}
            <style dangerouslySetInnerHTML={{ __html: `
                @keyframes toastProgressRun {
                    0% { width: 100%; }
                    100% { width: 0%; }
                }
            `}} />
        </ToastContext.Provider>
    );
}

export function useToast() {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToast debe usarse dentro de un ToastProvider');
    }
    return context;
}
