/**
 * Modelo de datos para un torneo
 */
export class Tournament {
    constructor(data = {}) {
        this.id = data.id || this.generateId();
        this.nombre = data.nombre || '';
        this.fecha_inicio = data.fecha_inicio || new Date().toISOString().split('T')[0];
        this.fecha_fin = data.fecha_fin || new Date().toISOString().split('T')[0];
        this.sede = data.sede || '';
        this.organizadores = data.organizadores || '';
        this.disciplina = data.disciplina || 'Tenis de Mesa';
        this.categoria = data.categoria || 'Libre';
        this.costo = data.costo || 0;
        this.logo_url = data.logo_url || '';

        // Configuración del torneo
        this.configuracion = data.configuracion || {
            sets_para_ganar: 2,
            total_sets: 3,
            mesas_disponibles: 4,
            rotacion_mesas: true,
            intercalar_partidos: true,
            puntos_por_set: 11,
            diferencia_minima: 2,
            jugadores_por_grupo: 4,
            // Configuración por fase
            sets_por_fase: {
                grupos: { total_sets: 3, sets_para_ganar: 2 },
                octavos: { total_sets: 5, sets_para_ganar: 3 },
                semifinal: { total_sets: 5, sets_para_ganar: 3 },
                final: { total_sets: 7, sets_para_ganar: 4 }
            }
        };
        this.jugadores_inscritos = data.jugadores_inscritos || []; // Array de {player_id, payment_status}
        this.grupos = data.grupos || []; // Array de grupos
        this.bracket = data.bracket || null;
        this.estado = data.estado || 'inscripcion'; // inscripcion, configuracion, grupos, bracket, finalizado
        this.matches = data.matches || [];
        this.created_at = data.created_at || new Date().toISOString();
        this.modalidad = data.modalidad || 'mixto'; // mixto, todos_contra_todos
    }

    /**
     * Genera un ID único para el torneo
     */
    generateId() {
        return `TORNEO_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Convierte el torneo a JSON
     */
    toJSON() {
        return {
            id: this.id,
            nombre: this.nombre,
            fecha_inicio: this.fecha_inicio,
            fecha_fin: this.fecha_fin,
            sede: this.sede,
            organizadores: this.organizadores,
            disciplina: this.disciplina,
            categoria: this.categoria,
            costo: this.costo,
            logo_url: this.logo_url,
            configuracion: this.configuracion,
            jugadores_inscritos: this.jugadores_inscritos,
            grupos: this.grupos,
            bracket: this.bracket,
            estado: this.estado,
            matches: this.matches,
            created_at: this.created_at,
            modalidad: this.modalidad,
        };
    }

    /**
     * Obtiene la configuración de sets en formato legible
     */
    getSetsConfig() {
        const { total_sets, sets_para_ganar } = this.configuracion;
        return `Mejor de ${total_sets} (${sets_para_ganar} para ganar)`;
    }
}

export default Tournament;
