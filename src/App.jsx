import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import { ToastProvider } from './contexts/ToastContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import AdminLoginGate from './components/AdminLoginGate';
import { syncTopspinPlayers } from './services/topspinSyncService';

// Páginas
import HomePage from './pages/HomePage';
import PlayersPage from './pages/PlayersPage';
import TournamentsPage from './pages/TournamentsPage';
import TournamentDetailPage from './pages/TournamentDetailPage';
import JudgePage from './pages/JudgePage';
import TVModePage from './pages/TVModePage';
import ReportsPage from './pages/ReportsPage';
import PaymentsPage from './pages/PaymentsPage';

function AppContent() {
    const { isAuthenticated } = useAuth();

    // Sincronización automática con la base de datos de TOPSPIN al cargar
    useEffect(() => {
        if (isAuthenticated) {
            syncTopspinPlayers().then(res => {
                if (res.success) {
                    console.log(`[SIGOT] Sincronizados ${res.topspinCount} atletas de TOPSPIN.`);
                }
            }).catch(err => {
                console.warn('[SIGOT] Error en sincronización inicial:', err);
            });
        }
    }, [isAuthenticated]);

    if (!isAuthenticated) {
        return <AdminLoginGate />;
    }

    return (
        <Router>
            <Layout>
                <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/players" element={<PlayersPage />} />
                    <Route path="/tournaments" element={<TournamentsPage />} />
                    <Route path="/tournament/:id" element={<TournamentDetailPage />} />
                    <Route path="/judge/:token" element={<JudgePage />} />
                    <Route path="/tv-mode" element={<TVModePage />} />
                    <Route path="/reports" element={<ReportsPage />} />
                    <Route path="/payments" element={<PaymentsPage />} />
                </Routes>
            </Layout>
        </Router>
    );
}

function App() {
    return (
        <AuthProvider>
            <ToastProvider>
                <AppContent />
            </ToastProvider>
        </AuthProvider>
    );
}

export default App;
