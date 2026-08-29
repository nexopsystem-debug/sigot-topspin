# SIGOT v2.0 🏓

**Sistema Integral de Gestión y Organización de Torneos de Tenis de Mesa**

![SIGOT Logo](https://img.shields.io/badge/SIGOT-v2.0-C1272D?style=for-the-badge)
![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite)
![Tailwind](https://img.shields.io/badge/Tailwind-3.4-38B2AC?style=for-the-badge&logo=tailwind-css)

## 🎯 Descripción

SIGOT v2.0 es una aplicación web moderna para la gestión profesional de torneos de Tenis de Mesa bajo reglamento ITTF. Incluye gamificación con tarjetas estilo FUT, sistema de rating ELO, gestión remota de jueces y modo de visualización para audiencias.

## ✨ Características Principales

### 🎮 Gamificación
- **Tarjetas FUT de Jugadores** con diseño premium y glassmorphism
- **Sistema ELO** con cálculo automático (K-factor: 30)
- Estadísticas detalladas: Victorias, Derrotas, Winrate
- Colores personalizados por club

### 🏆 Gestión de Torneos
- Creación y configuración de torneos
- **Algoritmo de Protección de Clubes** para generación de grupos
- Sistema round-robin para fase de grupos
- Generación de brackets de eliminación
- **Payment Gate**: Validación de pagos antes de sorteos

### 📱 Interfaz de Juez Móvil
- Acceso mediante código QR único
- Botones grandes optimizados para móviles
- Scoring en tiempo real
- Detección automática de fin de set
- Historial de sets

### 📺 Modo TV (Proyección)
- Pantalla completa sin controles
- Tipografía 200% más grande
- Auto-scroll para brackets grandes
- Actualización en tiempo real

### 🎨 Diseño Premium
- **Modo oscuro** con tema personalizado (#121212)
- **Glassmorphism** en tarjetas y modales
- Animaciones suaves y transiciones
- Responsive design para todos los dispositivos

## 🚀 Inicio Rápido

### Requisitos Previos
- Node.js 18+ 
- npm o yarn

### Instalación

```bash
# Clonar el repositorio (si aplica)
git clone <repository-url>

# Navegar al directorio
cd Sistema-SIGOT

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev
```

La aplicación estará disponible en: **http://localhost:3000/**

### Comandos Disponibles

```bash
npm run dev          # Servidor de desarrollo
npm run build        # Build de producción
npm run preview      # Preview del build
npm run test         # Ejecutar tests
```

## 📁 Estructura del Proyecto

```
src/
├── components/          # Componentes React
│   ├── ui/             # Componentes UI reutilizables
│   ├── Layout.jsx      # Layout principal
│   ├── PlayerCard.jsx  # Tarjeta FUT de jugador
│   └── PlayerForm.jsx  # Formulario de jugadores
├── pages/              # Páginas de la aplicación
│   ├── HomePage.jsx
│   ├── PlayersPage.jsx
│   ├── TournamentsPage.jsx
│   ├── TournamentDetailPage.jsx
│   ├── JudgePage.jsx
│   ├── TVModePage.jsx
│   └── ReportsPage.jsx
├── services/           # Lógica de negocio
│   ├── eloService.js
│   ├── storageService.js
│   └── tournamentService.js
├── models/             # Modelos de datos
│   ├── Player.js
│   ├── Match.js
│   └── Tournament.js
├── hooks/              # Custom React Hooks
│   ├── useLocalStorage.js
│   └── useTournament.js
├── utils/              # Utilidades
│   └── validators.js
└── constants/          # Constantes
    └── colors.js
```

## 🎨 Paleta de Colores

| Color | Hex | Uso |
|-------|-----|-----|
| SIGOT Red | `#C1272D` | Primario |
| SIGOT Red Light | `#ED1C24` | Acentos |
| Turquoise | `#00A99D` | Secundario |
| Blue | `#29ABE2` | Secundario |
| Dark BG | `#121212` | Fondo |
| Dark Card | `#1E1E1E` | Tarjetas |

## 📊 Modelos de Datos

### Player
```javascript
{
  id_nacional: "V-12345678",
  nombre: "Juan",
  apellido: "Pérez",
  club: "Navas TT",
  club_colors: ["#C1272D", "#ED1C24"],
  elo: 1200,
  victorias: 0,
  derrotas: 0
}
```

### Match
```javascript
{
  match_id: "G1-M3",
  jugador_A: "V-12345678",
  jugador_B: "V-87654321",
  sets_A: 3,
  sets_B: 1,
  puntos_set: [[11,9], [11,5], [8,11], [11,2]],
  estado: "finalizado"
}
```

### Tournament
```javascript
{
  id: "torneo_abc123",
  nombre: "Campeonato Nacional 2024",
  fecha_inicio: "2024-01-15",
  fecha_fin: "2024-01-17",
  jugadores_inscritos: [...],
  grupos: [...],
  matches: [...]
}
```

## 🔧 Tecnologías

- **Frontend:** React 18, Vite 6
- **Estilos:** Tailwind CSS 3.4
- **Routing:** React Router DOM 6
- **Persistencia:** LocalStorage (preparado para Google Sheets API)
- **QR Codes:** qrcode library
- **PDF:** jspdf
- **Gráficas:** Chart.js + react-chartjs-2

## 🎯 Funcionalidades Implementadas

- ✅ Gestión completa de jugadores con validación V-E
- ✅ Sistema de rating ELO automático
- ✅ Tarjetas FUT con glassmorphism
- ✅ Creación y gestión de torneos
- ✅ Algoritmo de protección de clubes
- ✅ Payment gate para validación de pagos
- ✅ Generación de grupos round-robin
- ✅ Interfaz de juez móvil con QR
- ✅ Modo TV para proyección
- ✅ Sistema W.O. (Walkover)
- ✅ Persistencia con LocalStorage

## 🚧 Próximas Funcionalidades

- [ ] Integración con Google Sheets API
- [ ] Generación de reportes PDF completos
- [ ] Visualización avanzada de brackets
- [ ] Estadísticas con gráficas Chart.js
- [ ] Animaciones de podio y premiación
- [ ] Sistema de autenticación

## 📝 Validaciones Implementadas

### Cédula Venezolana (V-E)
- Formato: V-12345678 o E-12345678
- Validación de tipo (V/E)
- Longitud: 6-9 dígitos
- Detección de duplicados

### Payment Gate
- Verifica que TODOS los jugadores tengan pago confirmado
- Bloquea generación de grupos si hay pendientes
- Alertas visuales de estado

## 🎮 Uso

### 1. Registrar Jugadores
1. Ir a **Jugadores**
2. Click en **Agregar Jugador**
3. Completar formulario con validación V-E
4. Seleccionar colores del club
5. Guardar

### 2. Crear Torneo
1. Ir a **Torneos**
2. Click en **Crear Torneo**
3. Ingresar nombre y fechas
4. Inscribir jugadores
5. Confirmar pagos

### 3. Generar Grupos
1. Verificar que todos los pagos estén confirmados
2. Click en **Generar Grupos**
3. El sistema distribuye jugadores con protección de clubes
4. Se crean partidos round-robin automáticamente

### 4. Gestionar Partidos
- **Asignar Juez:** Click en QR para generar código
- **W.O.:** Declarar walkover con un click
- **Scoring:** Juez accede mediante QR y registra puntos

### 5. Modo TV
1. Click en **📺 Modo TV** en el header
2. Proyectar en pantalla grande
3. Visualización automática de partidos en curso

## 🤝 Contribución

Este proyecto fue desarrollado como un sistema integral para la gestión de torneos de Tenis de Mesa. Para contribuciones o mejoras, contactar al equipo de desarrollo.

## 📄 Licencia

Proyecto privado - SIGOT v2.0

## 👥 Créditos

Desarrollado con ❤️ para la comunidad de Tenis de Mesa

---

**SIGOT v2.0** - Sistema Integral de Gestión y Organización de Torneos
