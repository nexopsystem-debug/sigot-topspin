import React from 'react';

/**
 * Página de modo TV (proyección)
 * Pantalla completa sin controles, tipografía grande, auto-scroll
 */
export function TVModePage() {
    // Por ahora una versión simple, se expandirá con datos reales
    return (
        <div className="min-h-screen bg-dark-bg text-white p-8">
            {/* Header */}
            <div className="text-center mb-12 animate-fade-in">
                <h1 className="text-7xl font-black mb-4 text-shadow gradient-sigot bg-clip-text text-transparent" style={{
                    backgroundImage: 'linear-gradient(135deg, #C1272D 0%, #ED1C24 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                }}>
                    SIGOT v2.0
                </h1>
                <p className="text-3xl text-gray-300">Sistema Integral de Gestión de Torneos</p>
            </div>

            {/* Placeholder Content */}
            <div className="max-w-7xl mx-auto">
                <div className="glass p-12 rounded-3xl text-center">
                    <div className="text-8xl mb-6">📺</div>
                    <h2 className="text-5xl font-bold mb-4">Modo TV Activado</h2>
                    <p className="text-2xl text-gray-400">
                        Selecciona un torneo activo para mostrar los partidos en curso
                    </p>
                </div>
            </div>

            {/* Footer */}
            <div className="fixed bottom-8 left-0 right-0 text-center">
                <p className="text-gray-500 text-xl">
                    Presiona ESC para salir del modo TV
                </p>
            </div>
        </div>
    );
}

export default TVModePage;
