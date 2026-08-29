import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import ThemeToggle from './ThemeToggle';
import { useAuth } from '../contexts/AuthContext';
import { syncTopspinPlayers, getLastSyncTime } from '../services/topspinSyncService';
import { useToast } from '../contexts/ToastContext';

/**
 * Layout principal de la aplicación SIGOT v2.0
 */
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
        <div className="min-h-screen font-sans bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
            {/* Header */}
            <header className="bg-white/80 dark:bg-slate-950/70 border-b border-slate-200/60 dark:border-slate-800/80 p-4 flex items-center justify-between sticky top-0 z-40 backdrop-blur-md shadow-xs">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors lg:hidden text-slate-600 dark:text-slate-350 cursor-pointer"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                    </button>
 
                    <Link to="/" className="flex items-center gap-3 group">
                        <img
                            src="/logo.png"
                            alt="SIGOT Logo"
                            className="h-10 w-auto animate-float"
                        />
                        <div>
                            <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100 font-display tracking-tight flex items-center">
                                SIGOT <span className="text-[9px] font-semibold px-2 py-0.5 rounded-full bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 border border-blue-200/20 dark:border-blue-500/20 ml-2 uppercase tracking-widest">v2.0</span>
                            </h1>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                                Sistema Integral de Gestión de Torneos
                            </p>
                        </div>
                    </Link>
                </div>

                <div className="flex items-center gap-2.5">
                    {/* Botón Sincronizar TOPSPIN */}
                    <button
                        onClick={handleSync}
                        disabled={isSyncing}
                        title="Sincronizar jugadores con la base de datos web de TOPSPIN"
                        className="px-3 py-1.5 border border-red-500/30 text-red-600 dark:text-red-400 bg-red-500/10 hover:bg-red-500/20 rounded-lg font-bold text-xs transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                        <span className={`inline-block ${isSyncing ? 'animate-spin' : ''}`}>🔄</span>
                        <span className="hidden md:inline">{isSyncing ? 'Sincronizando...' : 'Sincronizar TOPSPIN'}</span>
                    </button>

                    {/* TV Mode Button */}
                    <button
                        onClick={() => navigate('/tv-mode')}
                        className="px-3 py-1.5 border border-slate-200 dark:border-slate-700/60 text-slate-750 dark:text-slate-200 bg-white/80 dark:bg-slate-900/50 hover:bg-slate-50 dark:hover:bg-slate-850 rounded-lg shadow-xs font-semibold text-xs transition-all duration-200 flex items-center gap-2 hover:scale-[1.01] active:scale-95 cursor-pointer backdrop-blur-md"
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
                        className="px-3 py-1.5 border border-slate-200 dark:border-slate-800 text-slate-600 hover:text-red-500 dark:text-slate-400 dark:hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer text-xs font-bold flex items-center gap-1"
                    >
                        <span>🚪</span>
                        <span className="hidden sm:inline">Salir</span>
                    </button>
                </div>
            </header>

            <div className="flex">
                {/* Sidebar */}
                <aside
                    className={`bg-white/60 dark:bg-slate-950/40 border-r border-slate-200/60 dark:border-slate-850/80 fixed lg:sticky top-[73px] h-[calc(100vh-73px)] transition-all duration-300 z-30 shadow-xs backdrop-blur-md ${
                        sidebarOpen ? 'w-64' : 'w-0 lg:w-20'
                    }`}
                >
                    <nav className="p-3 space-y-1">
                        {navigation.map((item) => (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`flex items-center gap-3 px-4 py-2.5 transition-all duration-200 ${
                                    isActive(item.path)
                                        ? 'bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 border-l-4 border-blue-600 dark:border-blue-500 rounded-r-lg rounded-l-none font-semibold shadow-xs'
                                        : 'hover:bg-slate-50/50 dark:hover:bg-slate-800/40 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 rounded-lg hover:translate-x-0.5'
                                }`}
                            >
                                <span className="text-xl">{item.icon}</span>
                                {sidebarOpen && (
                                    <span className="text-sm font-medium">{item.name}</span>
                                )}
                            </Link>
                        ))}
                    </nav>

                    {/* Sync Status Badge in Sidebar bottom */}
                    {sidebarOpen && (
                        <div className="absolute bottom-4 left-3 right-3 p-3 rounded-2xl bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-[11px] space-y-1">
                            <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-bold">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                                <span>BD TOPSPIN Sincronizada</span>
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
                <main className="flex-1 p-6 transition-all duration-300">
                    <div className="max-w-7xl mx-auto">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}

export default Layout;
