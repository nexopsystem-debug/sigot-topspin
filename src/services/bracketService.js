/**
 * Servicio para generación de llaves eliminatorias con seeding
 */

/**
 * Genera seeding basado en posiciones de grupos
 * @param {Array} groups - Grupos con standings
 * @param {number} qualifiedPerGroup - Clasificados por grupo (default: 2)
 * @returns {Array} Jugadores clasificados con seeds
 */
export function generateSeeding(groups, qualifiedPerGroup = 2) {
    const qualified = [];

    // Extraer clasificados de cada grupo
    groups.forEach(group => {
        const sorted = [...group.standings].sort((a, b) => {
            if (b.puntos !== a.puntos) return b.puntos - a.puntos;
            const diffSetsA = a.sets_ganados - a.sets_perdidos;
            const diffSetsB = b.sets_ganados - b.sets_perdidos;
            if (diffSetsB !== diffSetsA) return diffSetsB - diffSetsA;
            return (b.puntos_ganados - b.puntos_perdidos) - (a.puntos_ganados - a.puntos_perdidos);
        });

        for (let i = 0; i < qualifiedPerGroup && i < sorted.length; i++) {
            qualified.push({
                ...sorted[i],
                group_id: group.id,
                position: i + 1, // 1 = primero, 2 = segundo
                group_points: sorted[i].puntos
            });
        }
    });

    // Rankear clasificados
    // Primeros lugares primero, luego segundos
    const firstPlaces = qualified.filter(q => q.position === 1)
        .sort((a, b) => {
            if (b.group_points !== a.group_points) return b.group_points - a.group_points;
            return (b.sets_ganados - b.sets_perdidos) - (a.sets_ganados - a.sets_perdidos);
        });

    const secondPlaces = qualified.filter(q => q.position === 2)
        .sort((a, b) => {
            if (b.group_points !== a.group_points) return b.group_points - a.group_points;
            return (b.sets_ganados - b.sets_perdidos) - (a.sets_ganados - a.sets_perdidos);
        });

    // Asignar seeds
    const seeded = [];
    firstPlaces.forEach((player, index) => {
        seeded.push({ ...player, seed: index + 1 });
    });
    secondPlaces.forEach((player, index) => {
        seeded.push({ ...player, seed: firstPlaces.length + index + 1 });
    });

    return seeded;
}

/**
 * Genera bracket de eliminación simple de forma dinámica basado en el número de clasificados
 * @param {Array} seededPlayers - Jugadores con seeds
 * @returns {Object} Bracket completo con rondas dinámicas
 */
