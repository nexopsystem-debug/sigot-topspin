import React, { useState } from 'react';
import Button from './ui/Button';
import { Input } from './ui/Input';

/**
 * Componente para ingresar resultados de un partido
 * Campos dinámicos según configuración (3, 5, o 7 sets)
 */
export function MatchScoreInput({ match, players, config, onSave, onCancel }) {
    const { total_sets, sets_para_ganar, puntos_por_set, diferencia_minima } = config;

    const playerA = players.find(p => p.id_nacional === match.jugador_A);
    const playerB = players.find(p => p.id_nacional === match.jugador_B);

    const [setsA, setSetsA] = useState(match.sets_A || Array(total_sets).fill(''));
    const [setsB, setSetsB] = useState(match.sets_B || Array(total_sets).fill(''));
    const [errors, setErrors] = useState([]);

    /**
     * Valida un set individual
     */
    const validateSet = (scoreA, scoreB, setIndex) => {
        const puntosA = parseInt(scoreA) || 0;
        const puntosB = parseInt(scoreB) || 0;

        // Ambos deben tener puntos
        if (scoreA === '' || scoreB === '') {
            return null; // Set no jugado aún
        }

        // Al menos uno debe llegar a puntos_por_set
        if (puntosA < puntos_por_set && puntosB < puntos_por_set) {
            return `Set ${setIndex + 1}: Al menos un jugador debe llegar a ${puntos_por_set} puntos`;
        }

        // Diferencia mínima
        const diff = Math.abs(puntosA - puntosB);
        if (diff < diferencia_minima) {
            return `Set ${setIndex + 1}: Debe haber al menos ${diferencia_minima} puntos de diferencia`;
        }

        // El ganador debe tener al menos puntos_por_set
        const maxScore = Math.max(puntosA, puntosB);
        if (maxScore < puntos_por_set) {
            return `Set ${setIndex + 1}: El ganador debe tener al menos ${puntos_por_set} puntos`;
        }

        return null;
    };

    /**
     * Maneja cambio en score
     */
    const handleScoreChange = (setIndex, player, value) => {
        const newValue = value === '' ? '' : parseInt(value) || 0;

        if (player === 'A') {
            const newSets = [...setsA];
            newSets[setIndex] = newValue;
            setSetsA(newSets);
        } else {
            const newSets = [...setsB];
            newSets[setIndex] = newValue;
            setSetsB(newSets);
        }
    };

    /**
     * Valida y guarda resultado
     */
    const handleSave = () => {
        const newErrors = [];

        // Contar sets ganados
        let setsGanadosA = 0;
        let setsGanadosB = 0;
        const setsJugados = [];

        for (let i = 0; i < total_sets; i++) {
            const scoreA = setsA[i];
            const scoreB = setsB[i];

            // Si el set está vacío, verificar si ya hay ganador
            if (scoreA === '' || scoreB === '') {
                if (setsGanadosA >= sets_para_ganar || setsGanadosB >= sets_para_ganar) {
                    break; // Ya hay ganador, sets restantes no son necesarios
                }
                newErrors.push(`Set ${i + 1}: Debe ingresar el resultado`);
                continue;
            }

            // Validar set
            const error = validateSet(scoreA, scoreB, i);
            if (error) {
                newErrors.push(error);
                continue;
            }

            setsJugados.push({ scoreA: parseInt(scoreA), scoreB: parseInt(scoreB) });

            // Contar ganador del set
            if (parseInt(scoreA) > parseInt(scoreB)) {
                setsGanadosA++;
            } else {
                setsGanadosB++;
            }

            // Si ya hay ganador, no es necesario jugar más sets
            if (setsGanadosA >= sets_para_ganar || setsGanadosB >= sets_para_ganar) {
                break;
            }
        }

        // Verificar que haya un ganador
        if (setsGanadosA < sets_para_ganar && setsGanadosB < sets_para_ganar) {
            newErrors.push(`Debe haber un ganador (${sets_para_ganar} sets para ganar)`);
        }

        if (newErrors.length > 0) {
            setErrors(newErrors);
            return;
        }

        // Preparar resultado
        const result = {
            ...match,
            sets_A: setsJugados.map(s => s.scoreA),
            sets_B: setsJugados.map(s => s.scoreB),
            ganador: setsGanadosA > setsGanadosB ? match.jugador_A : match.jugador_B,
            estado: 'finalizado'
        };

        onSave(result);
    };

    return (
        <div className="space-y-5 font-sans">
            {/* Header */}
            <div className="grid grid-cols-3 gap-4 items-center bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                <div className="text-center">
                    <div className="text-sm font-bold text-slate-800 font-display tracking-tight">{playerA?.nombre} {playerA?.apellido}</div>
                    <div className="text-[10px] text-blue-600 font-bold uppercase tracking-wider mt-0.5">{playerA?.club}</div>
                </div>
                <div className="text-center">
                    <span className="inline-block px-2.5 py-0.5 bg-slate-100 border border-slate-200 rounded-full text-[10px] font-bold text-slate-500 tracking-wider font-display">VS</span>
                </div>
                <div className="text-center">
                    <div className="text-sm font-bold text-slate-800 font-display tracking-tight">{playerB?.nombre} {playerB?.apellido}</div>
                    <div className="text-[10px] text-teal-600 font-bold uppercase tracking-wider mt-0.5">{playerB?.club}</div>
                </div>
            </div>

            {/* Configuración */}
            <div className="bg-slate-50 p-3 rounded-lg text-center border border-slate-100">
                <p className="text-xs text-slate-500">
                    🏓 <strong>Formato:</strong> Mejor de {total_sets} sets ({sets_para_ganar} para ganar) • {puntos_por_set} pts por set
                </p>
            </div>

            {/* Sets */}
            <div className="space-y-2">
                {Array.from({ length: total_sets }).map((_, index) => {
                    const setsGanadosA = setsA.filter((s, i) => i < index && s !== '' && setsB[i] !== '' && parseInt(s) > parseInt(setsB[i])).length;
                    const setsGanadosB = setsB.filter((s, i) => i < index && s !== '' && setsA[i] !== '' && parseInt(s) > parseInt(setsA[i])).length;
                    const hayGanador = setsGanadosA >= sets_para_ganar || setsGanadosB >= sets_para_ganar;

                    return (
                        <div key={index} className={`bg-white p-3 rounded-lg border border-slate-200/60 transition-all duration-300 ${hayGanador ? 'opacity-30 scale-98 pointer-events-none' : ''}`}>
                            <div className="grid grid-cols-3 gap-4 items-center">
                                <Input
                                    type="number"
                                    value={setsA[index]}
                                    onChange={(e) => handleScoreChange(index, 'A', e.target.value)}
                                    placeholder="0"
                                    min="0"
                                    disabled={hayGanador}
                                    className="text-center text-lg font-bold font-display bg-slate-50 border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 text-slate-800 rounded-lg py-1.5"
                                />
                                <div className="text-center">
                                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-display">Set {index + 1}</div>
                                </div>
                                <Input
                                    type="number"
                                    value={setsB[index]}
                                    onChange={(e) => handleScoreChange(index, 'B', e.target.value)}
                                    placeholder="0"
                                    min="0"
                                    disabled={hayGanador}
                                    className="text-center text-lg font-bold font-display bg-slate-50 border border-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500/20 text-slate-800 rounded-lg py-1.5"
                                />
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Errores */}
            {errors.length > 0 && (
                <div className="bg-red-50 text-red-600 border border-red-200 rounded-lg p-3">
                    <p className="font-bold text-[10px] uppercase tracking-wider mb-1.5 font-display">⚠️ Errores de validación:</p>
                    <ul className="list-disc list-inside text-[11px] space-y-0.5">
                        {errors.map((error, index) => (
                            <li key={index}>{error}</li>
                        ))}
                    </ul>
                </div>
            )}

            {/* Botones */}
            <div className="flex gap-3 pt-4 border-t border-white/5">
                <Button 
                    variant="primary" 
                    onClick={handleSave} 
                    className="flex-1 py-3 font-display font-black tracking-wider bg-gradient-to-r from-sigot-blue to-sigot-turquoise btn-glow-blue rounded-xl shadow-lg hover:scale-[1.01]"
                >
                    Guardar Resultado
                </Button>
                <Button 
                    variant="ghost" 
                    onClick={onCancel}
                    className="py-3 px-6 rounded-xl hover:bg-white/5 border border-white/10"
                >
                    Cancelar
                </Button>
            </div>
        </div>
    );
}

export default MatchScoreInput;
