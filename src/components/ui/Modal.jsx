import React, { useEffect } from 'react';

/**
 * Componente Modal reutilizable con glassmorphism
 * @param {Object} props
 * @param {boolean} props.isOpen - Estado del modal
 * @param {Function} props.onClose - Función para cerrar
 * @param {string} props.title - Título del modal
 * @param {React.ReactNode} props.children - Contenido
 * @param {string} props.size - Tamaño: sm, md, lg, xl
 */
export function Modal({
    isOpen,
    onClose,
    title,
    children,
    size = 'md',
    showClose = true,
    closeOnBackdrop = true,
}) {
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }

        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    if (!isOpen) return null;

    const sizeClasses = {
        sm: 'max-w-md',
        md: 'max-w-2xl',
        lg: 'max-w-4xl',
        xl: 'max-w-6xl',
        full: 'max-w-7xl',
    };

    const handleBackdropClick = (e) => {
        if (closeOnBackdrop && e.target === e.currentTarget) {
            onClose();
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in overflow-y-auto"
            onClick={handleBackdropClick}
        >
            <div className={`glass-strong rounded-2xl shadow-2xl w-full ${sizeClasses[size]} animate-scale-in my-8 max-h-[90vh] flex flex-col`}>
                {/* Header */}
                {(title || showClose) && (
                    <div className="flex items-center justify-between p-6 border-b border-dark-border flex-shrink-0">
                        {title && <h2 className="text-2xl font-bold text-white">{title}</h2>}
                        {showClose && (
                            <button
                                onClick={onClose}
                                className="text-gray-400 hover:text-white transition-colors p-2 hover:bg-dark-card rounded-lg"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        )}
                    </div>
                )}

                {/* Content */}
                <div className="p-6 overflow-y-auto flex-1">
                    {children}
                </div>
            </div>
        </div>
    );
}

export default Modal;
