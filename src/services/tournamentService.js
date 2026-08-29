import { Match } from '../models/Match';

/**
 * Servicio de gestión de torneos
 * Maneja generación de grupos, brackets y lógica de partidos
 */

/**
 * Genera grupos con protección de clubes
 * Evita que jugadores del mismo club queden en el mismo grupo
 * @param {Array} players - Array de jugadores inscritos
 * @param {number} groupSize - Tamaño de cada grupo (4-6 jugadores)
 * @returns {Array} Array de grupos
 */
export function generateGroups(players, groupSize = 4) {
    if (players.length < 4) {
        throw new Error('Se necesitan al menos 4 jugadores para generar grupos');
    }

    // Agrupar jugadores por club
    const playersByClub = {};
    players.forEach(player => {
        if (!playersByClub[player.club]) {
            playersByClub[player.club] = [];
        }
        playersByClub[player.club].push(player);
    });

    // Calcular número de grupos
    const numGroups = Math.ceil(players.length / groupSize);
    const groups = Array.from({ length: numGroups }, () => []);

    // Ordenar jugadores por ELO (serpenteo para balancear)
    const sortedPlayers = [...players].sort((a, b) => b.elo - a.elo);

    // Distribuir jugadores usando algoritmo de serpenteo con protección de clubes
    let currentGroup = 0;
    let direction = 1; // 1 = adelante, -1 = atrás

    sortedPlayers.forEach(player => {
        // Intentar colocar en el grupo actual
        let placed = false;
        let attempts = 0;

        while (!placed && attempts < numGroups) {
            const group = groups[currentGroup];

            // Verificar si ya hay alguien del mismo club en este grupo
            const hasClubMate = group.some(p => p.club === player.club);

            if (!hasClubMate || group.length === 0) {
                group.push(player);
                placed = true;
            } else {
                // Intentar siguiente grupo
                currentGroup = (currentGroup + 1) % numGroups;
                attempts++;
            }
        }

        // Si no se pudo colocar respetando clubes, colocar en el grupo más pequeño
        if (!placed) {
            const smallestGroup = groups.reduce((min, group, idx) =>
                group.length < groups[min].length ? idx : min, 0
            );
            groups[smallestGroup].push(player);
        }

        // Serpenteo
        currentGroup += direction;
        if (currentGroup >= numGroups) {
            currentGroup = numGroups - 1;
            direction = -1;
        } else if (currentGroup < 0) {
            currentGroup = 0;
            direction = 1;
        }
    });

    // Asignar nombres a los grupos
    return groups.map((group, idx) => ({
        id: String.fromCharCode(65 + idx), // A, B, C, ...
        players: group,
        matches: generateRoundRobin(group, String.fromCharCode(65 + idx)),
    }));
}

/**
 * Genera partidos round-robin para un grupo
 * @param {Array} players - Jugadores del grupo
 * @param {string} groupId - ID del grupo
 * @returns {Array} Array de partidos
 */
export function generateRoundRobin(players, groupId) {
    const matches = [];
    let matchCounter = 1;

    for (let i = 0; i < players.length; i++) {
        for (let j = i + 1; j < players.length; j++) {
            const match = new Match({
                match_id: `G${groupId}-M${matchCounter}`,
                jugador_A: players[i].id_nacional,
                jugador_B: players[j].id_nacional,
                fase: 'grupos',
                grupo: groupId,
            });
            matches.push(match);
            matchCounter++;
        }
    }

    return matches;
}

/**
 * Genera bracket de eliminación simple
 * @param {Array} players - Jugadores clasificados
 * @returns {Object} Estructura del bracket
 */
