/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                sigot: {
                    red: '#2563EB', // Mapeado a Azul Cobalto para mantener compatibilidad
                    'red-light': '#60A5FA',
                    turquoise: '#06B6D4', // Cian Acuarela
                    blue: '#2563EB',
                },
                dark: {
                    bg: '#F8FAFC',
                    card: '#FFFFFF',
                    border: '#E2E8F0',
                },
                status: {
                    paid: '#10B981',
                    pending: '#EF4444',
                    active: '#3B82F6',
                    completed: '#6B7280',
                },
            },
            fontFamily: {
                sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
                display: ['Space Grotesk', 'sans-serif'],
            },
            animation: {
                'fade-in': 'fadeIn 0.3s ease-in-out',
                'slide-up': 'slideUp 0.4s ease-out',
                'scale-in': 'scaleIn 0.3s ease-out',
                'float': 'float 3s ease-in-out infinite',
                'pulse-glow': 'pulseGlow 2s infinite ease-in-out',
                'pop-in': 'popIn 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
                'score-change': 'scoreBounce 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
            },
            keyframes: {
                fadeIn: {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
                slideUp: {
                    '0%': { transform: 'translateY(20px)', opacity: '0' },
                    '100%': { transform: 'translateY(0)', opacity: '1' },
                },
                scaleIn: {
                    '0%': { transform: 'scale(0.95)', opacity: '0' },
                    '100%': { transform: 'scale(1)', opacity: '1' },
                },
                float: {
                    '0%, 100%': { transform: 'translateY(0px)' },
                    '50%': { transform: 'translateY(-8px)' },
                },
                pulseGlow: {
                    '0%, 100%': { opacity: '0.6', boxShadow: '0 0 8px rgba(6, 182, 212, 0.3)' },
                    '50%': { opacity: '1', boxShadow: '0 0 16px rgba(6, 182, 212, 0.6)' },
                },
                popIn: {
                    '0%': { transform: 'scale(0.8)', opacity: '0' },
                    '100%': { transform: 'scale(1)', opacity: '1' },
                },
                scoreBounce: {
                    '0%': { transform: 'scale(0.6)', opacity: '0.5' },
                    '50%': { transform: 'scale(1.25)' },
                    '100%': { transform: 'scale(1)', opacity: '1' },
                },
            },
            backdropBlur: {
                xs: '2px',
            },
        },
    },
    plugins: [],
}
