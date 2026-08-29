import React, { useState } from 'react';
import Card from './ui/Card';
import Button from './ui/Button';
import Modal from './ui/Modal';
import MatchScoreInput from './MatchScoreInput';

export function GroupsDisplay({ groups, players, config, onUpdateMatch, isRoundRobin = false }) {
    const [selectedMatch, setSelectedMatch] = useState(null);

    const getPlayerName = (playerId) => {
        const player = players.find(p => p.id_nacional === playerId);
        return player ? `${player.nombre} ${player.apellido}` : 'Desconocido';
    };

    const getPlayer = (playerId) => {
        return players.find(p => p.id_nacional === playerId);
    };

    const getPlayerIndex = (groupStandings, playerId) => {
        const index = groupStandings.findIndex(s => s.player_id === playerId);
        return index !== -1 ? index + 1 : 0;
    };

    const countSetsWon = (match, playerId) => {
        if (match.estado !== 'finalizado') return 0;

        if (playerId === match.jugador_A) {
            let setsWon = 0;
            for (let i = 0; i < match.sets_A.length; i++) {
                if (match.sets_A[i] > match.sets_B[i]) {
                    setsWon++;
                }
            }
            return setsWon;
        } else if (playerId === match.jugador_B) {
            let setsWon = 0;
            for (let i = 0; i < match.sets_B.length; i++) {
                if (match.sets_B[i] > match.sets_A[i]) {
                    setsWon++;
                }
            }
            return setsWon;
        }
        return 0;
    };

    const handleSaveMatch = (matchResult) => {
        onUpdateMatch(matchResult);
        setSelectedMatch(null);
    };

    return (
        <div className="space-y-6 font-sans">
            {groups.map(group => (
                <div key={group.id} className="bg-white border border-slate-200 p-5 rounded-xl shadow-xs">
                    <h3 className="text-sm font-bold text-slate-800 font-display pb-2 border-b border-slate-100 mb-4">{group.nombre}</h3>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Tabla de Posiciones */}
                        <div>
                            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2.5 pb-1 border-b border-slate-100">Tabla de Posiciones</h4>
                            <div className="overflow-x-auto border border-slate-200 rounded-lg shadow-xs">
                                <table className="w-full text-xs text-left border-collapse">
                                    <thead className="bg-slate-50 text-[9px] text-slate-400 font-bold uppercase tracking-wider border-b border-slate-200">
                                        <tr>
                                            <th className="p-2.5 text-center">#</th>
                                            <th className="p-2.5">Jugador</th>
                                            <th className="p-2.5 text-center">PJ</th>
                                            <th className="p-2.5 text-center">PG</th>
                                            <th className="p-2.5 text-center">PP</th>
                                            <th className="p-2.5 text-center">Sets</th>
                                            <th className="p-2.5 text-center">Pts</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {group.standings.map((standing, index) => {
                                             let rowClass = 'border-b border-slate-100 transition-colors hover:bg-slate-50/50';
                                             if (isRoundRobin) {
                                                 if (index === 0) rowClass += ' bg-amber-50/50 font-bold'; 
                                                 else if (index === 1) rowClass += ' bg-slate-50/80'; 
                                                 else if (index === 2) rowClass += ' bg-orange-50/30'; 
                                             } else {
                                                 if (index < 2) rowClass += ' bg-emerald-50/40'; 
                                             }
                                             return (
                                                 <tr
                                                     key={standing.player_id}
                                                     className={rowClass}
                                                 >
                                                    <td className="p-2.5 text-center font-bold text-slate-700">{index + 1}</td>
                                                    <td className="p-2.5">
                                                        <div className="text-slate-800 font-semibold">{standing.nombre}</div>
                                                        <div className="text-[10px] text-slate-400 mt-0.5">{standing.club}</div>
                                                    </td>
                                                    <td className="text-center p-2.5 text-slate-650 font-medium">{standing.partidos_jugados}</td>
                                                    <td className="text-center p-2.5 text-emerald-600 font-bold">{standing.partidos_ganados}</td>
                                                    <td className="text-center p-2.5 text-red-500 font-bold">{standing.partidos_perdidos}</td>
                                                    <td className="text-center p-2.5 text-slate-600 font-semibold">
                                                        {standing.sets_ganados}-{standing.sets_perdidos}
                                                    </td>
                                                    <td className="text-center p-2.5 font-bold text-blue-600">{standing.puntos}</td>
                                                </tr>
                                             );
                                         })}
                                    </tbody>
                                </table>
                            </div>
                             {!isRoundRobin ? (
                                  <div className="mt-2 text-[10px] text-slate-400 font-medium flex items-center">
                                      <span className="inline-block w-2.5 h-2.5 bg-emerald-100 border border-emerald-300 rounded mr-1.5"></span>
                                      Zonas verdes clasifican a llaves eliminatorias
                                  </div>
                              ) : (
                                  <div className="mt-2 text-[10px] text-slate-400 font-medium flex flex-wrap gap-4">
                                      <div className="flex items-center">
                                          <span className="inline-block w-2.5 h-2.5 bg-amber-100 border border-amber-300 rounded mr-1.5"></span>
                                          🥇 1º Campeón
                                      </div>
                                      <div className="flex items-center">
                                          <span className="inline-block w-2.5 h-2.5 bg-slate-100 border border-slate-300 rounded mr-1.5"></span>
                                          🥈 2º Subcampeón
                                      </div>
                                      <div className="flex items-center">
                                          <span className="inline-block w-2.5 h-2.5 bg-orange-100 border border-orange-300 rounded mr-1.5"></span>
                                          🥉 3º Tercer Puesto
                                      </div>
                                  </div>
                              )}
                        </div>

                        {/* Partidos */}
                        <div>
                            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2.5 pb-1 border-b border-slate-100">Partidos del Grupo</h4>
                            <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                                {group.matches.map(match => {
                                    const isFinished = match.estado === 'finalizado';
                                    const isPending = match.estado === 'pendiente';
                                    const playerIndexA = getPlayerIndex(group.standings, match.jugador_A);
                                    const playerIndexB = getPlayerIndex(group.standings, match.jugador_B);
                                    const setsWonA = countSetsWon(match, match.jugador_A);
                                    const setsWonB = countSetsWon(match, match.jugador_B);

                                    return (
                                        <div
                                            key={match.match_id}
                                            className="bg-slate-50 border border-slate-200/60 p-2.5 rounded-lg"
                                        >
                                            <div className="flex items-center justify-between">
                                                <div
                                                    className={`flex-1 ${isPending ? 'cursor-pointer' : ''}`}
                                                    onClick={() => isPending && setSelectedMatch(match)}
                                                >
                                                    <div className="flex items-center justify-between mb-1">
                                                        <span className={`text-[11px] truncate ${isFinished && match.ganador === match.jugador_A
                                                            ? 'font-bold text-slate-800'
                                                            : 'text-slate-500'
                                                            }`}>
                                                            <span className="text-slate-400 font-bold mr-2 text-[9px]">{playerIndexA}</span>
                                                            {getPlayerName(match.jugador_A)}
                                                        </span>
                                                        {isFinished && (
                                                            <span className="text-[11px] font-bold text-blue-600 ml-2">
                                                                {setsWonA}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="flex items-center justify-between">
                                                        <span className={`text-[11px] truncate ${isFinished && match.ganador === match.jugador_B
                                                            ? 'font-bold text-slate-800'
                                                            : 'text-slate-500'
                                                            }`}>
                                                            <span className="text-slate-400 font-bold mr-2 text-[9px]">{playerIndexB}</span>
                                                            {getPlayerName(match.jugador_B)}
                                                        </span>
                                                        {isFinished && (
                                                            <span className="text-[11px] font-bold text-blue-600 ml-2">
                                                                {setsWonB}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="ml-3 text-right flex flex-col items-end gap-1">
                                                    {match.mesa && (
                                                        <div className="text-[9px] text-slate-400 font-medium">Mesa {match.mesa}</div>
                                                    )}
                                                    {isPending && (
                                                        <Button
                                                            variant="primary"
                                                            onClick={() => setSelectedMatch(match)}
                                                            className="py-1 px-2.5 text-[10px] font-semibold"
                                                        >
                                                            Arbitrar
                                                        </Button>
                                                    )}
                                                    {isFinished && (
                                                        <>
                                                            <div className="text-[9px] text-emerald-600 font-bold">✓ Listo</div>
                                                            <button
                                                                onClick={() => setSelectedMatch(match)}
                                                                className="text-[10px] text-blue-600 hover:underline font-semibold"
                                                            >
                                                                Editar
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            ))}

            {/* Modal de ingreso/edición de resultado */}
            {selectedMatch && (
                <Modal
                    isOpen={true}
                    onClose={() => setSelectedMatch(null)}
                    title={selectedMatch.estado === 'finalizado' ? 'Editar Resultado' : 'Ingresar Resultado'}
                    size="lg"
                >
                    <MatchScoreInput
                        match={selectedMatch}
                        players={players}
                        config={config}
                        onSave={handleSaveMatch}
                        onCancel={() => setSelectedMatch(null)}
                    />
                </Modal>
            )}
        </div>
    );
}

export default GroupsDisplay;
