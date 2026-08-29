/**
 * Servicio para generar datos de prueba en torneos
 */

/**
 * Genera un resultado aleatorio para un partido siguiendo reglas ITTF
 * @param {Object} config - Configuración del torneo
 * @returns {Object} Resultado del partido con sets_A, sets_B y ganador
 */
export function generateRandomMatchResult(config) {
    const setsParaGanar = config.sets_para_ganar || 2;
    const totalSets = config.total_sets || 3;

    const sets_A = [];
    const sets_B = [];
    let setsGanadosA = 0;
    let setsGanadosB = 0;

    // Generar sets hasta que alguien gane
    while (setsGanadosA < setsParaGanar && setsGanadosB < setsParaGanar) {
        const setResult = generateRandomSet();
        sets_A.push(setResult.puntosA);
        sets_B.push(setResult.puntosB);

        if (setResult.puntosA > setResult.puntosB) {
            setsGanadosA++;
        } else {
            setsGanadosB++;
        }
    }

    return {
        sets_A,
        sets_B,
        ganador: setsGanadosA > setsGanadosB ? 'A' : 'B'
    };
}

/**
 * Genera puntos aleatorios para un set siguiendo reglas ITTF
 * - Mínimo 11 puntos para ganar
 * - Si llega a 10-10, se define por diferencia de 2
 * @returns {Object} Puntos del set {puntosA, puntosB}
 */
function generateRandomSet() {
    // Decidir quién gana el set (50/50)
    const ganadorA = Math.random() < 0.5;

    // Generar puntos base (0-10 para el perdedor)
    const puntosPerdedor = Math.floor(Math.random() * 11);

    let puntosGanador, puntosFinal;

    if (puntosPerdedor < 10) {
        // Set normal: ganador tiene 11
        puntosGanador = 11;
        puntosFinal = puntosPerdedor;
    } else {
        // Set 10-10: ganador gana por diferencia de 2
        // Posibles resultados: 12-10, 13-11, 14-12, 15-13, etc.
        const diferencia = Math.floor(Math.random() * 4) + 1; // 1-4 puntos extra
        puntosGanador = 10 + diferencia + 2; // +2 para la diferencia mínima
        puntosFinal = 10 + diferencia;
    }

    return ganadorA
        ? { puntosA: puntosGanador, puntosB: puntosFinal }
        : { puntosA: puntosFinal, puntosB: puntosGanador };
}

/**
 * Llena todos los partidos de grupos con resultados aleatorios
 * @param {Array} groups - Grupos del torneo
 * @param {Object} config - Configuración del torneo
 * @returns {Array} Grupos con partidos actualizados
 */
export function fillAllGroupMatches(groups, config) {
    return groups.map(group => {
        const updatedMatches = group.matches.map(match => {
            // Solo llenar partidos pendientes
            if (match.estado === 'pendiente') {
                const result = generateRandomMatchResult(config);

                return {
                    ...match,
                    sets_A: result.sets_A,
                    sets_B: result.sets_B,
                    ganador: result.ganador === 'A' ? match.jugador_A : match.jugador_B,
                    estado: 'finalizado'
                };
            }
            return match;
        });

        return {
            ...group,
            matches: updatedMatches
        };
    });
}

/**
 * Genera un resultado aleatorio específico para un partido
 * @param {Object} match - Partido a llenar
 * @param {Object} config - Configuración del torneo
 * @returns {Object} Partido actualizado con resultado
 */
export function fillSingleMatch(match, config) {
    const result = generateRandomMatchResult(config);

    return {
        ...match,
        sets_A: result.sets_A,
        sets_B: result.sets_B,
        ganador: result.ganador === 'A' ? match.jugador_A : match.jugador_B,
        estado: 'finalizado'
    };
}

export default {
    generateRandomMatchResult,
    fillAllGroupMatches,
    fillSingleMatch
};
