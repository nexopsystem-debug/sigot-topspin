import { GROUP_CONFIG } from '../constants/colors';

/**
 * Servicio mejorado para generación de grupos con rotación de mesas e intercalado
 */

/**
 * Genera grupos balanceados con protección de clubes
 * @param {Array} players - Lista de jugadores
 * @param {number} playersPerGroup - Jugadores por grupo (default: 4)
 * @returns {Array} Grupos generados
 */
export function generateGroupsWithClubProtection(players, playersPerGroup = 4) {
    if (players.length < 4) {
        throw new Error('Se necesitan al menos 4 jugadores para generar grupos');
    }

    // Ordenar jugadores por ranking (descendente)
    const sortedPlayers = [...players].sort((a, b) => (b.ranking || 0) - (a.ranking || 0));

    // Calcular número de grupos
    const numGroups = Math.ceil(sortedPlayers.length / playersPerGroup);
    const groups = Array.from({ length: numGroups }, () => []);

    // Distribuir jugadores con serpenteo y protección de clubes
    let currentGroup = 0;
    let direction = 1; // 1 = adelante, -1 = atrás

    for (const player of sortedPlayers) {
        let placed = false;
        let attempts = 0;
        const maxAttempts = numGroups * 2;

        while (!placed && attempts < maxAttempts) {
            const group = groups[currentGroup];
            const clubCount = group.filter(p => p.club === player.club).length;

            // Verificar si se puede agregar (máximo 2 del mismo club)
            if (clubCount < GROUP_CONFIG.MAX_CLUB_MEMBERS_PER_GROUP) {
                group.push(player);
                placed = true;
            } else {
                // Buscar otro grupo
                currentGroup += direction;
                if (currentGroup >= numGroups) {
                    currentGroup = numGroups - 1;
                    direction = -1;
                } else if (currentGroup < 0) {
                    currentGroup = 0;
                    direction = 1;
                }
            }
            attempts++;
        }

        // Si no se pudo colocar con protección, forzar colocación
        if (!placed) {
            groups[currentGroup % numGroups].push(player);
        }

        // Avanzar al siguiente grupo (serpenteo)
        currentGroup += direction;
        if (currentGroup >= numGroups) {
            currentGroup = numGroups - 1;
            direction = -1;
        } else if (currentGroup < 0) {
            currentGroup = 0;
            direction = 1;
        }
    }

    // Crear objetos de grupo con matches
    return groups.map((groupPlayers, index) => ({
        id: index + 1,
        nombre: `Grupo ${index + 1}`,
        players: groupPlayers,
        matches: generateGroupMatches(groupPlayers, index + 1),
        standings: initializeStandings(groupPlayers)
    }));
}

/**
 * Genera partidos para un grupo (todos contra todos)
 * @param {Array} players - Jugadores del grupo
 * @param {number} groupId - ID del grupo
 * @returns {Array} Lista de partidos
 */
function generateGroupMatches(players, groupId) {
    const matches = [];
    let matchNumber = 1;

    for (let i = 0; i < players.length; i++) {
        for (let j = i + 1; j < players.length; j++) {
            matches.push({
                match_id: `G${groupId}_M${matchNumber}`,
                group_id: groupId,
                jugador_A: players[i].id_nacional,
                jugador_B: players[j].id_nacional,
                estado: 'pendiente',
                sets_A: [],
                sets_B: [],
                ganador: null,
                mesa: null,
                orden: matchNumber
            });
            matchNumber++;
        }
    }

    return matches;
}

/**
 * Inicializa tabla de posiciones
 * @param {Array} players - Jugadores del grupo
 * @returns {Array} Tabla de posiciones
 */
function initializeStandings(players) {
    return players.map(player => ({
        player_id: player.id_nacional,
        nombre: `${player.nombre} ${player.apellido}`,
        club: player.club,
        partidos_jugados: 0,
        partidos_ganados: 0,
        partidos_perdidos: 0,
        sets_ganados: 0,
        sets_perdidos: 0,
        puntos_ganados: 0,
        puntos_perdidos: 0,
        puntos: 0 // Puntos en la tabla
    }));
}

/**
 * Asigna mesas a los partidos con rotación mejorada
 * Distribuye partidos para que todos los grupos jueguen simultáneamente
 * @param {Array} groups - Grupos con partidos
 * @param {number} mesasDisponibles - Número de mesas disponibles
 * @returns {Array} Partidos con mesas asignadas
 */
export function assignTablesWithRotation(groups, mesasDisponibles) {
    // Organizar partidos por número de partido dentro de cada grupo
    const partidosPorRonda = [];

    // Encontrar el máximo número de partidos en cualquier grupo
    const maxPartidos = Math.max(...groups.map(g => g.matches.length));

    // Organizar partidos por ronda (primer partido de cada grupo, segundo partido de cada grupo, etc.)
    for (let partidoNum = 0; partidoNum < maxPartidos; partidoNum++) {
        groups.forEach(group => {
            if (group.matches[partidoNum]) {
                partidosPorRonda.push({
                    ...group.matches[partidoNum],
                    group_id: group.id,
                    partido_num: partidoNum
                });
            }
        });
    }

    // Asignar mesas con rotación
    let mesaActual = 1;
    let ronda = 1;

    partidosPorRonda.forEach((match, index) => {
        match.mesa = mesaActual;
        match.ronda = ronda;
        match.orden_global = index + 1;

        mesaActual++;
        if (mesaActual > mesasDisponibles) {
            mesaActual = 1;
            ronda++;
        }
    });

    return partidosPorRonda;
}

