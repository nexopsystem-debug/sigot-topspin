import React, { useState } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { STORAGE_KEYS } from '../services/storageService';
import { useToast } from '../contexts/ToastContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { Input } from '../components/ui/Input';

export function PaymentsPage() {
    const [tournaments, setTournaments] = useLocalStorage(STORAGE_KEYS.TOURNAMENTS, []);
    const { addToast } = useToast();
    
    // Obtener el torneo activo por defecto o el primero
    const [currentTournamentId, setCurrentTournamentId] = useLocalStorage(STORAGE_KEYS.CURRENT_TOURNAMENT, null);
    const [selectedTournamentId, setSelectedTournamentId] = useState(currentTournamentId || tournaments[0]?.id || '');
    const [searchTerm, setSearchTerm] = useState('');

    const selectedTournament = tournaments.find(t => t.id === selectedTournamentId);
    
    // Costo de inscripción estándar por defecto ($10)
    const INSCRIPTION_FEE = selectedTournament?.configuracion?.costo_inscripcion || 10;

    const handleTournamentChange = (e) => {
        setSelectedTournamentId(e.target.value);
    };

    // Alternar el estado de pago del jugador
    const togglePaymentStatus = (playerId) => {
        if (!selectedTournament) return;

        const updatedInscritos = selectedTournament.jugadores_inscritos.map(inscrito => {
            if (inscrito.player_id === playerId) {
                const newStatus = !inscrito.payment_status;
                addToast(
                    newStatus 
                        ? '✅ Pago registrado con éxito' 
                        : '🔄 Estado de pago revertido a Pendiente', 
                    newStatus ? 'success' : 'info'
                );
                return { ...inscrito, payment_status: newStatus };
            }
            return inscrito;
        });

        // Actualizar base de datos de torneos
        const updatedTournaments = tournaments.map(t => {
            if (t.id === selectedTournament.id) {
                return { ...t, jugadores_inscritos: updatedInscritos };
            }
            return t;
        });

        setTournaments(updatedTournaments);
    };

    // Cálculos contables
    const jugadoresInscritos = selectedTournament?.jugadores_inscritos || [];
    
    // Recuperar info completa de jugadores para cruzar nombres
    const [allPlayers] = useLocalStorage(STORAGE_KEYS.PLAYERS, []);
    
    const inscritosConInfo = jugadoresInscritos.map(insc => {
        const pInfo = allPlayers.find(p => p.id_nacional === insc.player_id);
        return {
            ...insc,
            nombre: pInfo ? `${pInfo.nombre} ${pInfo.apellido}` : 'Jugador Desconocido',
            club: pInfo?.club || 'Sin Club',
            cedula: insc.player_id
        };
    });

    const totalInscritos = inscritosConInfo.length;
    const pagadosCount = inscritosConInfo.filter(j => j.payment_status).length;
    const pendientesCount = totalInscritos - pagadosCount;

    const totalRecaudado = pagadosCount * INSCRIPTION_FEE;
    const totalPendiente = pendientesCount * INSCRIPTION_FEE;
    const tasaRecaudacion = totalInscritos > 0 ? Math.round((pagadosCount / totalInscritos) * 100) : 0;

    // Filtrar por búsqueda
    const filteredInscritos = inscritosConInfo.filter(j => 
        j.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        j.club.toLowerCase().includes(searchTerm.toLowerCase()) ||
        j.cedula.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6 animate-fade-in font-sans">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Contabilidad y Control de Pagos</h1>
                    <p className="text-sm text-slate-500">Administra los ingresos de las inscripciones y el balance contable.</p>
                </div>

                <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-slate-200 shadow-xs">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Torneo:</label>
                    <select 
                        value={selectedTournamentId}
                        onChange={handleTournamentChange}
                        className="bg-transparent border-0 text-sm font-semibold text-slate-700 focus:outline-none cursor-pointer"
                    >
                        {tournaments.map(t => (
                            <option key={t.id} value={t.id}>{t.nombre}</option>
                        ))}
                        {tournaments.length === 0 && <option value="">No hay torneos registrados</option>}
                    </select>
                </div>
            </div>

            {selectedTournament ? (
                <>
                    {/* KPI Stats Widgets */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <Card className="p-4 border border-slate-200/80 bg-white shadow-xs">
                            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Monto Recaudado</div>
                            <div className="text-2xl font-bold text-blue-600 font-display">${totalRecaudado.toLocaleString()}</div>
                            <div className="text-[10px] text-slate-400 mt-1">{pagadosCount} jugadores pagados</div>
                        </Card>

                        <Card className="p-4 border border-slate-200/80 bg-white shadow-xs">
                            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Monto Pendiente</div>
                            <div className="text-2xl font-bold text-amber-500 font-display">${totalPendiente.toLocaleString()}</div>
                            <div className="text-[10px] text-slate-400 mt-1">{pendientesCount} jugadores por cobrar</div>
                        </Card>

                        <Card className="p-4 border border-slate-200/80 bg-white shadow-xs">
                            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Tasa de Recaudación</div>
                            <div className="flex items-center gap-2">
                                <div className="text-2xl font-bold text-emerald-600 font-display">{tasaRecaudacion}%</div>
                                <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                                    <div 
                                        className="h-full bg-emerald-500 rounded-full" 
                                        style={{ width: `${tasaRecaudacion}%` }}
                                    ></div>
                                </div>
                            </div>
                            <div className="text-[10px] text-slate-400 mt-1">Costo Inscripción: ${INSCRIPTION_FEE}</div>
                        </Card>

                        <Card className="p-4 border border-slate-200/80 bg-white shadow-xs">
                            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Total Inscritos</div>
                            <div className="text-2xl font-bold text-slate-800 font-display">{totalInscritos}</div>
                            <div className="text-[10px] text-slate-400 mt-1">Capacidad máxima del torneo</div>
                        </Card>
                    </div>

                    {/* Buscador */}
                    <div className="bg-white p-3 rounded-lg border border-slate-200/80 shadow-xs">
                        <Input
                            type="text"
                            placeholder="Buscar por jugador, club o cédula..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="text-sm py-2 px-3 focus:ring-blue-500/20"
                            icon={
                                <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            }
                        />
                    </div>

                    {/* Tabla de Cobros */}
                    <div className="bg-white rounded-lg border border-slate-200/80 shadow-xs overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                                        <th className="py-3 px-4">Jugador</th>
                                        <th className="py-3 px-4">Cédula</th>
                                        <th className="py-3 px-4">Club</th>
                                        <th className="py-3 px-4 text-center">Costo</th>
                                        <th className="py-3 px-4 text-center">Estado de Pago</th>
                                        <th className="py-3 px-4 text-right">Acción</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 text-sm">
                                    {filteredInscritos.map(inscrito => (
                                        <tr key={inscrito.player_id} className="hover:bg-slate-50/50 transition-colors">
                                            <td className="py-3 px-4 font-semibold text-slate-800">{inscrito.nombre}</td>
                                            <td className="py-3 px-4 text-slate-500 font-mono text-xs">{inscrito.cedula}</td>
                                            <td className="py-3 px-4 text-slate-500">{inscrito.club}</td>
                                            <td className="py-3 px-4 text-center font-bold text-slate-700">${INSCRIPTION_FEE}</td>
                                            <td className="py-3 px-4 text-center">
                                                <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${
                                                    inscrito.payment_status 
                                                        ? 'bg-emerald-50 text-emerald-600 border border-emerald-200/40' 
                                                        : 'bg-amber-50 text-amber-600 border border-amber-200/40'
                                                }`}>
                                                    {inscrito.payment_status ? 'PAGADO' : 'PENDIENTE'}
                                                </span>
                                            </td>
                                            <td className="py-3 px-4 text-right">
                                                <Button
                                                    variant={inscrito.payment_status ? 'secondary' : 'primary'}
                                                    size="sm"
                                                    onClick={() => togglePaymentStatus(inscrito.player_id)}
                                                    className="py-1 px-3 text-xs font-bold"
                                                >
                                                    {inscrito.payment_status ? 'Revertir' : 'Registrar Pago'}
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                    {filteredInscritos.length === 0 && (
                                        <tr>
                                            <td colSpan="6" className="py-8 text-center text-slate-400">
                                                No se encontraron jugadores inscritos que coincidan con la búsqueda.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            ) : (
                <div className="bg-white rounded-lg border border-slate-200 p-12 text-center text-slate-400">
                    <div className="text-5xl mb-3">💵</div>
                    <h3 className="text-xl font-bold text-slate-700 mb-1">No hay torneos activos</h3>
                    <p className="text-sm">Registra un torneo y agrega inscripciones para ver el panel de contabilidad.</p>
                </div>
            )}
        </div>
    );
}

export default PaymentsPage;