export function generateBracket(seededPlayers) {
    const numPlayers = seededPlayers.length;
    if (![4, 8, 16, 32].includes(numPlayers)) {
        throw new Error('El número de clasificados debe ser 4, 8, 16 o 32');
    }

    const rondas = [];
    let currentPlayers = numPlayers;
    
    while (currentPlayers >= 2) {
        const numMatches = currentPlayers / 2;
        let roundName = "";
        let roundKey = "";
        let prefix = "";

        if (numMatches === 1) {
            roundName = "Final";
            roundKey = "final";
            prefix = "FINAL";
        } else if (numMatches === 2) {
            roundName = "Semifinales";
            roundKey = "semifinales";
            prefix = "SF";
        } else if (numMatches === 4) {
            roundName = "Cuartos de Final";
            roundKey = "cuartos";
            prefix = "QF";
        } else if (numMatches === 8) {
            roundName = "Octavos de Final";
            roundKey = "octavos";
            prefix = "OCT";
        } else {
            roundName = `Ronda de ${currentPlayers}`;
            roundKey = `ronda_${currentPlayers}`;
            prefix = `R${currentPlayers}`;
        }

        const matches = [];
        for (let i = 0; i < numMatches; i++) {
            matches.push({
                match_id: numMatches === 1 ? 'FINAL' : `${prefix}${i + 1}`,
                round: roundKey,
                position: i + 1,
                jugador_A: null,
                jugador_B: null,
                seed_A: null,
                seed_B: null,
                estado: 'pendiente',
                sets_A: [],
                sets_B: [],
                ganador: null
            });
        }

        rondas.push({
            name: roundName,
            round_key: roundKey,
            matches: matches
        });

        currentPlayers = numMatches;
    }

    // Mapear los emparejamientos oficiales estáticos para asegurar que Seed 1 y Seed 2 estén en los extremos exactos (punta a punta)
    let pairings = [];
    if (numPlayers === 4) {
        pairings = [
            [1, 4],
            [2, 3]
        ];
    } else if (numPlayers === 8) {
        pairings = [
            [1, 8],
            [4, 5],
            [3, 6],
            [2, 7]
        ];
    } else if (numPlayers === 16) {
        pairings = [
            [1, 16],
            [8, 9],
            [5, 12],
            [4, 13],
            [3, 14],
            [6, 11],
            [7, 10],
            [2, 15]
        ];
    } else {
        // Fallback recursivo general de potencia de 2
        let order = [1];
        while (order.length < numPlayers) {
            const nextOrder = [];
            const target = order.length * 2 + 1;
            for (let i = 0; i < order.length; i++) {
                nextOrder.push(order[i]);
                nextOrder.push(target - order[i]);
            }
            order = nextOrder;
        }
        for (let i = 0; i < numMatchesFirstRound; i++) {
            pairings.push([order[i * 2], order[i * 2 + 1]]);
        }
    }

    // Llenar primera ronda con emparejamientos de semillas ordenadas y asignar mesas con lógica rotativa de favoritos
    const firstRound = rondas[0];
    const numMatchesFirstRound = firstRound.matches.length;
    
    let tableAssignments = [];
    if (numPlayers === 16) {
        tableAssignments = [1, 4, 1, 4, 3, 2, 3, 2];
    } else if (numPlayers === 8) {
        tableAssignments = [1, 4, 3, 2];
    } else if (numPlayers === 4) {
        tableAssignments = [1, 2];
    }

    for (let i = 0; i < numMatchesFirstRound; i++) {
        const seed1 = pairings[i][0];
        const seed2 = pairings[i][1];
        const player1 = seededPlayers.find(p => p.seed === seed1);
        const player2 = seededPlayers.find(p => p.seed === seed2);

        // Evitar mismo grupo en primera ronda si es posible (solo si hay más de 4 jugadores)
        let finalPlayer2 = player2;
        if (player1 && player2 && player1.group_id === player2.group_id && numMatchesFirstRound > 2) {
            // Intentar buscar otra semilla hermana
            const alternativePlayer = seededPlayers.find(p => p.seed === seed2 - 1);
            if (alternativePlayer && alternativePlayer.group_id !== player1.group_id) {
                finalPlayer2 = alternativePlayer;
            }
        }

        firstRound.matches[i].jugador_A = player1?.player_id || null;
        firstRound.matches[i].jugador_B = finalPlayer2?.player_id || null;
        firstRound.matches[i].seed_A = player1?.seed || null;
        firstRound.matches[i].seed_B = finalPlayer2?.seed || null;
        firstRound.matches[i].mesa = tableAssignments[i] || (i + 1);
    }

    return {
        rondas: rondas,
        tercerPuesto: {
            match_id: '3RD',
            round: 'tercerPuesto',
            jugador_A: null,
            jugador_B: null,
            estado: 'pendiente',
            sets_A: [],
            sets_B: [],
            ganador: null
        },
        campeon: null,
        subcampeon: null,
        tercero: null
    };
}

/**
 * Actualiza bracket después de un partido
 * @param {Object} bracket - Bracket actual
 * @param {Object} match - Partido finalizado
 * @returns {Object} Bracket actualizado
 */
export function updateBracket(bracket, match) {
    const ganador = match.ganador;
    const perdedor = ganador === match.jugador_A ? match.jugador_B : match.jugador_A;

    if (match.round === 'final') {
        bracket.campeon = ganador;
        bracket.subcampeon = perdedor;
        return bracket;
    }

    if (match.round === 'tercerPuesto') {
        bracket.tercero = ganador;
        return bracket;
    }

    // Si el bracket tiene la estructura dinámica de rondas
    if (bracket.rondas) {
        const currentRoundIdx = bracket.rondas.findIndex(r => r.round_key === match.round);
        if (currentRoundIdx !== -1 && currentRoundIdx < bracket.rondas.length - 1) {
            const nextRound = bracket.rondas[currentRoundIdx + 1];
            const destPosition = Math.floor((match.position - 1) / 2);
            const isPlayerA = (match.position % 2 === 1);
            
            const destMatch = nextRound.matches[destPosition];
            if (destMatch) {
                if (isPlayerA) {
                    destMatch.jugador_A = ganador;
                } else {
                    destMatch.jugador_B = ganador;
                }
            }

            // Si la siguiente ronda es la final (es decir, el final del array)
            // Llenar también el partido por el tercer puesto con los perdedores de las semifinales
            if (nextRound.round_key === 'final') {
                if (match.position === 1) {
                    bracket.tercerPuesto.jugador_A = perdedor;
                } else {
                    bracket.tercerPuesto.jugador_B = perdedor;
                }
            }
        }
    } else {
        // Fallback para brackets de estructura antigua
        if (match.round === 'cuartos') {
            const semiIndex = Math.floor((match.position - 1) / 2);
            const semi = bracket.semifinales[semiIndex];
            if (match.position % 2 === 1) {
                semi.jugador_A = ganador;
            } else {
                semi.jugador_B = ganador;
            }
        } else if (match.round === 'semifinales') {
            if (match.position === 1) {
                bracket.final[0].jugador_A = ganador;
                bracket.tercerPuesto.jugador_A = perdedor;
            } else {
                bracket.final[0].jugador_B = ganador;
                bracket.tercerPuesto.jugador_B = perdedor;
            }
        }
    }

    return bracket;
}

export default {
    generateSeeding,
    generateBracket,
    updateBracket
};
