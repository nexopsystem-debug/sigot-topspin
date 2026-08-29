import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import ThemeToggle from './ThemeToggle';
import { useAuth } from '../contexts/AuthContext';
import { syncTopspinPlayers, getLastSyncTime } from '../services/topspinSyncService';
import { useToast } from '../contexts/ToastContext';

export function Layout({ children }) {
    const location = useLocation();
    const navigate = useNavigate();
    const { logout } = useAuth();
    const { addToast } = useToast();
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [isSyncing, setIsSyncing] = useState(false);
    const [lastSync, setLastSync] = useState(getLastSyncTime());

    // No mostrar layout en modo TV o juez
    if (location.pathname.startsWith('/tv-mode') || location.pathname.startsWith('/judge/')) {
        return <>{children}</>;
    }

    const navigation = [
        { name: 'Dashboard', path: '/', icon: '🏠' },
        { name: 'Jugadores', path: '/players', icon: '👥' },
        { name: 'Torneos', path: '/tournaments', icon: '🏆' },
        { name: 'Contabilidad', path: '/payments', icon: '💵' },
        { name: 'Reportes', path: '/reports', icon: '📊' },
    ];

    const isActive = (path) => {
        if (path === '/') return location.pathname === '/';
        return location.pathname.startsWith(path);
    };

    const handleSync = async () => {
        setIsSyncing(true);
        try {
            const res = await syncTopspinPlayers();
            if (res.success) {
                setLastSync(getLastSyncTime());
                if (addToast) {
                    addToast(`✅ Sincronizados ${res.topspinCount} atletas de TOPSPIN (Total: ${res.total})`, 'success');
                }
                // Disparar evento para que PlayersPage se actualice
                window.dispatchEvent(new Event('sigot_players_updated'));
            } else {
                if (addToast) addToast(`⚠️ Error al sincronizar: ${res.error}`, 'error');
            }
        } catch (e) {
            if (addToast) addToast(`⚠️ Error de red al sincronizar`, 'error');
        } finally {
            setIsSyncing(false);
        }
    };

    return (
        <div className="min-h-screen font-sans bg-slate-50 dark:bg-[#0d0f12] text-slate-900 dark:text-slate-100 transition-colors duration-200">
            {/* Header */}
            <header className="bg-white/80 dark:bg-slate-950/70 border-b border-slate-200/60 dark:border-slate-800/80 p-3 sm:p-4 flex items-center justify-between sticky top-0 z-40 backdrop-blur-md shadow-xs">
                <div className="flex items-center gap-3 sm:gap-4">
                    <button
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors lg:hidden text-slate-600 dark:text-slate-300 cursor-pointer"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                    </button>
 
                    <Link to="/" className="flex items-center gap-3 group">
                        <img
                            src="https://assets.cdn.filesafe.space/xfrk6QhbC65ipF3PJcjA/media/6a91a947d6d6b7ebddb6fbf9.png"
                            alt="TOPSPIN SIGOT Logo"
                            className="h-9 w-auto drop-shadow"
                            onError={(e) => { e.target.src = '/logo.png'; }}
                        />
                        <div>
                            <div className="flex items-center gap-1.5">
                                <h1 className="text-base sm:text-lg font-black text-slate-800 dark:text-slate-100 font-display tracking-tight">
                                    SIGOT <span className="text-red-600 dark:text-red-500">TOPSPIN</span>
                                </h1>
                                <span className="text-[9px] font-black px-1.5 py-0.2 rounded bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20">
                                    v2.0
                                </span>
                            </div>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium hidden sm:block">
                                Gestión de Torneos & Atletas
                            </p>
                        </div>
                    </Link>
                </div>

                <div className="flex items-center gap-2 sm:gap-3">
                    
                    {/* Botón Sincronizar TOPSPIN */}
                    <button
                        onClick={handleSync}
                        disabled={isSyncing}
                        title="Sincronizar jugadores con la base de datos web de TOPSPIN"
                        className="px-2.5 sm:px-3 py-1.5 border border-red-500/30 text-red-600 dark:text-red-400 bg-red-500/10 hover:bg-red-500/20 rounded-lg font-bold text-xs transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                        <span className={`inline-block ${isSyncing ? 'animate-spin' : ''}`}>🔄</span>
                        <span className="hidden md:inline">{isSyncing ? 'Sincronizando...' : 'Sincronizar TOPSPIN'}</span>
                    </button>

                    {/* TV Mode */}
                    <button
                        onClick={() => navigate('/tv-mode')}
                        className="px-2.5 sm:px-3 py-1.5 border border-slate-200 dark:border-slate-700/60 text-slate-700 dark:text-slate-200 bg-white/80 dark:bg-slate-900/50 hover:bg-slate-50 dark:hover:bg-slate-850 rounded-lg shadow-xs font-semibold text-xs transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                        <span>📺</span>
                        <span className="hidden sm:inline">Modo TV</span>
                    </button>

                    <ThemeToggle />

                    {/* Botón Salir / Logout */}
                    <button
                        onClick={() => {
                            if (confirm('¿Deseas cerrar la sesión administrativa de SIGOT?')) {
                                logout();
                            }
                        }}
                        title="Cerrar Sesión de Administrador"
                        className="p-2 border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-red-500 dark:text-slate-400 dark:hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer text-xs"
                    >
                        <span className="font-bold">🚪 Salir</span>
                    </button>
                </div>
            </header>

            <div className="flex">
                {/* Sidebar */}
                <aside
                    className={`bg-white/70 dark:bg-slate-950/50 border-r border-slate-200/60 dark:border-slate-850/80 fixed lg:sticky top-[61px] sm:top-[69px] h-[calc(100vh-69px)] transition-all duration-300 z-30 shadow-xs backdrop-blur-md ${
                        sidebarOpen ? 'w-60' : 'w-0 lg:w-18'
                    }`}
                >
                    <nav className="p-3 space-y-1">
                        {navigation.map((item) => (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`flex items-center gap-3 px-3.5 py-2.5 transition-all duration-200 ${
                                    isActive(item.path)
                                        ? 'bg-red-600/10 dark:bg-red-600/20 text-red-600 dark:text-red-400 border-l-4 border-red-600 dark:border-red-500 rounded-r-lg rounded-l-none font-bold shadow-xs'
                                        : 'hover:bg-slate-100/70 dark:hover:bg-slate-800/50 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 rounded-lg'
                                }`}
                            >
                                <span className="text-lg">{item.icon}</span>
                                {sidebarOpen && (
                                    <span className="text-sm font-semibold">{item.name}</span>
                                )}
                            </Link>
                        ))}
                    </nav>

                    {/* Sync Status Badge in Sidebar bottom */}
                    {sidebarOpen && (
                        <div className="absolute bottom-4 left-3 right-3 p-3 rounded-2xl bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-[11px] space-y-1">
                            <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-bold">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                                <span>BD Sincronizada</span>
                            </div>
                            <p className="text-slate-500 dark:text-slate-400 text-[10px] truncate">
                                {lastSync ? `Última: ${lastSync}` : 'Sincronización activa'}
                            </p>
                            <a
                                href="https://topspinacademyclub.nexopsystem.com"
                                target="_blank"
                                rel="noreferrer"
                                className="block text-[10px] text-red-500 hover:underline pt-1 font-semibold"
                            >
                                🌐 Portal Web TOPSPIN ➔
                            </a>
                        </div>
                    )}
                </aside>

                {/* Main Content */}
                <main className="flex-1 p-4 sm:p-6 transition-all duration-300">
                    <div className="max-w-7xl mx-auto">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}

export default Layout;
