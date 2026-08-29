import React from 'react';

/**
 * Componente PlayerCard minimalista de estilo SaaS/Deportivo Premium.
 * Tarjeta compacta, limpia, con integración directa a la ficha técnica oficial de TOPSPIN.
 */
export function PlayerCard({ player, onClick, className = '' }) {
    if (!player) return null;

    const {
        nombre,
        apellido,
        nombreCompleto,
        club = 'TOPSPIN Academy & Club',
        ranking = 1200,
        victorias = 0,
        derrotas = 0,
        foto_url,
        categoria = 'Primera Categoría',
        id_nacional = '',
        cedula = '',
        specs = {}
    } = player;

    const displayName = nombreCompleto || `${nombre} ${apellido}`.trim();
    const cleanCed = cedula || (id_nacional.replace(/[^0-9]/g, ''));
    const total = victorias + derrotas;
    const winrate = total > 0 ? ((victorias / total) * 100).toFixed(0) : 0;
    const isTopspin = club.toLowerCase().includes('topspin');

    const handleOpenTechSheet = (e) => {
        e.stopPropagation();
        if (cleanCed) {
            window.open(`https://topspinacademyclub.nexopsystem.com/jugador?id=${cleanCed}`, '_blank');
        }
    };

    return (
        <div
            className={`w-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 hover:border-red-500 dark:hover:border-red-500 hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col justify-between h-64 relative group ${className}`}
            onClick={onClick}
        >
            {/* Header / Badge de Rating & ID */}
            <div className="flex justify-between items-center mb-2">
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md px-2 py-0.5 font-mono">
                    {id_nacional || `V-${cleanCed}`}
                </span>
                <span className={`text-xs font-black px-2 py-0.5 rounded-md font-display ${
                    isTopspin 
                        ? 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20' 
                        : 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20'
                }`}>
                    {ranking} PTS
                </span>
            </div>

            {/* Avatar & Nombre */}
            <div className="flex items-center gap-3 my-1">
                <div className={`w-13 h-13 rounded-2xl overflow-hidden border-2 ${isTopspin ? 'border-red-500/40' : 'border-slate-200 dark:border-slate-700'} bg-slate-100 dark:bg-slate-800 flex-shrink-0 flex items-center justify-center relative shadow-sm`}>
                    {foto_url ? (
                        <img
                            src={foto_url}
                            alt={displayName}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                                e.target.style.display = 'none';
                                e.target.nextSibling.style.display = 'flex';
                            }}
                        />
                    ) : null}
                    <div className="hidden w-full h-full items-center justify-center font-bold text-base text-slate-400 uppercase">
                        {nombre ? nombre[0] : '🏓'}
                    </div>
                </div>
                <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-black text-slate-900 dark:text-white tracking-tight leading-tight truncate">
                        {displayName}
                    </h3>
                    <span className={`text-[10px] font-bold uppercase tracking-wider truncate block mt-0.5 ${isTopspin ? 'text-red-500 font-extrabold' : 'text-slate-500 dark:text-slate-400'}`}>
                        {club}
                    </span>
                    <span className="text-[9px] text-slate-400 block truncate">
                        {categoria}
                    </span>
                </div>
            </div>

            {/* Specs quick tags if available */}
            {specs && (specs.blade || specs.forehand) ? (
                <div className="text-[9px] text-slate-400 dark:text-slate-500 truncate bg-slate-50 dark:bg-slate-850 px-2 py-1 rounded-lg flex items-center gap-1 my-1">
                    <span className="text-amber-500 font-bold">🏓</span>
                    <span className="truncate">{specs.blade || 'Madero ITTF'} • {specs.forehand || 'Goma'}</span>
                </div>
            ) : null}

            {/* Divider */}
            <div className="border-t border-slate-100 dark:border-slate-800 my-1"></div>

            {/* Stats en formato compacto + Botón Ficha Técnica */}
            <div className="flex items-center justify-between pt-1">
                <div className="grid grid-cols-3 gap-2 text-center">
                    <div>
                        <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400">{victorias}</div>
                        <div className="text-[8px] text-slate-400 font-semibold uppercase">Vict.</div>
                    </div>
                    <div>
                        <div className="text-xs font-bold text-slate-500">{derrotas}</div>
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
                        className="px-2 py-1 bg-red-50 dark:bg-red-500/10 hover:bg-red-500 hover:text-white text-red-600 dark:text-red-400 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1 border border-red-200 dark:border-red-500/20"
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
