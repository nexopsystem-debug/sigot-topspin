import { saveToStorage, getFromStorage, STORAGE_KEYS } from './storageService';
import { Player } from '../models/Player';

const API_TOPSPIN_URL = 'https://nexop-n8n.nexopsystem.com/webhook/topspin-atletas';
const LAST_SYNC_KEY = 'topspin_last_sync_timestamp';

/**
 * Normaliza y mapea un atleta de TOPSPIN a un objeto compatible con SIGOT Player
 */
export function mapTopspinAthleteToSigot(athlete) {
    const cedula = String(athlete.cedula || athlete.numeroDocumento || athlete.id || '').replace(/[^a-zA-Z0-9]/g, '');
    const tipoDoc = athlete.tipoDocumento || 'V';
    const idNacional = `${tipoDoc}-${cedula}`;

    const isTopspinClub = (athlete.club || '').toLowerCase().includes('topspin');
    const clubColors = isTopspinClub ? ['#E52435', '#08090B'] : ['#2563EB', '#0F172A'];

    const pts = athlete.ranking?.puntos || 1200;
    const wins = athlete.stats?.victorias || 0;
    const losses = athlete.stats?.derrotas || 0;

    return {
        id_nacional: idNacional,
        cedula: cedula,
        nombre: athlete.nombre || '',
        apellido: athlete.apellido || '',
        nombreCompleto: athlete.nombreCompleto || `${athlete.nombre || ''} ${athlete.apellido || ''}`.trim(),
        club: athlete.club || 'TOPSPIN Academy & Club',
        club_colors: clubColors,
        ranking: pts,
        elo: pts,
        foto_url: athlete.fotoUrl || athlete.foto_url || '',
        telefono: athlete.telefono || '',
        email: athlete.email || '',
        instagram: athlete.instagram || '',
        categoria: athlete.categoria || 'Primera Categoría',
        genero: athlete.genero || 'Masculino',
        fecha_nacimiento: athlete.fechaNacimiento || '',
        edad: athlete.edad || '',
        pais: athlete.pais || 'Venezuela',
        estado: athlete.estado || 'Miranda',
        ciudad: athlete.ciudad || 'Caracas',
        victorias: wins,
        derrotas: losses,
        historial_torneos: athlete.historial_torneos || [],
        specs: athlete.specs || {
            hand: athlete.mano_habil || 'Diestro',
            handDetail: athlete.mano_habil_detalle || 'Derecha dominante',
            style: athlete.estilo_juego || 'Ofensivo con Control (OFF-)',
            styleDetail: athlete.estilo_juego_detalle || 'Topspin y media distancia',
            grip: athlete.empunadura || 'Clásica Europea (Shakehand)',
            gripDetail: athlete.empunadura_detalle || 'Mango Cóncavo (FL)',
            blade: athlete.madero || 'Stiga Allround Classic Carbon',
            bladeDetail: athlete.madero_detalle || '5 capas madera + 2 ALC',
            forehand: athlete.goma_derecha || 'DHS Hurricane 3 Neo (2.15mm)',
            forehandDetail: athlete.goma_derecha_detalle || 'Superficie adherente alta tensión',
            backhand: athlete.goma_reves || 'Tibhar Evolution EL-P (1.9mm)',
            backhandDetail: athlete.goma_reves_detalle || 'Control y bloqueo elástico'
        },
        topspin_synced: true,
        topspin_profile_url: `https://topspinacademyclub.nexopsystem.com/jugador?id=${cedula}`,
        updated_at: new Date().toISOString()
    };
}

/**
 * Consulta la base de datos de atletas registrados en TOPSPIN
 */
export async function fetchTopspinAthletes() {
    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 6000);

        const response = await fetch(API_TOPSPIN_URL, {
            signal: controller.signal
        });
        clearTimeout(timeoutId);

        if (!response.ok) {
            throw new Error(`HTTP Error ${response.status}`);
        }

        const data = await response.json();
        if (data && data.success && Array.isArray(data.atletas)) {
            return data.atletas.map(mapTopspinAthleteToSigot);
        }
        return [];
    } catch (error) {
        console.warn('Error al conectar con la API de TOPSPIN, usando atletas locales:', error);
        return [];
    }
}

/**
 * Sincroniza los atletas de TOPSPIN con el almacenamiento de SIGOT
 */
export async function syncTopspinPlayers() {
    try {
        const topspinPlayers = await fetchTopspinAthletes();
        const currentSigotPlayers = getFromStorage(STORAGE_KEYS.PLAYERS, []) || [];

        // Mapa de jugadores actuales por ID y Cédula
        const playersMap = new Map();

        // 1. Cargar jugadores locales de SIGOT
        currentSigotPlayers.forEach(p => {
            const cleanId = String(p.id_nacional || p.cedula || '').toLowerCase().replace(/[^a-z0-9]/g, '');
            if (cleanId) {
                playersMap.set(cleanId, p);
            }
        });

        let newAdded = 0;
        let updated = 0;

        // 2. Fusionar atletas de TOPSPIN
        topspinPlayers.forEach(tp => {
            const cleanId = String(tp.id_nacional || tp.cedula || '').toLowerCase().replace(/[^a-z0-9]/g, '');
            if (cleanId) {
                if (playersMap.has(cleanId)) {
                    const existing = playersMap.get(cleanId);
                    // Actualizar datos de perfil respetando historial de partidos si ya existían
                    playersMap.set(cleanId, {
                        ...existing,
                        ...tp,
                        victorias: Math.max(existing.victorias || 0, tp.victorias || 0),
                        derrotas: Math.max(existing.derrotas || 0, tp.derrotas || 0),
                        historial_torneos: existing.historial_torneos?.length ? existing.historial_torneos : tp.historial_torneos,
                        specs: tp.specs || existing.specs
                    });
                    updated++;
                } else {
                    playersMap.set(cleanId, tp);
                    newAdded++;
                }
            }
        });

        const mergedPlayers = Array.from(playersMap.values());
        saveToStorage(STORAGE_KEYS.PLAYERS, mergedPlayers);
        
        const timestamp = new Date().toISOString();
        localStorage.setItem(LAST_SYNC_KEY, timestamp);

        return {
            success: true,
            total: mergedPlayers.length,
            topspinCount: topspinPlayers.length,
            newAdded,
            updated,
            timestamp
        };
    } catch (error) {
        console.error('Error durante la sincronización de TOPSPIN con SIGOT:', error);
        return {
            success: false,
            error: error.message
        };
    }
}

/**
 * Obtiene la última fecha y hora de sincronización
 */
export function getLastSyncTime() {
    const ts = localStorage.getItem(LAST_SYNC_KEY);
    if (!ts) return null;
    try {
        const date = new Date(ts);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' ' + date.toLocaleDateString();
    } catch (e) {
        return null;
    }
}

export default {
    fetchTopspinAthletes,
    syncTopspinPlayers,
    mapTopspinAthleteToSigot,
    getLastSyncTime
};
