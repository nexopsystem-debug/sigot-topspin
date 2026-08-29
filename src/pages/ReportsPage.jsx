import React from 'react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

export function ReportsPage() {
    return (
        <div className="space-y-6 animate-fade-in font-sans">
            {/* Header */}
            <div className="border-b border-slate-200/80 pb-4">
                <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Reportes y Estadísticas</h1>
                <p className="text-xs text-slate-500">Genera reportes de torneos y exporta la información oficial de la liga.</p>
            </div>

            {/* Placeholder */}
            <div className="bg-white border border-slate-200 text-center py-12 rounded-xl shadow-xs">
                <div className="text-5xl mb-3">📊</div>
                <h3 className="text-lg font-bold text-slate-700 mb-1">Módulo de Reportes</h3>
                <p className="text-xs text-slate-400 mb-5 leading-relaxed max-w-sm mx-auto">
                    Próximamente: Exportación oficial a formato PDF para la Federación, historial de ELO y gráficas de rendimiento.
                </p>
                <Button variant="primary" disabled className="py-2 px-3 text-xs font-semibold">
                    Generar Reporte PDF
                </Button>
            </div>

            {/* Features Preview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-xs">
                    <div className="text-3xl mb-3">📄</div>
                    <h3 className="text-sm font-bold text-slate-700 mb-1">Planilla Oficial</h3>
                    <p className="text-xs text-slate-500 leading-relaxed">
                        Ficha técnica imprimible con el bracket oficial de llaves y firmas de los árbitros.
                    </p>
                </div>

                <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-xs">
                    <div className="text-3xl mb-3">📈</div>
                    <h3 className="text-sm font-bold text-slate-700 mb-1">Rendimiento</h3>
                    <p className="text-xs text-slate-500 leading-relaxed">
                        Análisis comparativo de victorias, efectividad de saques e historial de duelos directos.
                    </p>
                </div>

                <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-xs">
                    <div className="text-3xl mb-3">🏆</div>
                    <h3 className="text-sm font-bold text-slate-700 mb-1">Cuadro de Honor</h3>
                    <p className="text-xs text-slate-500 leading-relaxed">
                        Generación automática del podio olímpico nacional y reportes acumulados de ELO.
                    </p>
                </div>
            </div>
        </div>
    );
}

export default ReportsPage;