export function generateSingleEliminationBracket(players) {
    const numPlayers = players.length;

    // Calcular rondas necesarias
    const rounds = Math.ceil(Math.log2(numPlayers));
    const totalSlots = Math.pow(2, rounds);

    // Crear estructura del bracket
    const bracket = {
        rounds: [],
        totalRounds: rounds,
    };

    // Primera ronda
    const firstRound = [];
    for (let i = 0; i < totalSlots / 2; i++) {
        const playerA = players[i * 2] || null;
        const playerB = players[i * 2 + 1] || null;

        if (playerA && playerB) {
            firstRound.push(new Match({
                match_id: `R1-M${i + 1}`,
                jugador_A: playerA.id_nacional,
                jugador_B: playerB.id_nacional,
                fase: 'bracket',
                ronda: 'R1',
            }));
        } else if (playerA) {
            // Bye automático
            firstRound.push({
                match_id: `R1-M${i + 1}`,
                jugador_A: playerA.id_nacional,
                jugador_B: null,
                estado: 'bye',
                ganador: playerA.id_nacional,
            });
        }
    }

    bracket.rounds.push(firstRound);

    // Generar rondas subsecuentes (vacías inicialmente)
    for (let r = 2; r <= rounds; r++) {
        const roundMatches = [];
        const numMatches = Math.pow(2, rounds - r);

        for (let m = 0; m < numMatches; m++) {
            roundMatches.push(new Match({
                match_id: `R${r}-M${m + 1}`,
                jugador_A: null,
                jugador_B: null,
                fase: 'bracket',
                ronda: `R${r}`,
            }));
        }

        bracket.rounds.push(roundMatches);
    }

    return bracket;
}

/**
 * Procesa un walkover (W.O.)
 * @param {Match} match - Partido a procesar
 * @param {string} winnerId - ID del ganador
 * @returns {Match} Partido actualizado
 */
export function processWalkover(match, winnerId) {
    const updatedMatch = { ...match };

    if (winnerId === match.jugador_A) {
        updatedMatch.estado = 'wo_local';
        updatedMatch.sets_A = 3;
        updatedMatch.sets_B = 0;
        updatedMatch.puntos_set = [[11, 0], [11, 0], [11, 0]];
    } else if (winnerId === match.jugador_B) {
        updatedMatch.estado = 'wo_visitante';
        updatedMatch.sets_A = 0;
        updatedMatch.sets_B = 3;
        updatedMatch.puntos_set = [[0, 11], [0, 11], [0, 11]];
    }

    updatedMatch.finished_at = new Date().toISOString();

    return updatedMatch;
}

/**
 * Calcula la tabla de posiciones de un grupo
 * @param {Array} players - Jugadores del grupo
 * @param {Array} matches - Partidos del grupo
 * @returns {Array} Tabla ordenada por puntos
 */
export function calculateGroupStandings(players, matches) {
    const standings = players.map(player => ({
        player,
        played: 0,
        won: 0,
        lost: 0,
        setsWon: 0,
        setsLost: 0,
        pointsWon: 0,
        pointsLost: 0,
        points: 0, // 2 puntos por victoria, 1 por derrota
    }));

    matches.forEach(match => {
        if (!match.isFinished) return;

        const playerAStats = standings.find(s => s.player.id_nacional === match.jugador_A);
        const playerBStats = standings.find(s => s.player.id_nacional === match.jugador_B);

        if (playerAStats) {
            playerAStats.played++;
            playerAStats.setsWon += match.sets_A;
            playerAStats.setsLost += match.sets_B;

            match.puntos_set.forEach(set => {
                playerAStats.pointsWon += set[0];
                playerAStats.pointsLost += set[1];
            });

            if (match.ganador === match.jugador_A) {
                playerAStats.won++;
                playerAStats.points += 2;
            } else {
                playerAStats.lost++;
                playerAStats.points += 1;
            }
        }

        if (playerBStats) {
            playerBStats.played++;
            playerBStats.setsWon += match.sets_B;
            playerBStats.setsLost += match.sets_A;

            match.puntos_set.forEach(set => {
                playerBStats.pointsWon += set[1];
                playerBStats.pointsLost += set[0];
            });

            if (match.ganador === match.jugador_B) {
                playerBStats.won++;
                playerBStats.points += 2;
            } else {
                playerBStats.lost++;
                playerBStats.points += 1;
            }
        }
    });

    // Ordenar por puntos, luego por diferencia de sets
    return standings.sort((a, b) => {
        if (b.points !== a.points) return b.points - a.points;
        const diffA = a.setsWon - a.setsLost;
        const diffB = b.setsWon - b.setsLost;
        if (diffB !== diffA) return diffB - diffA;
        return b.setsWon - a.setsWon;
    });
}

export default {
    generateGroups,
    generateRoundRobin,
    generateSingleEliminationBracket,
    processWalkover,
    calculateGroupStandings,
};
