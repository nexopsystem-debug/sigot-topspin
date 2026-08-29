/**
 * Servicio de cálculo de Ranking (anteriormente ELO)
 * Implementa el sistema de rating para jugadores
 */

const K_FACTOR = 30; // Factor K para el cálculo

/**
 * Calcula la probabilidad esperada de victoria
 * @param {number} ratingA - Rating del jugador A
 * @param {number} ratingB - Rating del jugador B
 * @returns {number} Probabilidad esperada (0-1)
 */
export function calculateExpectedScore(ratingA, ratingB) {
    return 1 / (1 + Math.pow(10, (ratingB - ratingA) / 400));
}

/**
 * Calcula el nuevo rating después de un partido
 * @param {number} currentRating - Rating actual del jugador
 * @param {number} opponentRating - Rating del oponente
 * @param {number} actualScore - Resultado real (1 = victoria, 0.5 = empate, 0 = derrota)
 * @param {number} kFactor - Factor K (por defecto 30)
 * @returns {number} Nuevo rating
 */
export function calculateNewRating(currentRating, opponentRating, actualScore, kFactor = K_FACTOR) {
    const expectedScore = calculateExpectedScore(currentRating, opponentRating);
    const newRating = currentRating + kFactor * (actualScore - expectedScore);
    return Math.round(newRating);
}

/**
 * Actualiza los ratings de ambos jugadores después de un partido
 * @param {Object} playerA - Jugador A con su rating
 * @param {Object} playerB - Jugador B con su rating
 * @param {number} scoreA - Sets ganados por jugador A
 * @param {number} scoreB - Sets ganados por jugador B
 * @returns {Object} Nuevos ratings para ambos jugadores
 */
export function updateRatingsAfterMatch(playerA, playerB, scoreA, scoreB) {
    // Determinar el resultado
    let actualScoreA, actualScoreB;

    if (scoreA > scoreB) {
        actualScoreA = 1;
        actualScoreB = 0;
    } else if (scoreB > scoreA) {
        actualScoreA = 0;
        actualScoreB = 1;
    } else {
        actualScoreA = 0.5;
        actualScoreB = 0.5;
    }

    // Calcular nuevos ratings
    const newRatingA = calculateNewRating(playerA.ranking, playerB.ranking, actualScoreA);
    const newRatingB = calculateNewRating(playerB.ranking, playerA.ranking, actualScoreB);

    return {
        playerA: {
            ...playerA,
            ranking: newRatingA,
            rankingChange: newRatingA - playerA.ranking
        },
        playerB: {
            ...playerB,
            ranking: newRatingB,
            rankingChange: newRatingB - playerB.ranking
        }
    };
}

/**
 * Previsualiza el cambio de ranking sin aplicarlo
 * @param {number} playerRating - Rating del jugador
 * @param {number} opponentRating - Rating del oponente
 * @param {number} actualScore - Resultado (1, 0.5, 0)
 * @returns {Object} Preview del cambio
 */
export function previewRankingChange(playerRating, opponentRating, actualScore) {
    const newRating = calculateNewRating(playerRating, opponentRating, actualScore);
    const change = newRating - playerRating;

    return {
        currentRating: playerRating,
        newRating: newRating,
        change: change,
        changeFormatted: change > 0 ? `+${change}` : `${change}`
    };
}

export default {
    calculateExpectedScore,
    calculateNewRating,
    updateRatingsAfterMatch,
    previewRankingChange,
    K_FACTOR
};
