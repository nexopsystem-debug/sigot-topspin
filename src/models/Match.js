// Modelo de Match (Partido)
export class Match {
    constructor(data = {}) {
        this.match_id = data.match_id || '';
        this.jugador_A = data.jugador_A || null; // ID del jugador
        this.jugador_B = data.jugador_B || null; // ID del jugador
        this.sets_A = data.sets_A || 0;
        this.sets_B = data.sets_B || 0;
        this.puntos_set = data.puntos_set || []; // [[11,9], [11,5], ...]
        this.estado = data.estado || 'pendiente'; // pendiente, en_curso, finalizado, wo_local, wo_visitante
        this.juez_token = data.juez_token || this.generateToken();
        this.mesa = data.mesa || null;
        this.fase = data.fase || 'grupos'; // grupos, bracket
        this.grupo = data.grupo || null;
        this.ronda = data.ronda || null; // Para bracket: cuartos, semis, final
        this.created_at = data.created_at || new Date().toISOString();
        this.finished_at = data.finished_at || null;
    }

    generateToken() {
        return Math.random().toString(36).substring(2, 15) +
            Math.random().toString(36).substring(2, 15);
    }

    get ganador() {
        if (this.estado === 'wo_local') return this.jugador_A;
        if (this.estado === 'wo_visitante') return this.jugador_B;
        if (this.sets_A > this.sets_B) return this.jugador_A;
        if (this.sets_B > this.sets_A) return this.jugador_B;
        return null;
    }

    get perdedor() {
        if (this.ganador === this.jugador_A) return this.jugador_B;
        if (this.ganador === this.jugador_B) return this.jugador_A;
        return null;
    }

    get isFinished() {
        return this.estado === 'finalizado' ||
            this.estado === 'wo_local' ||
            this.estado === 'wo_visitante';
    }

    toJSON() {
        return {
            match_id: this.match_id,
            jugador_A: this.jugador_A,
            jugador_B: this.jugador_B,
            sets_A: this.sets_A,
            sets_B: this.sets_B,
            puntos_set: this.puntos_set,
            estado: this.estado,
            juez_token: this.juez_token,
            mesa: this.mesa,
            fase: this.fase,
            grupo: this.grupo,
            ronda: this.ronda,
            created_at: this.created_at,
            finished_at: this.finished_at,
        };
    }
}

export default Match;
