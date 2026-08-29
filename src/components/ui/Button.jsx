import React from 'react';

/**
 * Componente Button reutilizable
 * @param {Object} props
 * @param {string} props.variant - Variante del botón: primary, secondary, danger, success, ghost
 * @param {string} props.size - Tamaño: sm, md, lg
 * @param {boolean} props.loading - Estado de carga
 * @param {boolean} props.disabled - Estado deshabilitado
 * @param {React.ReactNode} props.icon - Icono opcional
 * @param {React.ReactNode} props.children - Contenido del botón
 * @param {Function} props.onClick - Función onClick
 */
export function Button({
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled = false,
    icon = null,
    children,
    onClick,
    className = '',
    type = 'button',
    ...props
}) {
    const baseClasses = 'font-semibold rounded-lg transition-all duration-200 inline-flex items-center justify-center gap-2';

    const getVariantClasses = () => {
        switch (variant) {
            case 'primary':
                return 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500';
            case 'secondary':
                return 'bg-teal-600 hover:bg-teal-700 text-white shadow-sm disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500';
            case 'danger':
                return 'bg-red-600 hover:bg-red-700 text-white shadow-sm disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500';
            case 'success':
                return 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500';
            case 'ghost':
                return 'bg-transparent hover:bg-slate-100/80 dark:hover:bg-slate-800/80 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700/80 disabled:opacity-50';
            case 'outline':
                return 'bg-transparent hover:bg-blue-50 dark:hover:bg-blue-950/20 text-blue-600 dark:text-blue-400 border border-blue-600 dark:border-blue-500 disabled:opacity-50';
            default:
                return 'bg-slate-100 hover:bg-slate-250 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200';
        }
    };

    const sizeClasses = {
        sm: 'py-1.5 px-4 text-sm',
        md: 'py-2 px-6 text-base',
        lg: 'py-3 px-8 text-lg',
    };

    const isDisabled = disabled || loading;

    return (
        <button
            type={type}
            className={`${baseClasses} ${getVariantClasses()} ${sizeClasses[size]} ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} ${className}`}
            onClick={onClick}
            disabled={isDisabled}
            {...props}
        >
            {loading && (
                <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
            )}
            {!loading && icon && <span>{icon}</span>}
            {children}
        </button>
    );
}

export default Button;