/**
 * Intercala partidos para que un jugador no juegue consecutivamente
 * @param {Array} matches - Lista de partidos
 * @returns {Array} Partidos intercalados
 */
export function intercalateMatches(matches) {
    const intercalated = [];
    const playerLastMatch = new Map();

    // Ordenar partidos por grupo y orden
    const sortedMatches = [...matches].sort((a, b) => {
        if (a.group_id !== b.group_id) return a.group_id - b.group_id;
        return a.orden - b.orden;
    });

    const pending = [...sortedMatches];

    while (pending.length > 0) {
        let placed = false;

        for (let i = 0; i < pending.length; i++) {
            const match = pending[i];
            const lastMatchA = playerLastMatch.get(match.jugador_A) || -2;
            const lastMatchB = playerLastMatch.get(match.jugador_B) || -2;
            const currentPosition = intercalated.length;

            // Verificar si ambos jugadores tienen al menos 1 partido de descanso
            if (currentPosition - lastMatchA > 1 && currentPosition - lastMatchB > 1) {
                intercalated.push(match);
                playerLastMatch.set(match.jugador_A, currentPosition);
                playerLastMatch.set(match.jugador_B, currentPosition);
                pending.splice(i, 1);
                placed = true;
                break;
            }
        }

        // Si no se pudo colocar ninguno, forzar el primero
        if (!placed && pending.length > 0) {
            const match = pending.shift();
            const currentPosition = intercalated.length;
            intercalated.push(match);
            playerLastMatch.set(match.jugador_A, currentPosition);
            playerLastMatch.set(match.jugador_B, currentPosition);
        }
    }

    return intercalated;
}

/**
 * Actualiza tabla de posiciones después de un partido
 * @param {Object} standings - Tabla de posiciones actual
 * @param {Object} match - Partido finalizado
 * @returns {Object} Tabla actualizada
 */
export function updateStandings(standings, match) {
    // Contar sets ganados correctamente comparando puntos
    let setsGanadosA = 0;
    let setsGanadosB = 0;

    for (let i = 0; i < match.sets_A.length; i++) {
        if (match.sets_A[i] > match.sets_B[i]) {
            setsGanadosA++;
        } else if (match.sets_B[i] > match.sets_A[i]) {
            setsGanadosB++;
        }
    }

    // Calcular puntos totales
    const puntosA = match.sets_A.reduce((sum, set) => sum + set, 0);
    const puntosB = match.sets_B.reduce((sum, set) => sum + set, 0);

    const playerA = standings.find(s => s.player_id === match.jugador_A);
    const playerB = standings.find(s => s.player_id === match.jugador_B);

    if (!playerA || !playerB) return standings;

    // Actualizar estadísticas
    playerA.partidos_jugados++;
    playerB.partidos_jugados++;

    playerA.sets_ganados += setsGanadosA;
    playerA.sets_perdidos += setsGanadosB;
    playerB.sets_ganados += setsGanadosB;
    playerB.sets_perdidos += setsGanadosA;

    playerA.puntos_ganados += puntosA;
    playerA.puntos_perdidos += puntosB;
    playerB.puntos_ganados += puntosB;
    playerB.puntos_perdidos += puntosA;

    // Determinar ganador y actualizar puntos de la tabla
    if (setsGanadosA > setsGanadosB) {
        playerA.partidos_ganados++;
        playerB.partidos_perdidos++;
        playerA.puntos += 2; // 2 puntos por victoria
    } else if (setsGanadosB > setsGanadosA) {
        playerB.partidos_ganados++;
        playerA.partidos_perdidos++;
        playerB.puntos += 2;
    }

    // Ordenar por puntos, diferencia de sets, diferencia de puntos
    return standings.sort((a, b) => {
        if (b.puntos !== a.puntos) return b.puntos - a.puntos;
        const diffSetsA = a.sets_ganados - a.sets_perdidos;
        const diffSetsB = b.sets_ganados - b.sets_perdidos;
        if (diffSetsB !== diffSetsA) return diffSetsB - diffSetsA;
        const diffPuntosA = a.puntos_ganados - a.puntos_perdidos;
        const diffPuntosB = b.puntos_ganados - b.puntos_perdidos;
        return diffPuntosB - diffPuntosA;
    });
}

/**
 * Genera un grupo único para torneo todos contra todos
 * @param {Array} players - Lista de jugadores
 * @returns {Array} Un único grupo conteniendo todos los jugadores y sus partidos
 */
export function generateSingleRoundRobinGroup(players) {
    if (players.length < 3) {
        throw new Error('Se necesitan al menos 3 jugadores para una liga todos contra todos');
    }

    const sortedPlayers = [...players].sort((a, b) => (b.ranking || 0) - (a.ranking || 0));

    return [{
        id: 1,
        nombre: 'Liga - Todos contra Todos',
        players: sortedPlayers,
        matches: generateGroupMatches(sortedPlayers, 1),
        standings: initializeStandings(sortedPlayers)
    }];
}

export default {
    generateGroupsWithClubProtection,
    generateSingleRoundRobinGroup,
    assignTablesWithRotation,
    intercalateMatches,
    updateStandings
};
