/**
 * Servicio de almacenamiento local con LocalStorage
 * Maneja la persistencia de datos con versionado y sincronización
 */

const STORAGE_VERSION = '2.0.0';
const STORAGE_PREFIX = 'sigot_';

/**
 * Guarda datos en LocalStorage
 * @param {string} key - Clave de almacenamiento
 * @param {any} data - Datos a guardar
 */
export function saveToStorage(key, data) {
    try {
        const storageKey = STORAGE_PREFIX + key;
        const storageData = {
            version: STORAGE_VERSION,
            timestamp: new Date().toISOString(),
            data: data,
        };
        localStorage.setItem(storageKey, JSON.stringify(storageData));
        return true;
    } catch (error) {
        console.error('Error saving to storage:', error);
        return false;
    }
}

/**
 * Obtiene datos de LocalStorage
 * @param {string} key - Clave de almacenamiento
 * @param {any} defaultValue - Valor por defecto si no existe
 * @returns {any} Datos almacenados o valor por defecto
 */
export function getFromStorage(key, defaultValue = null) {
    try {
        const storageKey = STORAGE_PREFIX + key;
        const item = localStorage.getItem(storageKey);

        if (!item) {
            return defaultValue;
        }

        const parsed = JSON.parse(item);

        // Verificar versión (migración futura)
        if (parsed.version !== STORAGE_VERSION) {
            console.warn('Storage version mismatch, using default value');
            return defaultValue;
        }

        return parsed.data;
    } catch (error) {
        console.error('Error reading from storage:', error);
        return defaultValue;
    }
}

/**
 * Elimina datos de LocalStorage
 * @param {string} key - Clave de almacenamiento
 */
export function removeFromStorage(key) {
    try {
        const storageKey = STORAGE_PREFIX + key;
        localStorage.removeItem(storageKey);
        return true;
    } catch (error) {
        console.error('Error removing from storage:', error);
        return false;
    }
}

/**
 * Limpia todo el almacenamiento de SIGOT
 */
export function clearAllStorage() {
    try {
        const keys = Object.keys(localStorage);
        keys.forEach(key => {
            if (key.startsWith(STORAGE_PREFIX)) {
                localStorage.removeItem(key);
            }
        });
        return true;
    } catch (error) {
        console.error('Error clearing storage:', error);
        return false;
    }
}

/**
 * Obtiene todas las claves de SIGOT
 * @returns {Array} Array de claves
 */
export function getAllKeys() {
    try {
        const keys = Object.keys(localStorage);
        return keys
            .filter(key => key.startsWith(STORAGE_PREFIX))
            .map(key => key.replace(STORAGE_PREFIX, ''));
    } catch (error) {
        console.error('Error getting keys:', error);
        return [];
    }
}

// Claves específicas para la aplicación
export const STORAGE_KEYS = {
    PLAYERS: 'players',
    TOURNAMENTS: 'tournaments',
    CURRENT_TOURNAMENT: 'current_tournament',
    MATCHES: 'matches',
    SETTINGS: 'settings',
    SYNC_STATUS: 'sync_status',
};

export default {
    saveToStorage,
    getFromStorage,
    removeFromStorage,
    clearAllStorage,
    getAllKeys,
    STORAGE_KEYS,
};
