import React, { useState, useEffect } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { STORAGE_KEYS, getFromStorage, saveToStorage } from '../services/storageService';
import { Player } from '../models/Player';
import { generateMockPlayers, parseCSV, parseGoogleFormsData } from '../utils/dataImport';
import { syncTopspinPlayers, getLastSyncTime } from '../services/topspinSyncService';
import PlayerCard from '../components/PlayerCard';
import PlayerForm from '../components/PlayerForm';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useToast } from '../contexts/ToastContext';

/**
 * Página de gestión de jugadores con sincronización bidireccional TOPSPIN
 */
export function PlayersPage() {
    const [players, setPlayers] = useLocalStorage(STORAGE_KEYS.PLAYERS, []);
    const [showAddModal, setShowAddModal] = useState(false);
    const [selectedPlayer, setSelectedPlayer] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedClub, setSelectedClub] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [showImportModal, setShowImportModal] = useState(false);
    const [importType, setImportType] = useState(null);
    const [importData, setImportData] = useState('');
    const [isSyncing, setIsSyncing] = useState(false);
    const [lastSync, setLastSync] = useState(getLastSyncTime());
    const { addToast } = useToast();

    const OFFICIAL_CLUBS = [
        "TOPSPIN Academy & Club",
        "Academia Francisco Lopez",
        "Academia Navas TT",
        "Armenio",
        "Club Tachira",
        "Dragon Dorado",
        "Fasanaro Sport",
        "Hermandad Gallega",
        "Hogar Canario",
        "La Candelaria",
        "Paracotos",
        "Parque Miranda",
        "San Jose",
        "Tablet Pong",
        "The Best",
        "Los Proceres",
        "UCV",
        "VAAC (Valle Arriba Atletic Club)",
        "Independiente"
    ];

    const CATEGORIES = [
        "Libre",
        "Primera Categoría (Libre)",
        "Segunda Categoría",
        "Tercera Categoría",
        "Cuarta Categoría",
        "Quinta Categoría",
        "Máster 40+",
        "Máster 50+",
        "Máster 60+",
        "Máster 70+",
        "Máster 80+",
        "Sub 7",
        "Sub 9",
        "Sub 11",
        "Sub 13",
        "Sub 15",
        "Sub 18",
        "Sub 21"
    ];

    // Escuchar eventos globales de sincronización
    useEffect(() => {
        const handleSyncEvent = () => {
            const updated = getFromStorage(STORAGE_KEYS.PLAYERS, []);
            setPlayers(updated);
            setLastSync(getLastSyncTime());
        };

        window.addEventListener('sigot_players_updated', handleSyncEvent);
        return () => window.removeEventListener('sigot_players_updated', handleSyncEvent);
    }, [setPlayers]);

    const allClubs = Array.from(new Set([
        ...OFFICIAL_CLUBS,
        ...players.map(p => p.club).filter(Boolean)
    ])).sort();

    const handleSyncTopspin = async () => {
        setIsSyncing(true);
        try {
            const res = await syncTopspinPlayers();
            if (res.success) {
                const updated = getFromStorage(STORAGE_KEYS.PLAYERS, []);
                setPlayers(updated);
                setLastSync(getLastSyncTime());
                if (addToast) {
                    addToast(`✅ ¡${res.topspinCount} atletas de TOPSPIN sincronizados correctamente!`, 'success');
                }
            } else {
                if (addToast) addToast(`⚠️ Error al sincronizar con TOPSPIN: ${res.error}`, 'error');
            }
        } catch (err) {
            if (addToast) addToast('⚠️ Error de conexión con el servidor TOPSPIN', 'error');
        } finally {
            setIsSyncing(false);
        }
    };

    const handleAddPlayer = (playerData) => {
        const newPlayer = new Player(playerData);
        setPlayers([...players, newPlayer.toJSON()]);
        setShowAddModal(false);
        if (addToast) addToast('Jugador agregado exitosamente', 'success');
    };

    const handleEditPlayer = (playerData) => {
        setPlayers(players.map(p =>
            p.id_nacional === selectedPlayer.id_nacional ? { ...p, ...playerData } : p
        ));
        setSelectedPlayer(null);
        if (addToast) addToast('Jugador actualizado exitosamente', 'success');
    };

    const handleDeletePlayer = (playerId) => {
        if (confirm('¿Estás seguro de eliminar este jugador?')) {
            setPlayers(players.filter(p => p.id_nacional !== playerId));
            if (addToast) addToast('Jugador eliminado', 'info');
        }
    };

    const handleImport = () => {
        try {
            let importedPlayers = [];

            if (importType === 'mock') {
                importedPlayers = generateMockPlayers(32);
                setPlayers([...players, ...importedPlayers.map(p => p.toJSON())]);
                if (addToast) addToast(`Se generaron ${importedPlayers.length} jugadores ficticios exitosamente`, 'success');
                setShowImportModal(false);
                setImportData('');
                return;
            } else if (importType === 'csv') {
                importedPlayers = parseCSV(importData);
            } else if (importType === 'google') {
                importedPlayers = parseGoogleFormsData(importData);
            }

            const newPlayers = importedPlayers.map(p => p.toJSON ? p.toJSON() : p);
            setPlayers([...players, ...newPlayers]);
            setShowImportModal(false);
            setImportData('');
            if (addToast) addToast(`${newPlayers.length} jugadores importados exitosamente`, 'success');
        } catch (error) {
            alert('Error al importar datos: ' + error.message);
        }
    };

    // Filtrar jugadores
    const filteredPlayers = players.filter(player => {
        const name = `${player.nombre || ''} ${player.apellido || ''} ${player.nombreCompleto || ''}`.toLowerCase();
        const club = (player.club || '').toLowerCase();
        const id = (player.id_nacional || player.cedula || '').toLowerCase();
        const search = searchTerm.toLowerCase();

        const matchesSearch = name.includes(search) || club.includes(search) || id.includes(search);
        const matchesClub = !selectedClub || player.club === selectedClub;
        const matchesCategory = !selectedCategory || player.categoria === selectedCategory;

        return matchesSearch && matchesClub && matchesCategory;
    });

    const sortedPlayers = [...filteredPlayers].sort((a, b) => (b.ranking || b.elo || 0) - (a.ranking || a.elo || 0));

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div>
                    <div className="flex items-center gap-2">
                        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white font-display uppercase tracking-tight">
                            Padrón de Jugadores & Ranking
                        </h2>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20">
                            {players.length} Atletas
                        </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        Sincronizado en tiempo real con la base de datos oficial de TOPSPIN y el sistema SIGOT
                    </p>
                </div>

                <div className="flex flex-wrap gap-2 w-full md:w-auto">
                    
                    {/* Botón Sincronizar */}
                    <button
                        onClick={handleSyncTopspin}
                        disabled={isSyncing}
                        className="py-2 px-3.5 text-xs font-black uppercase tracking-wider bg-red-600 hover:bg-red-500 text-white rounded-xl shadow-md shadow-red-950/20 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                        <span className={`text-sm ${isSyncing ? 'animate-spin' : ''}`}>🔄</span>
                        <span>{isSyncing ? 'Sincronizando...' : 'Sincronizar TOPSPIN Web'}</span>
                    </button>

                    <Button
                        variant="primary"
                        onClick={() => setShowAddModal(true)}
                        className="py-2 px-3 text-xs font-bold bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:brightness-110 rounded-xl"
                    >
                        ➕ Nuevo Jugador
                    </Button>

                    <Button
                        variant="secondary"
                        onClick={() => {
                            setImportType('google');
                            setShowImportModal(true);
                        }}
                        className="py-2 px-3 text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 rounded-xl"
                    >
                        📝 Forms
                    </Button>

                    <Button
                        variant="secondary"
                        onClick={() => {
                            setImportType('csv');
                            setShowImportModal(true);
                        }}
                        className="py-2 px-3 text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 rounded-xl"
                    >
                        📄 CSV
                    </Button>
                </div>
            </div>

            {/* Search Bar & Filters */}
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                    <div className="md:col-span-2">
                        <Input
                            type="text"
                            placeholder="Buscar por nombre, club o cédula..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="text-xs py-2 dark:bg-slate-950 dark:border-slate-700 dark:text-white"
                            icon={
                                <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            }
                        />
                    </div>

                    <div>
                        <select
                            value={selectedClub}
                            onChange={(e) => setSelectedClub(e.target.value)}
                            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-xl p-2 text-xs focus:outline-none focus:ring-1 focus:ring-red-500 h-[38px] font-semibold"
                        >
                            <option value="">Todos los Clubes</option>
                            {allClubs.map(cName => (
                                <option key={cName} value={cName}>{cName}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <select
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-xl p-2 text-xs focus:outline-none focus:ring-1 focus:ring-red-500 h-[38px] font-semibold"
                        >
                            <option value="">Todas las Categorías</option>
                            {CATEGORIES.map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* Stats KPIs */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl text-center shadow-sm">
                    <div className="text-2xl font-black text-red-600 dark:text-red-500 font-display">{players.length}</div>
                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Jugadores</div>
                </div>
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl text-center shadow-sm">
                    <div className="text-2xl font-black text-amber-500 font-display">
                        {sortedPlayers[0]?.ranking || 1798}
                    </div>
                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Top Rating ELO</div>
                </div>
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl text-center shadow-sm">
                    <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-display">
                        {players.reduce((sum, p) => sum + (p.victorias || 0), 0)}
                    </div>
                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Victorias Registradas</div>
                </div>
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl text-center shadow-sm">
                    <div className="text-2xl font-black text-blue-600 dark:text-blue-400 font-display">
                        {new Set(players.map(p => p.club)).size}
                    </div>
                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Clubes Participantes</div>
                </div>
            </div>

            {/* Players Grid */}
            {sortedPlayers.length === 0 ? (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 rounded-2xl text-center text-slate-400 shadow-sm space-y-3">
                    <div className="text-4xl">👥</div>
                    <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
                        {searchTerm ? 'No se encontraron jugadores coincidentes' : 'No hay jugadores cargados en la base de datos'}
                    </h3>
                    <p className="text-xs max-w-sm mx-auto">
                        {searchTerm ? 'Prueba con otro nombre, club o número de cédula.' : 'Haz clic en Sincronizar TOPSPIN Web para traer todos los atletas registrados.'}
                    </p>
                    <button
                        onClick={handleSyncTopspin}
                        className="py-2.5 px-4 text-xs font-bold bg-red-600 text-white rounded-xl hover:bg-red-500 transition-all cursor-pointer"
                    >
                        🔄 Sincronizar Atletas Ahora
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 justify-items-center">
                    {sortedPlayers.map((player) => (
                        <div key={player.id_nacional || player.cedula} className="relative group w-full flex justify-center">
                            <PlayerCard
                                player={player}
                                onClick={() => setSelectedPlayer(player)}
                            />

                            {/* Quick Action Buttons */}
                            <div className="absolute top-2 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1 z-10">
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setSelectedPlayer(player);
                                    }}
                                    className="p-1.5 bg-blue-50 dark:bg-slate-800 hover:bg-blue-100 text-blue-600 dark:text-blue-400 rounded-lg border border-blue-200 dark:border-slate-700 shadow-xs cursor-pointer text-xs"
                                    title="Editar datos"
                                >
                                    ✏️
                                </button>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleDeletePlayer(player.id_nacional);
                                    }}
                                    className="p-1.5 bg-red-50 dark:bg-slate-800 hover:bg-red-100 text-red-600 dark:text-red-400 rounded-lg border border-red-200 dark:border-slate-700 shadow-xs cursor-pointer text-xs"
                                    title="Eliminar de SIGOT"
                                >
                                    🗑️
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Add Player Modal */}
            <Modal
                isOpen={showAddModal}
                onClose={() => setShowAddModal(false)}
                title="Agregar Nuevo Jugador a SIGOT"
                size="lg"
            >
                <PlayerForm
                    onSubmit={handleAddPlayer}
                    onCancel={() => setShowAddModal(false)}
                    existingPlayers={players}
                />
            </Modal>

            {/* Edit Player Modal */}
            <Modal
                isOpen={selectedPlayer !== null}
                onClose={() => setSelectedPlayer(null)}
                title="Perfil y Datos del Jugador"
                size="lg"
            >
                {selectedPlayer && (
                    <PlayerForm
                        onSubmit={handleEditPlayer}
                        onCancel={() => setSelectedPlayer(null)}
                        initialData={selectedPlayer}
                        existingPlayers={players}
                    />
                )}
            </Modal>

            {/* Import Modal */}
            <Modal
                isOpen={showImportModal}
                onClose={() => {
                    setShowImportModal(false);
                    setImportData('');
                }}
                title={
                    importType === 'csv' ? 'Importar desde CSV' :
                        importType === 'google' ? 'Importar desde Google Forms' :
                            'Importar Jugadores'
                }
                size="lg"
            >
                <div className="space-y-4">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                        Pega los datos separados por comas o tabulaciones para importar en bloque.
                    </p>
                    <textarea
                        value={importData}
                        onChange={(e) => setImportData(e.target.value)}
                        placeholder="Cédula, Nombre, Apellido, Club, Rating, Categoría..."
                        className="w-full h-40 p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono dark:text-white"
                    ></textarea>
                    <div className="flex justify-end gap-2">
                        <Button variant="secondary" onClick={() => setShowImportModal(false)}>Cancelar</Button>
                        <Button variant="primary" onClick={handleImport}>Importar Datos</Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}

export default PlayersPage;
