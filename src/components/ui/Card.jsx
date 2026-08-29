import React from 'react';

/**
 * Componente Card reutilizable con glassmorphism
 * @param {Object} props
 * @param {React.ReactNode} props.children - Contenido
 * @param {string} props.className - Clases adicionales
 * @param {boolean} props.hover - Efecto hover
 * @param {Function} props.onClick - Función onClick
 */
export function Card({
    children,
    className = '',
    hover = false,
    onClick,
    padding = 'default',
}) {
    const paddingClasses = {
        none: '',
        sm: 'p-4',
        default: 'p-6',
        lg: 'p-8',
    };

    const hoverClass = hover ? 'card-hover cursor-pointer' : '';

    return (
        <div
            className={`glass rounded-xl ${paddingClasses[padding]} ${hoverClass} ${className}`}
            onClick={onClick}
        >
            {children}
        </div>
    );
}

export default Card;
