import React from 'react';
import { Link } from 'react-router-dom';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { STORAGE_KEYS } from '../services/storageService';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

export function HomePage() {
    const [tournaments] = useLocalStorage(STORAGE_KEYS.TOURNAMENTS, []);
    const [players] = useLocalStorage(STORAGE_KEYS.PLAYERS, []);
    const [currentTournamentId] = useLocalStorage(STORAGE_KEYS.CURRENT_TOURNAMENT, null);

    const currentTournament = tournaments.find(t => t.id === currentTournamentId);
    const activeTournaments = tournaments.filter(t => t.estado !== 'finalizado');

    return (
        <div className="space-y-6 animate-fade-in font-sans">
            {/* Hero Section Minimalista */}
            <div className="text-center py-10 bg-white rounded-xl border border-slate-200/80 p-6 shadow-xs">
                <h1 className="text-3xl font-bold text-slate-800 mb-2 font-display tracking-tight">
                    Gestión Integral de Torneos
                </h1>
                <p className="text-sm text-slate-500 mb-6 max-w-xl mx-auto">
                    SIGOT te permite administrar torneos, gestionar rankings de jugadores de Tenis de Mesa y controlar contabilidad y arbitraje de forma ágil y profesional.
                </p>

                <div className="flex gap-3 justify-center">
                    <Link to="/tournaments">
                        <Button variant="primary" className="py-2 px-4 text-sm font-semibold shadow-xs">
                            🏆 Crear Torneo
                        </Button>
                    </Link>
                    <Link to="/players">
                        <Button variant="secondary" className="py-2 px-4 text-sm font-semibold shadow-xs bg-white text-slate-700 border border-slate-200 hover:bg-slate-50">
                            👥 Gestionar Jugadores
                        </Button>
                    </Link>
                </div>
            </div>

            {/* Stats Grid Compacto */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="p-4 border border-slate-200/80 bg-white shadow-xs text-center">
                    <div className="text-3xl font-bold text-blue-600 font-display mb-1">{players.length}</div>
                    <div className="text-xs text-slate-400 font-bold uppercase tracking-wider">Jugadores Registrados</div>
                </Card>

                <Card className="p-4 border border-slate-200/80 bg-white shadow-xs text-center">
                    <div className="text-3xl font-bold text-teal-600 font-display mb-1">{activeTournaments.length}</div>
                    <div className="text-xs text-slate-400 font-bold uppercase tracking-wider">Torneos Activos</div>
                </Card>

                <Card className="p-4 border border-slate-200/80 bg-white shadow-xs text-center">
                    <div className="text-3xl font-bold text-slate-700 font-display mb-1">{tournaments.length}</div>
                    <div className="text-xs text-slate-400 font-bold uppercase tracking-wider">Total de Torneos</div>
                </Card>
            </div>

            {/* Torneo Actual */}
            {currentTournament && (
                <Card className="p-5 border border-slate-200/80 bg-white shadow-xs">
                    <div className="flex items-center justify-between mb-3.5 border-b border-slate-100 pb-3">
                        <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-0.5">En Curso</span>
                            <h3 className="text-lg font-bold text-slate-800 font-display">{currentTournament.nombre}</h3>
                        </div>
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            currentTournament.estado === 'inscripcion' ? 'bg-amber-50 text-amber-600 border border-amber-200/40' :
                            currentTournament.estado === 'finalizado' ? 'bg-slate-100 text-slate-600 border border-slate-200' :
                            'bg-blue-50 text-blue-600 border border-blue-200/40'
                        }`}>
                            {currentTournament.estado.toUpperCase()}
                        </span>
                    </div>

                    <p className="text-xs text-slate-400 font-medium mb-5">
                        📅 Vigencia: {currentTournament.fecha_inicio} al {currentTournament.fecha_fin}
                    </p>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 text-center md:text-left">
                        <div>
                            <div className="text-xl font-bold text-emerald-600 font-display">{currentTournament.jugadores_inscritos?.filter(j => j.payment_status).length || 0}</div>
                            <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Pagos Confirmados</div>
                        </div>
                        <div className="border-l border-slate-100 pl-4">
                            <div className="text-xl font-bold text-amber-500 font-display">{currentTournament.jugadores_inscritos?.filter(j => !j.payment_status).length || 0}</div>
                            <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Pagos Pendientes</div>
                        </div>
                        <div className="border-l border-slate-100 pl-4">
                            <div className="text-xl font-bold text-blue-600 font-display">{currentTournament.grupos?.length || 0}</div>
                            <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Grupos Fase I</div>
                        </div>
                        <div className="border-l border-slate-100 pl-4">
                            <div className="text-xl font-bold text-slate-600 font-display">{currentTournament.matches?.length || 0}</div>
                            <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Partidos Totales</div>
                        </div>
                    </div>

                    <div className="flex gap-2">
                        <Link to={`/tournament/${currentTournament.id}`}>
                            <Button variant="primary" className="text-xs font-semibold py-2 px-3">
                                Administrar Torneo →
                            </Button>
                        </Link>
                        <Link to="/payments">
                            <Button variant="secondary" className="text-xs font-semibold py-2 px-3 bg-white text-slate-700 border border-slate-200 hover:bg-slate-50">
                                Gestionar Pagos 💵
                            </Button>
                        </Link>
                    </div>
                </Card>
            )}

            {/* Acciones Rápidas */}
            {!currentTournament && (
                <Card className="p-5 border border-slate-200/80 bg-white shadow-xs">
                    <h2 className="text-base font-bold text-slate-800 mb-3.5 border-b border-slate-100 pb-2">Acciones Rápidas</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Link to="/tournaments">
                            <div className="bg-slate-50 hover:bg-slate-100/70 p-4 rounded-lg border border-slate-150 transition-all cursor-pointer flex gap-4 items-center">
                                <div className="text-2xl p-2 bg-white rounded-lg border border-slate-200">🏆</div>
                                <div>
                                    <h3 className="text-sm font-bold text-slate-800 mb-0.5">Crear Torneo</h3>
                                    <p className="text-[11px] text-slate-400">Configura modalidad y arranca la fase de inscripciones.</p>
                                </div>
                            </div>
                        </Link>

                        <Link to="/players">
                            <div className="bg-slate-50 hover:bg-slate-100/70 p-4 rounded-lg border border-slate-150 transition-all cursor-pointer flex gap-4 items-center">
                                <div className="text-2xl p-2 bg-white rounded-lg border border-slate-200">👥</div>
                                <div>
                                    <h3 className="text-sm font-bold text-slate-800 mb-0.5">Base de Jugadores</h3>
                                    <p className="text-[11px] text-slate-400">Registra y edita rankings, datos nacionales y clubes.</p>
                                </div>
                            </div>
                        </Link>
                    </div>
                </Card>
            )}
        </div>
    );
}

export default HomePage;
