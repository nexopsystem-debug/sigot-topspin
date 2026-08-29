/**
 * Utilidades de validación
 * Validadores para formularios y datos de entrada
 */

/**
 * Valida formato de cédula venezolana (V-XXXXXXXX o E-XXXXXXXX)
 * @param {string} idType - Tipo de documento (V o E)
 * @param {string} idNumber - Número de documento
 * @returns {Object} {valid: boolean, error: string}
 */
export function validateVenezuelanId(idType, idNumber) {
    if (!idType || !['V', 'E'].includes(idType.toUpperCase())) {
        return {
            valid: false,
            error: 'Tipo de documento debe ser V (Venezolano) o E (Extranjero)',
        };
    }

    if (!idNumber || idNumber.trim() === '') {
        return {
            valid: false,
            error: 'Número de documento es requerido',
        };
    }

    // Remover espacios y guiones
    const cleanNumber = idNumber.replace(/[\s-]/g, '');

    // Validar que solo contenga números
    if (!/^\d+$/.test(cleanNumber)) {
        return {
            valid: false,
            error: 'El número de documento solo debe contener dígitos',
        };
    }

    // Validar longitud (entre 6 y 9 dígitos)
    if (cleanNumber.length < 6 || cleanNumber.length > 9) {
        return {
            valid: false,
            error: 'El número de documento debe tener entre 6 y 9 dígitos',
        };
    }

    return {
        valid: true,
        formatted: `${idType.toUpperCase()}-${cleanNumber}`,
    };
}

/**
 * Verifica si un jugador ya está registrado
 * @param {string} idNacional - ID nacional del jugador
 * @param {Array} players - Lista de jugadores existentes
 * @returns {boolean} true si existe duplicado
 */
export function checkDuplicatePlayer(idNacional, players) {
    return players.some(player => player.id_nacional === idNacional);
}

/**
 * Verifica si un jugador ya está inscrito en un torneo
 * @param {string} playerId - ID del jugador
 * @param {Array} inscriptions - Lista de inscritos
 * @returns {boolean} true si ya está inscrito
 */
export function checkDuplicateInscription(playerId, inscriptions) {
    return inscriptions.some(insc => insc.player_id === playerId);
}

/**
 * Valida que todos los jugadores tengan pago confirmado
 * @param {Array} inscriptions - Lista de inscritos
 * @returns {Object} {valid: boolean, pending: Array}
 */
export function validatePaymentStatus(inscriptions) {
    const pending = inscriptions.filter(insc => !insc.payment_status);

    return {
        valid: pending.length === 0,
        pending: pending,
        message: pending.length > 0
            ? `Hay ${pending.length} jugador(es) con pago pendiente`
            : 'Todos los pagos están confirmados',
    };
}

/**
 * Valida nombre (solo letras y espacios)
 * @param {string} name - Nombre a validar
 * @returns {Object} {valid: boolean, error: string}
 */
export function validateName(name) {
    if (!name || name.trim() === '') {
        return {
            valid: false,
            error: 'El nombre es requerido',
        };
    }

    if (name.trim().length < 2) {
        return {
            valid: false,
            error: 'El nombre debe tener al menos 2 caracteres',
        };
    }

    // Permitir letras, espacios, acentos y ñ
    if (!/^[a-záéíóúñüA-ZÁÉÍÓÚÑÜ\s]+$/.test(name)) {
        return {
            valid: false,
            error: 'El nombre solo debe contener letras',
        };
    }

    return {
        valid: true,
        cleaned: name.trim(),
    };
}

/**
 * Valida datos de un jugador
 */
export function validatePlayer(player) {
    const errors = {};

    if (!player.id_nacional || player.id_nacional.trim() === '') {
        errors.id_nacional = 'La cédula es requerida';
    }

    if (!player.nombre || player.nombre.trim() === '') {
        errors.nombre = 'El nombre es requerido';
    }

    if (!player.apellido || player.apellido.trim() === '') {
        errors.apellido = 'El apellido es requerido';
    }

    if (!player.club || player.club.trim() === '') {
        errors.club = 'El club es requerido';
    }

    return errors;
}

/**
 * Valida email
 * @param {string} email - Email a validar
 * @returns {Object} {valid: boolean, error: string}
 */
export function validateEmail(email) {
    if (!email || email.trim() === '') {
        return {
            valid: false,
            error: 'El email es requerido',
        };
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
        return {
            valid: false,
            error: 'Formato de email inválido',
        };
    }

    return {
        valid: true,
        cleaned: email.trim().toLowerCase(),
    };
}

/**
 * Valida URL de imagen
 * @param {string} url - URL a validar
 * @returns {Object} {valid: boolean, error: string}
 */
export function validateImageUrl(url) {
    if (!url || url.trim() === '') {
        return {
            valid: true, // URL de imagen es opcional
            cleaned: '',
        };
    }

    try {
        new URL(url);
        return {
            valid: true,
            cleaned: url.trim(),
        };
    } catch {
        return {
            valid: false,
            error: 'URL de imagen inválida',
        };
    }
}

/**
 * Valida fecha
 * @param {string} date - Fecha en formato YYYY-MM-DD
 * @returns {Object} {valid: boolean, error: string}
 */
export function validateDate(date) {
    if (!date) {
        return {
            valid: false,
            error: 'La fecha es requerida',
        };
    }

    const dateObj = new Date(date);

    if (isNaN(dateObj.getTime())) {
        return {
            valid: false,
            error: 'Formato de fecha inválido',
        };
    }

    return {
        valid: true,
        date: dateObj,
    };
}

export default {
    validateVenezuelanId,
    checkDuplicatePlayer,
    checkDuplicateInscription,
    validatePaymentStatus,
    validateName,
    validateEmail,
    validateImageUrl,
    validateDate,
};
