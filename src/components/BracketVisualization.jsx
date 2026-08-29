import React from 'react';

export function BracketVisualization({ bracket, players, onMatchClick }) {
    // Convertir brackets antiguos a la estructura dinámica nueva para asegurar retrocompatibilidad
    let dynamicBracket = bracket;
    if (!bracket.rondas) {
        const rondas = [];
        if (bracket.cuartos && bracket.cuartos.length > 0) {
            rondas.push({ name: 'Octavos de Final', round_key: 'octavos', matches: bracket.cuartos });
        }
        if (bracket.semifinales && bracket.semifinales.length > 0) {
            rondas.push({ name: 'Cuartos de Final', round_key: 'cuartos', matches: bracket.semifinales });
        }
        if (bracket.final && bracket.final.length > 0) {
            rondas.push({ name: 'Final', round_key: 'final', matches: bracket.final });
        }
        dynamicBracket = {
            ...bracket,
            rondas
        };
    }

    const getPlayerName = (playerId) => {
        if (!playerId) return 'TBD';
        const player = players.find(p => p.id_nacional === playerId);
        return player ? `${player.nombre} ${player.apellido}` : 'Desconocido';
    };

    const getPlayerClub = (playerId) => {
        if (!playerId) return '';
        const player = players.find(p => p.id_nacional === playerId);
        return player ? player.club : '';
    };

    const getPlayerInitials = (playerId) => {
        if (!playerId) return '?';
        const player = players.find(p => p.id_nacional === playerId);
        if (!player) return '?';
        return `${player.nombre[0]}${player.apellido[0]}`.toUpperCase();
    };

    const getAvatarBg = (playerId) => {
        if (!playerId) return 'from-slate-200 to-slate-350 dark:from-slate-800 dark:to-slate-700';
        const club = getPlayerClub(playerId).toLowerCase();
        if (club.includes('navas') || club.includes('ucv')) {
            return 'from-blue-500 to-indigo-600 text-white';
        }
        if (club.includes('libertad') || club.includes('canario')) {
            return 'from-teal-500 to-emerald-600 text-white';
        }
        if (club.includes('tachira') || club.includes('andes')) {
            return 'from-amber-400 to-orange-600 text-white';
        }
        return 'from-slate-400 to-slate-600 text-white';
    };

    const MatchCard = ({ match, showSeed = false }) => {
        const isFinished = match.estado === 'finalizado';
        const winnerA = match.ganador === match.jugador_A && match.jugador_A;
        const winnerB = match.ganador === match.jugador_B && match.jugador_B;
        
        const hasStarted = match.jugador_A && match.jugador_B;

        const getSetsWon = () => {
            let wonA = 0;
            let wonB = 0;
            if (match.sets_A && match.sets_B) {
                const numSets = Math.min(match.sets_A.length, match.sets_B.length);
                for (let i = 0; i < numSets; i++) {
                    const valA = parseFloat(match.sets_A[i]) || 0;
                    const valB = parseFloat(match.sets_B[i]) || 0;
                    if (valA > valB) wonA++;
                    else if (valB > valA) wonB++;
                }
            }
            return { A: wonA, B: wonB };
        };

        const setsWon = getSetsWon();

        return (
            <div
                className={`w-[245px] bg-white/70 dark:bg-slate-900/65 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl shadow-xs hover:shadow-md hover:border-blue-500/50 dark:hover:border-blue-500/40 transition-all duration-200 cursor-pointer overflow-hidden backdrop-blur-md ${
                    match.estado === 'pendiente' && hasStarted
                        ? 'ring-2 ring-blue-500/20 border-blue-500/60 dark:border-blue-500/50'
                        : ''
                }`}
                onClick={() => hasStarted && onMatchClick(match)}
            >
                {/* Cabecera del partido */}
                <div className="bg-slate-50/50 dark:bg-slate-850/40 px-3 py-1.5 border-b border-slate-155 dark:border-slate-800/50 flex items-center justify-between text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider font-mono">
                    <span>Mesa {match.mesa || 'TBD'}</span>
                    <span className="opacity-80">Part. {match.match_id}</span>
                </div>

                {/* Listado de Competidores */}
                <div className="p-2.5 space-y-2">
                    {/* Fila Jugador A */}
                    <div 
                        className={`flex items-center justify-between p-1.5 rounded-lg transition-all duration-150 ${
                            winnerA 
                                ? 'winner-bg' 
                                : isFinished 
                                    ? 'opacity-50 border border-transparent' 
                                    : 'border border-transparent'
                        }`}
                    >
                        <div className="flex items-center gap-2.5 max-w-[80%] truncate">
                            <div className={`w-6 h-6 rounded-full bg-gradient-to-br ${getAvatarBg(match.jugador_A)} flex items-center justify-center text-[9px] font-black tracking-tighter shadow-xs border border-white/10`}>
                                {getPlayerInitials(match.jugador_A)}
                            </div>
                            
                            <div className="flex flex-col truncate">
                                <span className={`text-xs truncate ${winnerA ? 'winner-text' : 'text-slate-750 dark:text-slate-200 font-semibold'}`}>
                                    {getPlayerName(match.jugador_A)}
                                </span>
                                {showSeed && match.seed_A && (
                                    <span className="text-[8px] text-slate-400 dark:text-slate-500 font-bold uppercase">
                                        Seed #{match.seed_A}
                                    </span>
                                )}
                            </div>
                        </div>
                        {isFinished && (
                            <span className={`text-xs font-black px-1.5 py-0.5 rounded ${winnerA ? 'winner-text bg-emerald-500/10' : 'text-slate-400 bg-slate-100/50 dark:bg-slate-800/50'}`}>
                                {setsWon.A}
                            </span>
                        )}
                    </div>

                    {/* Fila Jugador B */}
                    <div 
                        className={`flex items-center justify-between p-1.5 rounded-lg transition-all duration-150 ${
                            winnerB 
                                ? 'winner-bg' 
                                : isFinished 
                                    ? 'opacity-50 border border-transparent' 
                                    : 'border border-transparent'
                        }`}
                    >
                        <div className="flex items-center gap-2.5 max-w-[80%] truncate">
                            <div className={`w-6 h-6 rounded-full bg-gradient-to-br ${getAvatarBg(match.jugador_B)} flex items-center justify-center text-[9px] font-black tracking-tighter shadow-xs border border-white/10`}>
                                {getPlayerInitials(match.jugador_B)}
                            </div>
                            
                            <div className="flex flex-col truncate">
                                <span className={`text-xs truncate ${winnerB ? 'winner-text' : 'text-slate-750 dark:text-slate-200 font-semibold'}`}>
                                    {getPlayerName(match.jugador_B)}
                                </span>
                                {showSeed && match.seed_B && (
                                    <span className="text-[8px] text-slate-400 dark:text-slate-500 font-bold uppercase">
                                        Seed #{match.seed_B}
                                    </span>
                                )}
                            </div>
                        </div>
                        {isFinished && (
                            <span className={`text-xs font-black px-1.5 py-0.5 rounded ${winnerB ? 'winner-text bg-emerald-500/10' : 'text-slate-400 bg-slate-100/50 dark:bg-slate-800/50'}`}>
                                {setsWon.B}
                            </span>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    // Altura total del bracket
    const BRACKET_HEIGHT = 1160; // px

    // Auto-reparar campeón/subcampeón corrupto por el bug histórico
    let campeonId = dynamicBracket.campeon;
    let subcampeonId = dynamicBracket.subcampeon;
    let terceroId = dynamicBracket.tercero;

    if (campeonId && subcampeonId && campeonId === subcampeonId) {
        const finalMatch = dynamicBracket.rondas?.find(r => r.round_key === 'final')?.matches?.[0]
            || dynamicBracket.final?.[0];
        if (finalMatch && finalMatch.ganador) {
            campeonId = finalMatch.ganador;
            subcampeonId = finalMatch.ganador === finalMatch.jugador_A ? finalMatch.jugador_B : finalMatch.jugador_A;
        }
    }

    return (
        <div className="space-y-12 font-sans pb-12">
            {/* Tag Style para animaciones neón de celebración del podio */}
            <style>{`
                @keyframes neon-glow {
                    0%, 100% { box-shadow: 0 0 15px rgba(245, 158, 11, 0.2), 0 0 30px rgba(245, 158, 11, 0.1); }
                    50% { box-shadow: 0 0 25px rgba(245, 158, 11, 0.45), 0 0 45px rgba(245, 158, 11, 0.25); }
                }
                @keyframes float-sparkle {
                    0% { transform: translateY(0px) scale(0.8) rotate(0deg); opacity: 0.2; }
                    50% { transform: translateY(-15px) scale(1.1) rotate(180deg); opacity: 0.8; }
                    100% { transform: translateY(-30px) scale(0.8) rotate(360deg); opacity: 0; }
                }
                .podium-glow-amber {
                    animation: neon-glow 3s infinite ease-in-out;
                }
                .sparkle-particle {
                    position: absolute;
                    pointer-events: none;
                    border-radius: 50%;
                }
            `}</style>

            {/* Scroll lateral para las llaves del mundial */}
            <div className="overflow-x-auto pb-8 scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-800 scrollbar-track-transparent">
                <div className="min-w-[1000px] p-6 flex justify-start items-start gap-12 relative">
                    
                    {dynamicBracket.rondas.map((ronda, rIdx) => {
                        const isFirstRound = rIdx === 0;
                        const isLastRound = rIdx === dynamicBracket.rondas.length - 1;
                        const numMatches = ronda.matches.length;
                        
                        // Distancia vertical entre el centro de dos partidos hermanos
                        const verticalDistance = BRACKET_HEIGHT / numMatches;

                        return (
                            <div key={ronda.round_key} className="flex flex-col flex-shrink-0">
                                <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-450 dark:text-slate-500 text-center pb-2 border-b border-slate-200 dark:border-slate-800/80 mb-4 font-display">
                                    {ronda.name}
                                </h3>

                                <div 
                                    className="flex flex-col justify-around relative"
                                    style={{ height: `${BRACKET_HEIGHT}px` }}
                                >
                                    {ronda.matches.map((match, mIdx) => {
                                        const isEven = mIdx % 2 === 0;
                                        return (
                                            <div 
                                                key={match.match_id} 
                                                className="flex flex-col items-center relative py-1 justify-center"
                                                style={{ height: `${verticalDistance}px` }}
                                            >
                                                {/* Tarjeta de Partido */}
                                                <MatchCard match={match} showSeed={isFirstRound} />

                                                {/* Líneas Conectoras en Azul Neón */}
                                                {!isLastRound && (
                                                    <>
                                                        <div className="absolute right-[-24px] top-1/2 -translate-y-1/2 w-6 h-[2px] bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]"></div>
                                                        
                                                        {isEven ? (
                                                            <div 
                                                                className="absolute right-[-24px] top-1/2 w-[2px] bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]"
                                                                style={{ height: `${verticalDistance / 2}px` }}
                                                            ></div>
                                                        ) : (
                                                            <div 
                                                                className="absolute right-[-24px] bottom-1/2 w-[2px] bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]"
                                                                style={{ height: `${verticalDistance / 2}px` }}
                                                            ></div>
                                                        )}

                                                        {isEven && (
                                                            <div 
                                                                className="absolute right-[-48px] bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)] h-[2px] w-6"
                                                                style={{ top: `calc(50% + ${verticalDistance / 2}px)` }}
                                                            ></div>
                                                        )}
                                                    </>
                                                )}

                                                {/* Si es la ronda FINAL, colocar el partido de Tercer Lugar abajo en la misma columna */}
                                                {isLastRound && dynamicBracket.tercerPuesto && (dynamicBracket.tercerPuesto.jugador_A || dynamicBracket.tercerPuesto.jugador_B) && (
                                                    <div 
                                                        className="absolute w-[245px] flex flex-col items-center gap-2"
                                                        style={{ bottom: '80px' }}
                                                    >
                                                        <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800/80 pb-1 w-full text-center">
                                                            Definición de 3º Puesto
                                                        </span>
                                                        <MatchCard match={dynamicBracket.tercerPuesto} />
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Podio de Ganadores - Estilo Olímpico Físico Horizontal con Animaciones de Celebración Ampliadas */}
            <div className="bg-white/40 dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-800/50 p-8 rounded-[32px] shadow-sm max-w-2xl mx-auto backdrop-blur-md relative overflow-hidden">
                {/* Partículas decorativas de brillo flotantes detrás del podio */}
                <div className="absolute inset-0 pointer-events-none overflow-hidden">
                    <div className="sparkle-particle w-2 h-2 bg-amber-400" style={{ left: '15%', bottom: '20px', animation: 'float-sparkle 3.5s infinite ease-in-out' }}></div>
                    <div className="sparkle-particle w-2.5 h-2.5 bg-blue-400" style={{ left: '30%', bottom: '50px', animation: 'float-sparkle 4s infinite ease-in-out 0.5s' }}></div>
                    <div className="sparkle-particle w-3 h-3 bg-amber-300" style={{ left: '48%', bottom: '70px', animation: 'float-sparkle 3s infinite ease-in-out 0.2s' }}></div>
                    <div className="sparkle-particle w-2 h-2 bg-teal-400" style={{ left: '54%', bottom: '30px', animation: 'float-sparkle 2.8s infinite ease-in-out 1s' }}></div>
                    <div className="sparkle-particle w-2.5 h-2.5 bg-orange-400" style={{ left: '72%', bottom: '45px', animation: 'float-sparkle 4.5s infinite ease-in-out 0.7s' }}></div>
                    <div className="sparkle-particle w-2 h-2 bg-slate-300" style={{ left: '85%', bottom: '25px', animation: 'float-sparkle 3.2s infinite ease-in-out 1.4s' }}></div>
                </div>

                <h3 className="text-sm font-black text-center text-slate-450 dark:text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800/40 pb-3.5 mb-8 font-display">
                    🏆 Podio de Ganadores
                </h3>
                
                <div className="flex items-end justify-center gap-8 h-64 pb-2 select-none relative z-10">
                    {/* SEGUNDO LUGAR (Plata) - Izquierda */}
                    <div className="flex flex-col items-center w-44">
                        {subcampeonId ? (
                            <div className="flex flex-col items-center mb-3 animate-fade-in text-center px-1">
                                <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-350 dark:border-slate-650 flex items-center justify-center text-base shadow-xs mb-1.5">🥈</div>
                                <div className="text-xs font-black text-slate-800 dark:text-slate-200 truncate max-w-[165px]">{getPlayerName(subcampeonId)}</div>
                                <div className="text-[9px] text-slate-450 dark:text-slate-500 truncate max-w-[150px] font-semibold">{getPlayerClub(subcampeonId)}</div>
                            </div>
                        ) : (
                            <div className="text-xs text-slate-400/70 mb-3 italic">Por determinar</div>
                        )}
                        {/* Cajón de Plata */}
                        <div className="w-full h-28 bg-gradient-to-t from-slate-300/40 to-slate-200/10 border-t-4 border-slate-300 dark:border-slate-600 rounded-t-2xl flex items-center justify-center shadow-xs">
                            <span className="text-4xl font-black text-slate-400/50 dark:text-slate-500/30">2</span>
                        </div>
                    </div>

                    {/* PRIMER LUGAR (Oro) - Centro */}
                    <div className="flex flex-col items-center w-48">
                        {campeonId ? (
                            <div className="flex flex-col items-center mb-3 animate-fade-in text-center px-1">
                                <div className="w-11 h-11 rounded-full bg-amber-100 dark:bg-amber-900/35 border-2 border-amber-400 flex items-center justify-center text-2xl shadow-md mb-1.5 animate-pulse">🥇</div>
                                <div className="text-sm font-black text-slate-800 dark:text-slate-50 truncate max-w-[185px]">{getPlayerName(campeonId)}</div>
                                <div className="text-[10px] text-slate-450 dark:text-slate-500 truncate max-w-[170px] font-black uppercase tracking-wider">{getPlayerClub(campeonId)}</div>
                            </div>
                        ) : (
                            <div className="text-xs text-slate-450/70 mb-3 italic font-semibold">Por determinar</div>
                        )}
                        {/* Cajón de Oro con glow neón de campeones */}
                        <div className="w-full h-36 bg-gradient-to-t from-amber-500/35 to-amber-350/10 border-t-4 border-amber-400 rounded-t-2xl flex items-center justify-center shadow-md podium-glow-amber">
                            <span className="text-5xl font-black text-amber-500/45 dark:text-amber-400/25">1</span>
                        </div>
                    </div>

                    {/* TERCER LUGAR (Bronce) - Derecha */}
                    <div className="flex flex-col items-center w-44">
                        {terceroId ? (
                            <div className="flex flex-col items-center mb-3 animate-fade-in text-center px-1">
                                <div className="w-9 h-9 rounded-full bg-orange-100 dark:bg-orange-950/20 border border-orange-400/40 flex items-center justify-center text-base shadow-xs mb-1.5">🥉</div>
                                <div className="text-xs font-black text-slate-800 dark:text-slate-200 truncate max-w-[165px]">{getPlayerName(terceroId)}</div>
                                <div className="text-[9px] text-slate-450 dark:text-slate-500 truncate max-w-[150px] font-semibold">{getPlayerClub(terceroId)}</div>
                            </div>
                        ) : (
                            <div className="text-xs text-slate-400/70 mb-3 italic">Por determinar</div>
                        )}
                        {/* Cajón de Bronce */}
                        <div className="w-full h-20 bg-gradient-to-t from-orange-400/30 to-orange-300/10 border-t-4 border-orange-400/50 rounded-t-2xl flex items-center justify-center shadow-xs">
                            <span className="text-3xl font-black text-orange-450/40 dark:text-orange-400/20">3</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default BracketVisualization;
