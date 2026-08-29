import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import ConfettiEffect from '../components/ui/ConfettiEffect';
import { useToast } from '../contexts/ToastContext';

/**
 * Página del juez de mesa (interfaz móvil)
 * Scoring simple con botones grandes, colores dinámicos y confeti
 */
export function JudgePage() {
    const { token } = useParams();
    const navigate = useNavigate();
    const { addToast } = useToast();
    
    const [match, setMatch] = useState(null);
    const [currentSet, setCurrentSet] = useState(0);
    const [scores, setScores] = useState({
        playerA: [0],
        playerB: [0],
    });
    
    const [showConfirm, setShowConfirm] = useState(false);
    const [showConfetti, setShowConfetti] = useState(false);
    const [winnerName, setWinnerName] = useState('');

    // Simular carga de partido por token
    useEffect(() => {
        // En una app real cargamos del localStorage, simulamos datos deportivos demo
        setMatch({
            match_id: 'DEMO',
            jugador_A: { nombre: 'Juan', apellido: 'Pérez', club: 'Navas TT' },
            jugador_B: { nombre: 'Carlos', apellido: 'Gómez', club: 'Libertad TT' },
        });
    }, [token]);

    const addPoint = (player) => {
        setScores(prev => {
            const newScores = { ...prev };
            newScores[player][currentSet]++;

            const scoreA = player === 'playerA' ? newScores.playerA[currentSet] : prev.playerA[currentSet];
            const scoreB = player === 'playerB' ? newScores.playerB[currentSet] : prev.playerB[currentSet];

            // Verificar si el set terminó (11 puntos con 2 de diferencia)
            if ((scoreA >= 11 || scoreB >= 11) && Math.abs(scoreA - scoreB) >= 2) {
                const setGanador = scoreA > scoreB ? 'playerA' : 'playerB';
                const ganadorNombre = setGanador === 'playerA' 
                    ? `${match.jugador_A.nombre}` 
                    : `${match.jugador_B.nombre}`;
                
                addToast(`Set ${currentSet + 1} ganado por ${ganadorNombre} (${scoreA}-${scoreB})`, 'info');

                if (currentSet < 6) { // Máximo 7 sets
                    newScores.playerA.push(0);
                    newScores.playerB.push(0);
                    setCurrentSet(currentSet + 1);
                }
            }

            return newScores;
        });
    };

    const subtractPoint = (player) => {
        setScores(prev => {
            const newScores = { ...prev };
            if (newScores[player][currentSet] > 0) {
                newScores[player][currentSet]--;
            }
            return newScores;
        });
    };

    const finishMatch = () => {
        setShowConfirm(true);
    };

    const handleConfirmFinish = () => {
        setShowConfirm(false);
        const finalWinner = setsA > setsB 
            ? `${match.jugador_A.nombre} ${match.jugador_A.apellido}` 
            : `${match.jugador_B.nombre} ${match.jugador_B.apellido}`;
        setWinnerName(finalWinner);
        setShowConfetti(true);
        addToast(`🏆 ¡Partido finalizado exitosamente! Ganador: ${finalWinner}`, 'success');
    };

    if (!match) {
        return (
            <div className="min-h-screen bg-dark-bg flex items-center justify-center">
                <div className="text-center">
                    <div className="text-6xl mb-4 animate-float">⏳</div>
                    <p className="text-white text-xl font-display">Cargando partido...</p>
                </div>
            </div>
        );
    }

    const setsA = scores.playerA.filter((score, idx) =>
        idx < currentSet && score > scores.playerB[idx]
    ).length;

    const setsB = scores.playerB.filter((score, idx) =>
        idx < currentSet && score > scores.playerA[idx]
    ).length;

    const getScoreColorClass = (scoreThis, scoreOpponent) => {
        if (scoreThis === 0 && scoreOpponent === 0) {
            return 'text-gray-500'; // Gris
        }
        if (scoreThis === scoreOpponent) {
            return 'text-yellow-400 text-shadow-neon'; // Amarillo
        }
        if (scoreThis > scoreOpponent) {
            return 'text-green-400 text-shadow-neon'; // Verde
        }
        return 'text-red-500 text-shadow-red';
    };

    return (
        <div className="min-h-screen bg-slate-50 p-4 relative overflow-hidden font-sans">
            {/* Confeti y Diálogos */}
            <ConfettiEffect active={showConfetti} onComplete={() => setShowConfetti(false)} />
            
            <ConfirmDialog
                isOpen={showConfirm}
                title="¿Finalizar Partido?"
                message={`¿Estás seguro de registrar los marcadores actuales y dar por terminado este encuentro?`}
                confirmText="Sí, Finalizar"
                cancelText="Cancelar"
                onConfirm={handleConfirmFinish}
                onCancel={() => setShowConfirm(false)}
            />

            {/* Header */}
            <div className="bg-white border border-slate-200/80 p-3.5 rounded-xl mb-4 flex items-center justify-between shadow-xs">
                <button 
                    onClick={() => navigate('/')} 
                    className="text-slate-500 hover:text-slate-800 transition-colors text-xs font-semibold flex items-center gap-1"
                >
                    ← Inicio
                </button>
                <div className="text-center pr-8 flex-1">
                    <h1 className="text-sm font-bold text-slate-800 font-display uppercase tracking-wider">Mesa de Juez</h1>
                    <p className="text-[9px] text-slate-400 font-mono tracking-tight">ID: {token.substring(0, 8)}</p>
                </div>
            </div>

            {/* Scoreboard */}
            <div className="bg-white p-5 rounded-xl mb-4 border border-slate-200 shadow-xs relative">
                <div className="grid grid-cols-3 gap-2 items-center">
                    {/* Jugador A */}
                    <div className="text-center">
                        <div className="text-sm font-bold text-slate-800 font-display leading-tight truncate">
                            {match.jugador_A.nombre}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate mb-2">
                            {match.jugador_A.apellido}
                        </div>
                        {/* Marcador animado con key */}
                        <div 
                            key={setsA}
                            className={`text-4xl font-bold font-display transition-all duration-300 animate-score-change ${getScoreColorClass(setsA, setsB)}`}
                        >
                            {setsA}
                        </div>
                        <div className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-1">Sets</div>
                    </div>

                    {/* VS */}
                    <div className="text-center">
                        <div className="inline-block px-2.5 py-0.5 bg-slate-50 border border-slate-200 rounded-full text-[10px] font-bold text-slate-400 tracking-wider font-display">VS</div>
                    </div>

                    {/* Jugador B */}
                    <div className="text-center">
                        <div className="text-sm font-bold text-slate-800 font-display leading-tight truncate">
                            {match.jugador_B.nombre}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate mb-2">
                            {match.jugador_B.apellido}
                        </div>
                        {/* Marcador animado con key */}
                        <div 
                            key={setsB}
                            className={`text-4xl font-bold font-display transition-all duration-300 animate-score-change ${getScoreColorClass(setsB, setsA)}`}
                        >
                            {setsB}
                        </div>
                        <div className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-1">Sets</div>
                    </div>
                </div>

                {/* Set Actual */}
                <div className="mt-4 pt-4 border-t border-slate-100">
                    <div className="text-center mb-3">
                        <span className="inline-block bg-teal-50 border border-teal-200 text-teal-600 text-[10px] font-bold px-2.5 py-0.5 rounded-md uppercase tracking-wider">
                            Set {currentSet + 1}
                        </span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 px-2">
                        {/* Puntos Jugador A */}
                        <div className="text-center relative">
                            <div 
                                key={`ptA-${scores.playerA[currentSet]}`}
                                className="text-5xl font-bold text-slate-800 font-display tracking-tight animate-score-change"
                            >
                                {scores.playerA[currentSet]}
                            </div>
                            <div className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider mt-0.5">Puntos</div>
                        </div>

                        {/* Puntos Jugador B */}
                        <div className="text-center relative border-l border-slate-100">
                            <div 
                                key={`ptB-${scores.playerB[currentSet]}`}
                                className="text-5xl font-bold text-slate-800 font-display tracking-tight animate-score-change"
                            >
                                {scores.playerB[currentSet]}
                            </div>
                            <div className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider mt-0.5">Puntos</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Control Buttons (Redimensionados a botones proporcionados y compactos) */}
            <div className="grid grid-cols-2 gap-3 mb-4">
                {/* Jugador A Controls */}
                <div className="space-y-2">
                    <button
                        onClick={() => addPoint('playerA')}
                        className="w-full h-16 text-2xl font-bold bg-emerald-600 text-white rounded-xl transition-transform active:scale-95 shadow-sm hover:bg-emerald-500"
                    >
                        +1
                    </button>
                    <button
                        onClick={() => subtractPoint('playerA')}
                        className="w-full h-10 text-xs font-bold bg-white text-red-500 border border-slate-200 rounded-lg transition-colors active:scale-95 hover:bg-red-50/50"
                    >
                        -1
                    </button>
                </div>

                {/* Jugador B Controls */}
                <div className="space-y-2">
                    <button
                        onClick={() => addPoint('playerB')}
                        className="w-full h-16 text-2xl font-bold bg-emerald-600 text-white rounded-xl transition-transform active:scale-95 shadow-sm hover:bg-emerald-500"
                    >
                        +1
                    </button>
                    <button
                        onClick={() => subtractPoint('playerB')}
                        className="w-full h-10 text-xs font-bold bg-white text-red-500 border border-slate-200 rounded-lg transition-colors active:scale-95 hover:bg-red-50/50"
                    >
                        -1
                    </button>
                </div>
            </div>

            {/* Finish Button */}
            <Button
                variant="primary"
                onClick={finishMatch}
                className="w-full h-11 text-xs font-bold font-display tracking-wider bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm"
            >
                🏁 FINALIZAR PARTIDO
            </Button>

            {/* Sets History */}
            {currentSet > 0 && (
                <div className="bg-white p-4 rounded-xl mt-4 border border-slate-200 shadow-xs">
                    <h3 className="text-slate-800 font-bold text-xs uppercase tracking-wider mb-3 font-display">Historial de Sets</h3>
                    <div className="space-y-1.5">
                        {scores.playerA.slice(0, currentSet).map((scoreA, idx) => (
                            <div key={idx} className="flex justify-between items-center text-xs bg-slate-50 p-2.5 rounded-lg border border-slate-200/60">
                                <span className="text-slate-400 font-semibold">Set {idx + 1}:</span>
                                <div className="flex gap-4 items-center">
                                    <span className={`font-bold ${scoreA > scores.playerB[idx] ? 'text-emerald-600' : 'text-slate-500'}`}>
                                        {scoreA}
                                    </span>
                                    <span className="text-slate-300 font-bold">-</span>
                                    <span className={`font-bold ${scores.playerB[idx] > scoreA ? 'text-emerald-600' : 'text-slate-500'}`}>
                                        {scores.playerB[idx]}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

export default JudgePage;
