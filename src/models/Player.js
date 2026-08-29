/**
 * Modelo de datos para un jugador
 */
export class Player {
    constructor(data = {}) {
        this.id_nacional = data.id_nacional || '';
        this.nombre = data.nombre || '';
        this.apellido = data.apellido || '';
        this.club = data.club || '';
        this.club_colors = data.club_colors || ['#C1272D', '#ED1C24'];
        this.ranking = data.ranking || data.elo || 1200; // Soporte para migración de elo a ranking
        this.foto_url = data.foto_url || '';
        this.historial_torneos = data.historial_torneos || [];
        this.victorias = data.victorias || 0;
        this.derrotas = data.derrotas || 0;
        this.created_at = data.created_at || new Date().toISOString();
    }

    /**
     * Obtiene el nombre completo del jugador
     */
    get fullName() {
        return `${this.nombre} ${this.apellido}`.trim();
    }

    /**
     * Calcula el winrate del jugador
     */
    get winrate() {
        const total = this.victorias + this.derrotas;
        if (total === 0) return 0;
        return ((this.victorias / total) * 100).toFixed(1);
    }

    /**
     * Convierte el jugador a JSON
     */
    toJSON() {
        return {
            id_nacional: this.id_nacional,
            nombre: this.nombre,
            apellido: this.apellido,
            club: this.club,
            club_colors: this.club_colors,
            ranking: this.ranking,
            foto_url: this.foto_url,
            historial_torneos: this.historial_torneos,
            victorias: this.victorias,
            derrotas: this.derrotas,
            created_at: this.created_at,
        };
    }
}

export default Player;
