import { useLocalStorage } from './useLocalStorage';
import { STORAGE_KEYS } from '../services/storageService';
import { Tournament } from '../models/Tournament';
import { Player } from '../models/Player';
import { Match } from '../models/Match';

/**
 * Hook personalizado para gestionar el estado del torneo actual
 * @returns {Object} Estado y funciones del torneo
 */
export function useTournament() {
    const [tournaments, setTournaments] = useLocalStorage(STORAGE_KEYS.TOURNAMENTS, []);
    const [currentTournamentId, setCurrentTournamentId] = useLocalStorage(STORAGE_KEYS.CURRENT_TOURNAMENT, null);
    const [players, setPlayers] = useLocalStorage(STORAGE_KEYS.PLAYERS, []);

    // Obtener torneo actual
    const currentTournament = tournaments.find(t => t.id === currentTournamentId) || null;

    // Crear nuevo torneo
    const createTournament = (tournamentData) => {
        const newTournament = new Tournament(tournamentData);
        setTournaments([...tournaments, newTournament.toJSON()]);
        setCurrentTournamentId(newTournament.id);
        return newTournament;
    };

    // Actualizar torneo
    const updateTournament = (tournamentId, updates) => {
        setTournaments(tournaments.map(t =>
            t.id === tournamentId ? { ...t, ...updates } : t
        ));
    };

    // Eliminar torneo
    const deleteTournament = (tournamentId) => {
        setTournaments(tournaments.filter(t => t.id !== tournamentId));
        if (currentTournamentId === tournamentId) {
            setCurrentTournamentId(null);
        }
    };

    // Inscribir jugador
    const registerPlayer = (playerId, paymentStatus = false) => {
        if (!currentTournament) return false;

        const alreadyRegistered = currentTournament.jugadores_inscritos.some(
            j => j.player_id === playerId
        );

        if (alreadyRegistered) return false;

        const updatedInscriptions = [
            ...currentTournament.jugadores_inscritos,
            { player_id: playerId, payment_status: paymentStatus }
        ];

        updateTournament(currentTournament.id, {
            jugadores_inscritos: updatedInscriptions
        });

        return true;
    };

    // Actualizar estado de pago
    const updatePaymentStatus = (playerId, status) => {
        if (!currentTournament) return false;

        const updatedInscriptions = currentTournament.jugadores_inscritos.map(j =>
            j.player_id === playerId ? { ...j, payment_status: status } : j
        );

        updateTournament(currentTournament.id, {
            jugadores_inscritos: updatedInscriptions
        });

        return true;
    };

    // Obtener jugadores inscritos con datos completos
    const getRegisteredPlayers = () => {
        if (!currentTournament) return [];

        return currentTournament.jugadores_inscritos.map(inscription => {
            const player = players.find(p => p.id_nacional === inscription.player_id);
            return {
                ...player,
                payment_status: inscription.payment_status
            };
        }).filter(p => p.id_nacional); // Filtrar jugadores no encontrados
    };

    // Agregar partido
    const addMatch = (matchData) => {
        if (!currentTournament) return false;

        const newMatch = new Match(matchData);
        const updatedMatches = [...(currentTournament.matches || []), newMatch.toJSON()];

        updateTournament(currentTournament.id, {
            matches: updatedMatches
        });

        return newMatch;
    };

    // Actualizar partido
    const updateMatch = (matchId, updates) => {
        if (!currentTournament) return false;

        const updatedMatches = currentTournament.matches.map(m =>
            m.match_id === matchId ? { ...m, ...updates } : m
        );

        updateTournament(currentTournament.id, {
            matches: updatedMatches
        });

        return true;
    };

    // Generar grupos
    const generateGroups = (groups) => {
        if (!currentTournament) return false;

        // Extraer todos los partidos de los grupos
        const allMatches = groups.flatMap(group => group.matches.map(m => m.toJSON ? m.toJSON() : m));

        updateTournament(currentTournament.id, {
            grupos: groups,
            matches: allMatches,
            estado: 'grupos'
        });

        return true;
    };

    return {
        // Estado
        tournaments,
        currentTournament,
        players,

        // Funciones de torneo
        createTournament,
        updateTournament,
        deleteTournament,
        setCurrentTournamentId,

        // Funciones de inscripción
        registerPlayer,
        updatePaymentStatus,
        getRegisteredPlayers,

        // Funciones de partidos
        addMatch,
        updateMatch,

        // Funciones de grupos
        generateGroups,
    };
}

export default useTournament;
