import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

export function AdminLoginGate() {
    const { login } = useAuth();
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        setTimeout(() => {
            const res = login(password);
            if (!res.success) {
                setError(res.error || 'Contraseña incorrecta');
                setIsLoading(false);
            }
        }, 300);
    };

    return (
        <div className="min-h-screen bg-[#0d0f12] text-slate-100 flex flex-col items-center justify-center p-4 relative overflow-hidden font-sans">
            {/* Background glowing effects */}
            <div className="absolute -top-40 -left-40 w-96 h-96 bg-red-600/10 rounded-full blur-3xl pointer-events-none"></div>
            <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-red-500/5 rounded-full blur-3xl pointer-events-none"></div>

            <div className="w-full max-w-md relative z-10">
                
                {/* Brand Header */}
                <div className="text-center mb-8 space-y-3">
                    <div className="inline-flex items-center justify-center p-3.5 rounded-2xl bg-gradient-to-br from-red-600/20 to-slate-900 border border-red-500/30 shadow-xl shadow-red-950/30 mb-2">
                        <img
                            src="https://assets.cdn.filesafe.space/xfrk6QhbC65ipF3PJcjA/media/6a91a947d6d6b7ebddb6fbf9.png"
                            alt="TOPSPIN Logo"
                            className="h-14 w-auto drop-shadow-md"
                            onError={(e) => {
                                e.target.src = '/logo.png';
                            }}
                        />
                    </div>
                    
                    <div className="flex items-center justify-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-red-500/20 text-red-400 border border-red-500/30">
                            TOPSPIN Academy & Club
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-amber-500/20 text-amber-400 border border-amber-500/30">
                            SIGOT v2.0
                        </span>
                    </div>

                    <h1 className="text-2xl font-black uppercase tracking-tight text-white font-display">
                        Acceso Administrativo
                    </h1>
                    <p className="text-xs text-slate-400 max-w-xs mx-auto">
                        Sistema Integral de Gestión de Torneos y Sincronización de Atletas
                    </p>
                </div>

                {/* Login Card */}
                <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl space-y-6">
                    
                    <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-red-500/10 border border-red-500/20 text-xs text-slate-300">
                        <div className="w-8 h-8 rounded-xl bg-red-600/20 text-red-400 flex items-center justify-center text-sm shrink-0">
                            🔒
                        </div>
                        <p>
                            Área restringida para administradores y jueces oficiales de <strong className="text-white">TOPSPIN</strong>.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
                                Contraseña de Administrador
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Introduce la clave maestra..."
                                    required
                                    autoFocus
                                    className="w-full pl-4 pr-11 py-3 bg-slate-950 border border-slate-700 rounded-xl text-sm font-medium text-white placeholder-slate-500 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition-all"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-white transition-colors cursor-pointer text-sm"
                                    title={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                                >
                                    {showPassword ? '👁️' : '🔒'}
                                </button>
                            </div>
                        </div>

                        {error && (
                            <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-400 text-xs font-medium flex items-center gap-2">
                                <span>⚠️</span>
                                <span>{error}</span>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={isLoading || !password.trim()}
                            className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 disabled:opacity-50 text-white font-black text-xs uppercase tracking-widest shadow-lg shadow-red-900/30 hover:shadow-red-900/50 transition-all duration-200 cursor-pointer flex items-center justify-center gap-2"
                        >
                            {isLoading ? (
                                <>
                                    <span className="inline-block w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
                                    <span>Verificando...</span>
                                </>
                            ) : (
                                <>
                                    <span>Ingresar al Sistema SIGOT</span>
                                    <span>➔</span>
                                </>
                            )}
                        </button>
                    </form>

                    <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                        <a
                            href="https://topspinacademyclub.nexopsystem.com"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-red-400 transition-colors flex items-center gap-1"
                        >
                            <span>🌐</span>
                            <span>Sitio Web TOPSPIN</span>
                        </a>
                        <span className="font-mono">v2.0 PRO</span>
                    </div>

                </div>

            </div>

            {/* Footer */}
            <div className="mt-8 text-center text-xs text-slate-400 z-10">
                © 2026 TOPSPIN Academy & Club • Sistema SIGOT Oficial
            </div>
        </div>
    );
}

export default AdminLoginGate;
