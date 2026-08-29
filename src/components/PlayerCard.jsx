import React from 'react';

/**
 * Componente PlayerCard minimalista de estilo SaaS/Deportivo Premium.
 * Tarjeta compacta, limpia, con proporciones controladas y soporte para Modo Oscuro/Claro.
 */
export function PlayerCard({ player, onClick, className = '' }) {
    if (!player) return null;

    const {
        nombre = '',
        apellido = '',
        nombreCompleto = '',
        club = 'TOPSPIN Academy & Club',
        ranking = 1200,
        victorias = 0,
        derrotas = 0,
        foto_url = '',
        categoria = 'Libre',
        id_nacional = '',
        cedula = '',
        specs = {}
    } = player;

    const displayName = nombreCompleto || `${nombre} ${apellido}`.trim() || 'Atleta';
    const cleanCed = cedula || String(id_nacional).replace(/[^0-9]/g, '');
    const displayId = id_nacional || (cleanCed ? `V-${cleanCed}` : 'ID-000');
    const total = victorias + derrotas;
    const winrate = total > 0 ? Math.round((victorias / total) * 100) : 0;
    const isTopspin = club.toLowerCase().includes('topspin');

    const handleOpenTechSheet = (e) => {
        e.stopPropagation();
        if (cleanCed) {
            window.open(`https://topspinacademyclub.nexopsystem.com/jugador?id=${cleanCed}`, '_blank');
        }
    };

    return (
        <div
            onClick={onClick}
            className={`w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 hover:border-blue-500 dark:hover:border-blue-500 hover:shadow-lg transition-all duration-200 cursor-pointer flex flex-col justify-between h-[230px] relative group ${className}`}
        >
            {/* Header / Badges */}
            <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md px-2 py-0.5 font-mono truncate">
                    {displayId}
                </span>
                <span className={`text-xs font-black px-2.5 py-0.5 rounded-md font-display shrink-0 ${
                    isTopspin 
                        ? 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20' 
                        : 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20'
                }`}>
                    {ranking} PTS
                </span>
            </div>

            {/* Avatar & Info */}
            <div className="flex items-center gap-3 my-1">
                <div className="w-12 h-12 min-w-[48px] min-h-[48px] max-w-[48px] max-h-[48px] rounded-full overflow-hidden border-2 border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 shrink-0 flex items-center justify-center relative">
                    {foto_url ? (
                        <img
                            src={foto_url}
                            alt={displayName}
                            className="w-12 h-12 min-w-[48px] min-h-[48px] max-w-[48px] max-h-[48px] object-cover rounded-full"
                            onError={(e) => {
                                e.target.style.display = 'none';
                                if (e.target.nextSibling) e.target.nextSibling.style.display = 'flex';
                            }}
                        />
                    ) : null}
                    <div className={`${foto_url ? 'hidden' : 'flex'} w-12 h-12 items-center justify-center font-bold text-sm text-slate-400 uppercase`}>
                        {nombre ? nombre[0] : '🏓'}
                    </div>
                </div>
                <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight leading-tight truncate">
                        {displayName}
                    </h3>
                    <span className={`text-[10px] font-bold uppercase tracking-wider truncate block mt-0.5 ${isTopspin ? 'text-red-500' : 'text-slate-500 dark:text-slate-400'}`}>
                        {club}
                    </span>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 truncate block">
                        {categoria}
                    </span>
                </div>
            </div>

            {/* Technical Specs quick line */}
            {specs && (specs.blade || specs.forehand) ? (
                <div className="text-[9px] text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 px-2 py-1 rounded-lg truncate my-1.5 flex items-center gap-1 border border-slate-100 dark:border-slate-800">
                    <span className="text-amber-500 font-bold">🏓</span>
                    <span className="truncate">{specs.blade || 'Madero ITTF'} • {specs.forehand || 'Gomas'}</span>
                </div>
            ) : (
                <div className="my-1.5 border-t border-slate-100 dark:border-slate-800"></div>
            )}

            {/* Stats & Actions Footer */}
            <div className="flex items-center justify-between pt-1 mt-auto">
                <div className="grid grid-cols-3 gap-2 text-center flex-1 pr-2">
                    <div>
                        <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400">{victorias}</div>
                        <div className="text-[8px] text-slate-400 font-semibold uppercase">Vict.</div>
                    </div>
                    <div className="border-x border-slate-100 dark:border-slate-800">
                        <div className="text-xs font-bold text-slate-500 dark:text-slate-400">{derrotas}</div>
                        <div className="text-[8px] text-slate-400 font-semibold uppercase">Derr.</div>
                    </div>
                    <div>
                        <div className="text-xs font-bold text-blue-500">{winrate}%</div>
                        <div className="text-[8px] text-slate-400 font-semibold uppercase">Rend.</div>
                    </div>
                </div>

                {cleanCed && (
                    <button
                        type="button"
                        onClick={handleOpenTechSheet}
                        title="Ver Ficha Técnica Oficial en TOPSPIN"
                        className="px-2 py-1 bg-red-50 dark:bg-red-500/10 hover:bg-red-500 hover:text-white text-red-600 dark:text-red-400 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1 border border-red-200 dark:border-red-500/20 shrink-0"
                    >
                        <span>Ficha</span>
                        <span>↗</span>
                    </button>
                )}
            </div>
        </div>
    );
}

export default PlayerCard;
