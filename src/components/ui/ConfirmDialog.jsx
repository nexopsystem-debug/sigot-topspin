import React from 'react';
import Button from './Button';

export function ConfirmDialog({
    isOpen,
    title,
    message,
    onConfirm,
    onCancel,
    confirmText = 'Confirmar',
    cancelText = 'Cancelar'
}) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-[100] p-4 animate-fade-in">
            <div className="glass-strong rounded-2xl p-6 max-w-md w-full shadow-2xl border border-white/10 animate-scale-in text-center">
                <div className="text-4xl mb-3 text-sigot-red animate-float">⚠️</div>
                <h3 className="text-xl font-bold text-white mb-2 font-display">{title}</h3>
                <p className="text-gray-300 text-sm mb-6 leading-relaxed">{message}</p>
                <div className="flex justify-center gap-3">
                    <Button variant="ghost" onClick={onCancel} className="flex-1 py-2.5">
                        {cancelText}
                    </Button>
                    <Button
                        variant="primary"
                        onClick={onConfirm}
                        className="flex-1 py-2.5 bg-sigot-red hover:bg-sigot-red-light btn-glow-red transition-all duration-200"
                    >
                        {confirmText}
                    </Button>
                </div>
            </div>
        </div>
    );
}

export default ConfirmDialog;
