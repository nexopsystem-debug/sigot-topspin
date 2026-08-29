import { Player } from '../models/Player';
import { OFFICIAL_CLUBS, CLUB_COLOR_PRESETS } from '../constants/colors';

/**
 * Genera jugadores ficticios para pruebas
 */
export function generateMockPlayers(count = 32) {
    const firstNames = [
        'Carlos', 'María', 'José', 'Ana', 'Luis', 'Carmen', 'Miguel', 'Laura',
        'Pedro', 'Isabel', 'Juan', 'Sofía', 'Antonio', 'Elena', 'Francisco', 'Marta',
        'Rafael', 'Patricia', 'Manuel', 'Lucía', 'Javier', 'Rosa', 'David', 'Teresa',
        'Alejandro', 'Beatriz', 'Daniel', 'Cristina', 'Sergio', 'Raquel', 'Pablo', 'Silvia'
    ];

    const lastNames = [
        'García', 'Rodríguez', 'Martínez', 'López', 'González', 'Pérez', 'Sánchez', 'Ramírez',
        'Torres', 'Flores', 'Rivera', 'Gómez', 'Díaz', 'Cruz', 'Morales', 'Reyes',
        'Jiménez', 'Hernández', 'Ruiz', 'Álvarez', 'Castillo', 'Romero', 'Gutiérrez', 'Alonso',
        'Navarro', 'Vega', 'Medina', 'Ortiz', 'Silva', 'Mendoza', 'Vargas', 'Castro'
    ];

    const players = [];
    const usedIds = new Set();

    for (let i = 0; i < count; i++) {
        // Generar cédula única
        let idNumber;
        do {
            idNumber = Math.floor(10000000 + Math.random() * 90000000).toString();
        } while (usedIds.has(idNumber));
        usedIds.add(idNumber);

        const idType = Math.random() > 0.1 ? 'V' : 'E';
        const firstName = firstNames[i % firstNames.length];
        const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
        const club = OFFICIAL_CLUBS[Math.floor(Math.random() * OFFICIAL_CLUBS.length)];
        const clubColors = CLUB_COLOR_PRESETS[Math.floor(Math.random() * CLUB_COLOR_PRESETS.length)];

        // Generar Ranking con distribución más realista
        const rankingBase = 1200;
        const rankingVariation = Math.floor(Math.random() * 800) - 200; // -200 a +600
        const ranking = Math.max(800, Math.min(2200, rankingBase + rankingVariation));

        // Generar estadísticas
        const totalMatches = Math.floor(Math.random() * 50) + 10;
        const winRate = 0.3 + Math.random() * 0.4; // 30% a 70%
        const victorias = Math.floor(totalMatches * winRate);
        const derrotas = totalMatches - victorias;

        const player = new Player({
            id_nacional: `${idType}-${idNumber}`,
            nombre: firstName,
            apellido: lastName,
            club: club,
            club_colors: clubColors,
            ranking: ranking,
            foto_url: '', // Sin foto para jugadores ficticios
            victorias: victorias,
            derrotas: derrotas,
            historial_torneos: []
        });

        players.push(player);
    }

    return players;
}

/**
 * Parsea datos de CSV
 */
export function parseCSV(csvText) {
    const lines = csvText.trim().split('\n');
    const headers = lines[0].split(',').map(h => h.trim());

    const players = [];

    for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map(v => v.trim());

        if (values.length < headers.length) continue;

        const playerData = {};
        headers.forEach((header, index) => {
            playerData[header.toLowerCase()] = values[index];
        });

        // Mapear campos del CSV a modelo de Player
        const player = new Player({
            id_nacional: playerData.cedula || playerData.id_nacional || `V-${Math.floor(Math.random() * 90000000 + 10000000)}`,
            nombre: playerData.nombre || playerData.name || 'Sin Nombre',
            apellido: playerData.apellido || playerData.lastname || 'Sin Apellido',
            club: playerData.club || 'Independiente',
            club_colors: CLUB_COLOR_PRESETS[0],
            ranking: parseInt(playerData.ranking || playerData.elo || '1200'),
            foto_url: playerData.foto_url || playerData.photo || '',
            victorias: parseInt(playerData.victorias || '0'),
            derrotas: parseInt(playerData.derrotas || '0'),
            historial_torneos: []
        });

        players.push(player);
    }

    return players;
}

/**
 * Procesa respuestas de Google Forms
 * Formato esperado: JSON con array de respuestas
 */
export function parseGoogleFormsData(jsonData) {
    try {
        const data = typeof jsonData === 'string' ? JSON.parse(jsonData) : jsonData;
        const players = [];

        // Asumiendo que el JSON tiene un array de respuestas
        const responses = Array.isArray(data) ? data : data.responses || [];

        responses.forEach(response => {
            const player = new Player({
                id_nacional: response['Cédula'] || response.cedula || `V-${Math.floor(Math.random() * 90000000 + 10000000)}`,
                nombre: response['Nombre'] || response.nombre || 'Sin Nombre',
                apellido: response['Apellido'] || response.apellido || 'Sin Apellido',
                club: response['Club'] || response.club || 'Independiente',
                club_colors: CLUB_COLOR_PRESETS[0],
                ranking: parseInt(response['Ranking'] || response.ranking || response['ELO'] || response.elo || '1200'),
                foto_url: response['Foto URL'] || response.foto_url || '',
                victorias: 0,
                derrotas: 0,
                historial_torneos: []
            });

            players.push(player);
        });

        return players;
    } catch (error) {
        console.error('Error parsing Google Forms data:', error);
        throw new Error('Formato de datos inválido. Asegúrate de que sea un JSON válido.');
    }
}

export default {
    generateMockPlayers,
    parseCSV,
    parseGoogleFormsData
};
