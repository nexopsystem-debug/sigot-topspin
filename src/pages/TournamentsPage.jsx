import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { STORAGE_KEYS } from '../services/storageService';
import { Tournament } from '../models/Tournament';
import { DISCIPLINES, TOURNAMENT_CATEGORIES } from '../constants/colors';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import { Input, Select } from '../components/ui/Input';

export function TournamentsPage() {
    const [tournaments, setTournaments] = useLocalStorage(STORAGE_KEYS.TOURNAMENTS, []);
    const [currentTournamentId, setCurrentTournamentId] = useLocalStorage(STORAGE_KEYS.CURRENT_TOURNAMENT, null);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [formData, setFormData] = useState({
        nombre: '',
        fecha_inicio: new Date().toISOString().split('T')[0],
        fecha_fin: new Date().toISOString().split('T')[0],
        sede: '',
        organizadores: '',
        disciplina: 'Tenis de Mesa',
        categoria: 'Libre',
        costo: 10,
        modalidad: 'mixto',
        genero: 'Libre',
    });

    const handleCreateTournament = (e) => {
        e.preventDefault();

        const newTournament = new Tournament(formData);
        setTournaments([...tournaments, newTournament.toJSON()]);
        setCurrentTournamentId(newTournament.id);
        setShowCreateModal(false);

        // Reset form
        setFormData({
            nombre: '',
            fecha_inicio: new Date().toISOString().split('T')[0],
            fecha_fin: new Date().toISOString().split('T')[0],
            sede: '',
            organizadores: '',
            disciplina: 'Tenis de Mesa',
            categoria: 'Libre',
            costo: 10,
            modalidad: 'mixto',
            genero: 'Libre',
        });
    };

    const handleDeleteTournament = (tournamentId) => {
        if (confirm('¿Estás seguro de eliminar este torneo?')) {
            setTournaments(tournaments.filter(t => t.id !== tournamentId));
            if (currentTournamentId === tournamentId) {
                setCurrentTournamentId(null);
            }
        }
    };

    const getStateColor = (estado) => {
        switch (estado) {
            case 'inscripcion': return 'bg-amber-50 text-amber-600 border border-amber-200/40';
            case 'grupos': return 'bg-blue-50 text-blue-600 border border-blue-200/40';
            case 'bracket': return 'bg-blue-50 text-blue-600 border border-blue-200/40';
            case 'finalizado': return 'bg-slate-100 text-slate-600 border border-slate-250';
            default: return 'bg-slate-50 text-slate-500';
        }
    };

    const getStateLabel = (estado) => {
        switch (estado) {
            case 'inscripcion': return 'Inscripción';
            case 'grupos': return 'Grupos';
            case 'bracket': return 'Llaves';
            case 'finalizado': return 'Finalizado';
            default: return estado;
        }
    };

    return (
        <div className="space-y-6 animate-fade-in font-sans">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200/80 pb-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Gestión de Torneos</h1>
                    <p className="text-xs text-slate-500">Crea campeonatos, diseña modalidades y supervisa arbitraje.</p>
                </div>

                <Button
                    variant="primary"
                    onClick={() => setShowCreateModal(true)}
                    className="py-2 px-3 text-xs font-semibold"
                >
                    🏆 Crear Torneo
                </Button>
            </div>

            {/* Stats KPIs */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white border border-slate-200 p-3 rounded-lg text-center shadow-xs">
                    <div className="text-xl font-bold text-blue-600 font-display">{tournaments.length}</div>
                    <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Total Torneos</div>
                </div>
                <div className="bg-white border border-slate-200 p-3 rounded-lg text-center shadow-xs">
                    <div className="text-xl font-bold text-amber-500 font-display">
                        {tournaments.filter(t => t.estado === 'inscripcion').length}
                    </div>
                    <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">En Inscripción</div>
                </div>
                <div className="bg-white border border-slate-200 p-3 rounded-lg text-center shadow-xs">
                    <div className="text-xl font-bold text-teal-600 font-display">
                        {tournaments.filter(t => t.estado === 'grupos' || t.estado === 'bracket').length}
                    </div>
                    <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">En Curso</div>
                </div>
                <div className="bg-white border border-slate-200 p-3 rounded-lg text-center shadow-xs">
                    <div className="text-xl font-bold text-slate-500 font-display">
                        {tournaments.filter(t => t.estado === 'finalizado').length}
                    </div>
                    <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Finalizados</div>
                </div>
            </div>

            {/* Tournaments List */}
            {tournaments.length === 0 ? (
                <div className="bg-white rounded-lg border border-slate-200 p-12 text-center text-slate-400 shadow-xs">
                    <div className="text-5xl mb-3">🏆</div>
                    <h3 className="text-lg font-bold text-slate-700 mb-1">No hay torneos registrados</h3>
                    <p className="text-xs mb-4">Comienza creando tu primer torneo para habilitar las inscripciones.</p>
                    <Button variant="primary" onClick={() => setShowCreateModal(true)} className="py-2 px-3 text-xs font-semibold">
                        Crear Primer Torneo
                    </Button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {tournaments.map((tournament) => (
                        <div key={tournament.id} className="bg-white border border-slate-200 p-5 rounded-xl flex flex-col justify-between h-64 shadow-xs relative hover:border-slate-300 transition-all duration-200">
                            {/* Badge de torneo actual */}
                            {tournament.id === currentTournamentId && (
                                <span className="absolute top-4 right-4 bg-blue-50 text-blue-600 border border-blue-200 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                                    ACTUAL
                                </span>
                            )}

                            <div>
                                <div className="mb-3 flex flex-wrap gap-1.5">
                                    <span className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold ${getStateColor(tournament.estado)}`}>
                                        {getStateLabel(tournament.estado)}
                                    </span>
                                    <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-50 border border-slate-200 text-slate-600">
                                        {tournament.modalidad === 'todos_contra_todos' ? 'Liga' : 'Grupos + Bracket'}
                                    </span>
                                    <span className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                        tournament.genero === 'Masculino' ? 'bg-blue-50 text-blue-600 border border-blue-200/50' :
                                        tournament.genero === 'Femenino' ? 'bg-pink-50 text-pink-600 border border-pink-200/50' :
                                        'bg-purple-50 text-purple-600 border border-purple-200/50'
                                    }`}>
                                        🚹🚺 {tournament.genero || 'Libre'}
                                    </span>
                                </div>

                                <h3 className="text-base font-bold text-slate-800 font-display mb-1 truncate max-w-[85%]">{tournament.nombre}</h3>
                                <div className="text-slate-400 text-xs font-medium mb-4">
                                    📅 {tournament.fecha_inicio} a {tournament.fecha_fin}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2.5 mb-4">
                                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-150 text-center">
                                    <div className="text-base font-bold text-slate-800 font-display">
                                        {tournament.jugadores_inscritos?.length || 0}
                                    </div>
                                    <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Inscritos</div>
                                </div>
                                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-150 text-center">
                                    <div className="text-base font-bold text-slate-800 font-display">
                                        {tournament.matches?.length || 0}
                                    </div>
                                    <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Partidos</div>
                                </div>
                            </div>

                            <div className="flex gap-2 border-t border-slate-100 pt-3">
                                <Link to={`/tournament/${tournament.id}`} className="flex-1">
                                    <Button variant="primary" className="w-full py-1.5 text-xs font-semibold">
                                        Administrar
                                    </Button>
                                </Link>
                                <Button
                                    variant="danger"
                                    onClick={() => handleDeleteTournament(tournament.id)}
                                    className="py-1.5 px-3 bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 rounded-lg text-xs"
                                >
                                    🗑️
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Create Tournament Modal */}
            <Modal
                isOpen={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                title="Crear Nuevo Torneo"
                size="lg"
            >
                <form onSubmit={handleCreateTournament} className="space-y-3 font-sans">
                    <Input
                        label="Nombre del Torneo *"
                        type="text"
                        value={formData.nombre}
                        onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                        placeholder="Campeonato Nacional 2024"
                        className="text-xs focus:ring-blue-500/20"
                        required
                    />

                    <div className="grid grid-cols-2 gap-3">
                        <Input
                            label="Fecha de Inicio *"
                            type="date"
                            value={formData.fecha_inicio}
                            onChange={(e) => setFormData({ ...formData, fecha_inicio: e.target.value })}
                            className="text-xs"
                            required
                        />
                        <Input
                            label="Fecha de Fin *"
                            type="date"
                            value={formData.fecha_fin}
                            onChange={(e) => setFormData({ ...formData, fecha_fin: e.target.value })}
                            className="text-xs"
                            required
                        />
                    </div>

                    <Input
                        label="Sede del Torneo *"
                        type="text"
                        value={formData.sede}
                        onChange={(e) => setFormData({ ...formData, sede: e.target.value })}
                        placeholder="Polideportivo Central"
                        className="text-xs"
                        required
                    />

                    <Input
                        label="Organizadores del Torneo *"
                        type="text"
                        value={formData.organizadores}
                        onChange={(e) => setFormData({ ...formData, organizadores: e.target.value })}
                        placeholder="Federación Venezolana de Tenis de Mesa"
                        className="text-xs"
                        required
                    />

                    <Select
                        label="Disciplina *"
                        value={formData.disciplina}
                        onChange={(e) => setFormData({ ...formData, disciplina: e.target.value })}
                        options={DISCIPLINES.map(d => ({ value: d, label: d }))}
                        className="text-xs"
                        required
                    />

                    <Select
                        label="Categoría *"
                        value={formData.categoria}
                        onChange={(e) => setFormData({ ...formData, categoria: e.target.value })}
                        options={TOURNAMENT_CATEGORIES.map(c => ({ value: c, label: c }))}
                        className="text-xs"
                        required
                    />

                    <Select
                        label="Modalidad de Juego *"
                        value={formData.modalidad}
                        onChange={(e) => setFormData({ ...formData, modalidad: e.target.value })}
                        options={[
                            { value: 'mixto', label: 'Grupos + Eliminatoria' },
                            { value: 'todos_contra_todos', label: 'Todos contra Todos (Liga / Round Robin)' }
                        ]}
                        className="text-xs"
                        required
                    />

                    <Select
                        label="Género del Torneo *"
                        value={formData.genero}
                        onChange={(e) => setFormData({ ...formData, genero: e.target.value })}
                        options={[
                            { value: 'Libre', label: 'Libre / Mixto (Hombres y Mujeres)' },
                            { value: 'Masculino', label: 'Masculino (Solo Hombres)' },
                            { value: 'Femenino', label: 'Femenino (Solo Mujeres)' }
                        ]}
                        className="text-xs"
                        required
                    />

                    <Input
                        label="Costo del Torneo (USD $) *"
                        type="number"
                        value={formData.costo}
                        onChange={(e) => setFormData({ ...formData, costo: parseFloat(e.target.value) || 0 })}
                        placeholder="10.00"
                        min="0"
                        step="1"
                        className="text-xs"
                        required
                    />

                    <div className="flex gap-2 pt-3 border-t border-slate-100 mt-4">
                        <Button type="submit" variant="primary" className="flex-1 py-2 text-xs font-semibold">
                            Crear Torneo
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={() => setShowCreateModal(false)}
                            className="py-2 px-3 text-xs font-semibold text-slate-500 hover:bg-slate-100"
                        >
                            Cancelar
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}

export default TournamentsPage;
