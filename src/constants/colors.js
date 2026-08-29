/**
 * Constantes de colores y configuraciones para la aplicación
 */

// Colores principales de SIGOT (Azul Cobalto y Cian Acuarela)
export const SIGOT_COLORS = {
    red: '#2563EB', // Mapeado temporal para compatibilidad de variables
    redLight: '#60A5FA',
    turquoise: '#06B6D4',
    blue: '#2563EB',
};

// Colores de estado
export const STATUS_COLORS = {
    paid: '#10B981',
    pending: '#EF4444',
    active: '#3B82F6',
    completed: '#6B7280',
    warning: '#F59E0B',
    success: '#10B981',
    error: '#EF4444',
};

// Colores de fondo minimalistas claros por defecto
export const DARK_COLORS = {
    bg: '#F8FAFC',
    card: '#FFFFFF',
    border: '#E2E8F0',
    hover: '#F1F5F9',
};

// Presets de colores para clubes (eliminando rojos planos, favoreciendo gamas tecnológicas)
export const CLUB_COLOR_PRESETS = [
    ['#2563EB', '#06B6D4'], // Azul Cobalto a Cian Acuarela
    ['#00A99D', '#3B82F6'], // Turquesa/Azul Eléctrico
    ['#10B981', '#0D9488'], // Esmeralda a Teal
    ['#F59E0B', '#D97706'], // Naranja/Ámbar
    ['#8B5CF6', '#3B82F6'], // Púrpura a Azul
    ['#EC4899', '#8B5CF6'], // Rosa a Púrpura
    ['#06B6D4', '#0891B2'], // Cian
    ['#3B82F6', '#1D4ED8'], // Azul
    ['#6366F1', '#4F46E5'], // Índigo
    ['#14B8A6', '#0D9488'], // Teal
];

// Lista oficial de clubes
export const OFFICIAL_CLUBS = [
    'Academia Francisco Lopez',
    'Academia Navas TT',
    'Armenio',
    'Club Tachira',
    'Fasanaro Sport',
    'Hermandad Gallega',
    'Hogar Canario',
    'La Candelaria',
    'Paracotos',
    'Parque Miranda',
    'San Jose',
    'Tablet Pong',
    'The Best',
    'Los Proceres',
    'UCV',
    'VAAC (Valle Arriba Atletic Club)',
    'Independiente',
];

// Disciplinas deportivas
export const DISCIPLINES = [
    'Tenis de Mesa',
];

// Categorías de torneos
export const TOURNAMENT_CATEGORIES = [
    'Libre',
    '1RA Categoría',
    '2DA Categoría',
    '3RA Categoría',
    '4TA Categoría',
    '5TA Categoría',
];

// Estados de partido
export const MATCH_STATES = {
    PENDING: 'pendiente',
    IN_PROGRESS: 'en_curso',
    FINISHED: 'finalizado',
    WO_LOCAL: 'wo_local',
    WO_VISITANTE: 'wo_visitante',
    BYE: 'bye',
};

// Estados de torneo
export const TOURNAMENT_STATES = {
    REGISTRATION: 'inscripcion',
    CONFIGURATION: 'configuracion',
    GROUPS: 'grupos',
    BRACKET: 'bracket',
    FINISHED: 'finalizado',
};

// Configuración de grupos
export const GROUP_CONFIG = {
    MIN_PLAYERS: 4,
    MAX_PLAYERS: 6,
    MIN_GROUPS: 2,
    MAX_CLUB_MEMBERS_PER_GROUP: 2, // Máximo 2 del mismo club por grupo
};

// Configuración de Ranking (anteriormente ELO)
export const RANKING_CONFIG = {
    INITIAL_RATING: 1200,
    K_FACTOR: 30,
    MIN_RATING: 100,
    MAX_RATING: 3000,
};

// Configuración de sets
export const SETS_CONFIG = {
    BEST_OF_3: { total: 3, toWin: 2, label: 'Mejor de 3 (2 para ganar)' },
    BEST_OF_5: { total: 5, toWin: 3, label: 'Mejor de 5 (3 para ganar)' },
    BEST_OF_7: { total: 7, toWin: 4, label: 'Mejor de 7 (4 para ganar)' },
};

// Email del administrador
export const ADMIN_EMAIL = 'sigot.oficial@gmail.com';

export default {
    SIGOT_COLORS,
    STATUS_COLORS,
    DARK_COLORS,
    CLUB_COLOR_PRESETS,
    OFFICIAL_CLUBS,
    DISCIPLINES,
    TOURNAMENT_CATEGORIES,
    MATCH_STATES,
    TOURNAMENT_STATES,
    GROUP_CONFIG,
    RANKING_CONFIG,
    SETS_CONFIG,
    ADMIN_EMAIL,
};
