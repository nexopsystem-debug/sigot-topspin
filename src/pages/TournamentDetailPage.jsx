import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { STORAGE_KEYS } from '../services/storageService';
import { generateGroupsWithClubProtection, generateSingleRoundRobinGroup, assignTablesWithRotation, intercalateMatches, updateStandings } from '../services/groupService';
import { generateSeeding, generateBracket, updateBracket } from '../services/bracketService';
import { fillAllGroupMatches } from '../services/testDataService';
import { validatePaymentStatus } from '../utils/validators';
import { generateMockPlayers, parseCSV, parseGoogleFormsData } from '../utils/dataImport';
import { Player } from '../models/Player';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { useToast } from '../contexts/ToastContext';
import GroupsDisplay from '../components/GroupsDisplay';
import BracketVisualization from '../components/BracketVisualization';
import MatchScoreInput from '../components/MatchScoreInput';
import QRCode from 'qrcode';
import html2canvas from 'html2canvas';

/**
 * Página de detalles del torneo
 * Dashboard del organizador con gestión completa
 */
export function TournamentDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { addToast } = useToast();
    
    const [tournaments, setTournaments] = useLocalStorage(STORAGE_KEYS.TOURNAMENTS, []);
    const [players, setPlayers] = useLocalStorage(STORAGE_KEYS.PLAYERS, []);
    const [showRegisterModal, setShowRegisterModal] = useState(false);
    const [showQRModal, setShowQRModal] = useState(false);
    const [selectedMatch, setSelectedMatch] = useState(null);
    const [qrCodeUrl, setQrCodeUrl] = useState('');
    const [showImportModal, setShowImportModal] = useState(false);
    const [importType, setImportType] = useState(null);
    const [importData, setImportData] = useState('');

    // Estados para el formulario dinámico de Inscripción de Jugadores
    const [searchID, setSearchID] = useState('');
    const [selectedFoundPlayer, setSelectedFoundPlayer] = useState(null);
    const [formNombre, setFormNombre] = useState('');
    const [formApellido, setFormApellido] = useState('');
    const [formIDNacional, setFormIDNacional] = useState('');
    const [formFechaNacimiento, setFormFechaNacimiento] = useState('');
    const [formEdad, setFormEdad] = useState('');
    const [formTelefono, setFormTelefono] = useState('');
    const [formInstagram, setFormInstagram] = useState('');
    const [formClub, setFormClub] = useState('');
    const [customClub, setCustomClub] = useState('');
    const [showCustomClubInput, setShowCustomClubInput] = useState(false);
    const [formFoto, setFormFoto] = useState('');
    const [formGenero, setFormGenero] = useState('Masculino');
    const [isPreExistingPlayer, setIsPreExistingPlayer] = useState(false);

    const resetInscriptionForm = () => {
        setSearchID('');
        setSelectedFoundPlayer(null);
        setFormNombre('');
        setFormApellido('');
        setFormIDNacional('');
        setFormFechaNacimiento('');
        setFormEdad('');
        setFormTelefono('');
        setFormInstagram('');
        setFormClub('');
        setCustomClub('');
        setShowCustomClubInput(false);
        setFormFoto('');
        setIsPreExistingPlayer(false);
        
        // Asignar género por defecto del torneo
        if (tournament?.genero && tournament.genero !== 'Libre') {
            setFormGenero(tournament.genero);
        } else {
            setFormGenero('Masculino');
        }
    };

    // Formatear Cédula de Identidad de Venezuela (entre 7 y 8 dígitos: #.###.### o ##.###.###)
    const formatCedula = (val) => {
        const clean = val.replace(/\D/g, '').slice(0, 8);
        if (clean.length <= 3) return clean;
        if (clean.length <= 6) return `${clean.slice(0, -3)}.${clean.slice(-3)}`;
        return `${clean.slice(0, -6)}.${clean.slice(-6, -3)}.${clean.slice(-3)}`;
    };

    // Formatear Teléfono de Venezuela (11 dígitos: +58###-###-##-##)
    const formatPhone = (val) => {
        let clean = val.replace(/\D/g, '');
        if (clean.startsWith('58')) {
            clean = clean.slice(2);
        }
        if (clean.startsWith('0')) {
            clean = clean.slice(1);
        }
        clean = clean.slice(0, 10);
        
        if (clean.length === 0) return '';
        
        let formatted = '+58';
        const part1 = clean.slice(0, 3);
        const part2 = clean.slice(3, 6);
        const part3 = clean.slice(6, 8);
        const part4 = clean.slice(8, 10);
        
        if (part1) formatted += part1;
        if (part2) formatted += `-${part2}`;
        if (part3) formatted += `-${part3}`;
        if (part4) formatted += `-${part4}`;
        
        return formatted;
    };

    // Calcular edad en base a fecha de nacimiento
    const calculateAge = (birthDateString) => {
        if (!birthDateString) return '';
        const today = new Date();
        const birthDate = new Date(birthDateString);
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age >= 0 ? age : '';
    };

    const [confirmConfig, setConfirmConfig] = useState({
        isOpen: false,
        title: '',
        message: '',
        onConfirm: () => {},
        onCancel: () => {},
        confirmText: 'Confirmar',
        cancelText: 'Cancelar'
    });

    const showConfirm = (title, message, onConfirm, onCancel = null) => {
        setConfirmConfig({
            isOpen: true,
            title,
            message,
            onConfirm: () => {
                onConfirm();
                setConfirmConfig(prev => ({ ...prev, isOpen: false }));
            },
            onCancel: () => {
                if (onCancel) onCancel();
                setConfirmConfig(prev => ({ ...prev, isOpen: false }));
            },
            confirmText: 'Aceptar',
            cancelText: 'Cancelar'
        });
    };

    const tournament = tournaments.find(t => t.id === id);

    if (!tournament) {
        return (
            <div className="text-center py-12">
                <h2 className="text-2xl font-bold text-white mb-4">Torneo no encontrado</h2>
                <Button onClick={() => navigate('/tournaments')}>
                    Volver a Torneos
                </Button>
            </div>
        );
    }

    const updateTournament = (updates) => {
        setTournaments(tournaments.map(t =>
            t.id === id ? { ...t, ...updates } : t
        ));
    };

    // Exportar el bracket o el podio a formato de imagen 1920x1920 (Instagram 1:1)
    const exportToInstagram = async (type) => {
        addToast('🎨 Generando imagen cuadrada (1920x1920) para Instagram...', 'info');

        try {
            // 1. Crear el contenedor temporal de 1920x1920
            const tempDiv = document.createElement('div');
            tempDiv.style.position = 'absolute';
            tempDiv.style.left = '-9999px';
            tempDiv.style.top = '-9999px';
            tempDiv.style.width = '1920px';
            tempDiv.style.height = '1920px';
            tempDiv.style.display = 'flex';
            tempDiv.style.flexDirection = 'column';
            tempDiv.style.alignItems = 'center';
            tempDiv.style.justifyContent = 'space-between';
            tempDiv.style.padding = '80px';
            // Fondo degradado deportivo premium oscuro estilo SIGOT Glassmorphism
            tempDiv.style.background = 'radial-gradient(circle at center, #0f172a 0%, #030712 100%)';
            tempDiv.style.color = '#f8fafc';
            tempDiv.style.fontFamily = 'system-ui, -apple-system, sans-serif';

            // 2. Crear cabecera premium del Torneo
            const header = document.createElement('div');
            header.style.textAlign = 'center';
            header.style.width = '100%';
            header.innerHTML = `
                <div style="font-size: 16px; font-weight: 850; color: #3b82f6; text-transform: uppercase; letter-spacing: 6px; margin-bottom: 12px;">SIGOT v2.0</div>
                <h1 style="font-size: 52px; font-weight: 900; margin: 0; background: linear-gradient(to right, #3b82f6, #06b6d4, #10b981); -webkit-background-clip: text; -webkit-text-fill-color: transparent; letter-spacing: -1px;">${tournament.nombre}</h1>
                <div style="font-size: 20px; font-weight: 600; color: #94a3b8; margin-top: 10px; text-transform: uppercase; letter-spacing: 2px;">
                    ${type === 'bracket' ? 'Fase de Eliminación Directa' : 'Podio de Ganadores Oficial'}
                </div>
                <div style="width: 200px; height: 3px; background: linear-gradient(to right, transparent, #3b82f6, #10b981, transparent); margin: 24px auto 0 auto;"></div>
            `;
            tempDiv.appendChild(header);

            // 3. Crear el contenedor central de contenido
            const contentContainer = document.createElement('div');
            contentContainer.style.display = 'flex';
            contentContainer.style.alignItems = 'center';
            contentContainer.style.justifyContent = 'center';
            contentContainer.style.width = '100%';
            contentContainer.style.height = '1200px';
            contentContainer.style.overflow = 'hidden';
            
            if (type === 'bracket') {
                // Clonar la visualización del bracket (buscando el contenedor de scroll)
                const bracketEl = document.querySelector('.overflow-x-auto > div');
                if (!bracketEl) {
                    addToast('❌ No se encontró el elemento del bracket para exportar', 'error');
                    return;
                }
                const clonedBracket = bracketEl.cloneNode(true);
                // Estilizar el clon para que se vea premium sobre fondo oscuro
                clonedBracket.style.background = 'transparent';
                clonedBracket.style.padding = '40px';
                
                // Asegurarse de que no haya scrollbars en la exportación y centrarlo
                clonedBracket.style.overflow = 'visible';
                clonedBracket.style.minWidth = 'auto';

                // Escalar el bracket clonado para que llene el lienzo de forma elegante
                const scaleVal = tournament.bracket?.rondas?.length === 4 ? 1.05 : 1.35;
                clonedBracket.style.transform = `scale(${scaleVal})`;
                clonedBracket.style.transformOrigin = 'center center';
                
                contentContainer.appendChild(clonedBracket);
            } else {
                // Clonar el podio
                const podiumEl = document.querySelector('.max-w-2xl');
                if (!podiumEl) {
                    addToast('❌ No se encontró el podio de campeones para exportar', 'error');
                    return;
                }
                const clonedPodium = podiumEl.cloneNode(true);
                clonedPodium.style.background = 'rgba(15, 23, 42, 0.4)';
                clonedPodium.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                clonedPodium.style.width = '700px';
                // Hacerlo gigante para la foto de Instagram
                clonedPodium.style.transform = 'scale(1.85)';
                clonedPodium.style.transformOrigin = 'center center';

                // Remover partículas flotantes que puedan renderizarse mal en estático
                const sparkles = clonedPodium.querySelector('.pointer-events-none');
                if (sparkles) sparkles.remove();

                contentContainer.appendChild(clonedPodium);
            }
            tempDiv.appendChild(contentContainer);

            // 4. Crear pie de página de la federación
            const footer = document.createElement('div');
            footer.style.textAlign = 'center';
            footer.style.width = '100%';
            footer.innerHTML = `
                <div style="font-size: 14px; font-weight: 500; color: #475569; letter-spacing: 4px; text-transform: uppercase;">Generado en SIGOT v2.0 - Copa del Mundo style</div>
                <div style="font-size: 11px; font-weight: 600; color: #334155; margin-top: 6px;">© 2026 SIGOT. Todos los derechos reservados.</div>
            `;
            tempDiv.appendChild(footer);

            // 5. Agregar al body temporalmente y capturar
            document.body.appendChild(tempDiv);
            
            // Forzar las imágenes de html2canvas a usar crossOrigin
            const canvas = await html2canvas(tempDiv, {
                width: 1920,
                height: 1920,
                scale: 1, // Resolución exacta 1920x1920
                backgroundColor: '#030712',
                useCORS: true,
                allowTaint: true,
                logging: false
            });

            // 6. Descargar el archivo
            const dataUrl = canvas.toDataURL('image/png');
            const link = document.createElement('a');
            link.download = `${tournament.nombre.toLowerCase().replace(/\s+/g, '-')}-${type}-instagram.png`;
            link.href = dataUrl;
            link.click();

            // 7. Limpiar
            document.body.removeChild(tempDiv);
            addToast('✨ Imagen descargada exitosamente en formato 1920x1920', 'success');
        } catch (error) {
            console.error('Error al exportar a Instagram:', error);
            addToast('❌ Error generando la imagen para redes sociales', 'error');
        }
    };

    // Obtener la configuración de sets específica para la fase de un partido del bracket
    const getMatchConfig = (match) => {
        const globalConfig = tournament.configuracion || {
            total_sets: 3,
            sets_para_ganar: 2,
            puntos_por_set: 11,
            diferencia_minima: 2
        };
        
        if (!globalConfig.sets_por_fase) {
            return globalConfig;
        }

        const round = match.round;
        let faseConfig = null;

        if (round === 'octavos') {
            faseConfig = globalConfig.sets_por_fase.octavos;
        } else if (round === 'cuartos') {
            faseConfig = globalConfig.sets_por_fase.cuartos || globalConfig.sets_por_fase.octavos;
        } else if (round === 'semifinales' || round === 'semifinal') {
            faseConfig = globalConfig.sets_por_fase.semifinal;
        } else if (round === 'final' || round === 'tercerPuesto') {
            faseConfig = globalConfig.sets_por_fase.final;
        }

        if (faseConfig && faseConfig.total_sets) {
            return {
                ...globalConfig,
                total_sets: faseConfig.total_sets,
                sets_para_ganar: faseConfig.sets_para_ganar
            };
        }

        return globalConfig;
    };

    // Obtener la configuración de sets específica para la fase de grupos
    const getGroupsMatchConfig = () => {
        const globalConfig = tournament.configuracion || {
            total_sets: 3,
            sets_para_ganar: 2,
            puntos_por_set: 11,
            diferencia_minima: 2
        };
        
        const gruposConfig = globalConfig.sets_por_fase?.grupos;
        if (gruposConfig && gruposConfig.total_sets) {
            return {
                ...globalConfig,
                total_sets: gruposConfig.total_sets,
                sets_para_ganar: gruposConfig.sets_para_ganar
            };
        }
        return globalConfig;
    };

    // Migración automática de brackets de estructura estática antigua a estructura dinámica universal (con IDs únicos no colisionados)
    useEffect(() => {
        if (tournament && tournament.bracket && !tournament.bracket.rondas) {
            const oldBracket = tournament.bracket;
            
            try {
                let newBracket = null;

                // Caso A: Bracket antiguo de 16 jugadores (Octavos con 8 partidos)
                if (oldBracket.cuartos && oldBracket.cuartos.length === 8) {
                    const octavosMatches = oldBracket.cuartos.map((m, idx) => ({
                        ...m,
                        match_id: `OCT${idx + 1}`,
                        round: 'octavos',
                        position: idx + 1
                    }));

                    const cuartosMatches = (oldBracket.semifinales || []).map((m, idx) => ({
                        ...m,
                        match_id: `QF${idx + 1}`,
                        round: 'cuartos',
                        position: idx + 1
                    }));

                    const semifinalesMatches = [
                        {
                            match_id: 'SF1',
                            round: 'semifinales',
                            position: 1,
                            jugador_A: null,
                            jugador_B: null,
                            seed_A: null,
                            seed_B: null,
                            estado: 'pendiente',
                            sets_A: [],
                            sets_B: [],
                            ganador: null
                        },
                        {
                            match_id: 'SF2',
                            round: 'semifinales',
                            position: 2,
                            jugador_A: null,
                            jugador_B: null,
                            seed_A: null,
                            seed_B: null,
                            estado: 'pendiente',
                            sets_A: [],
                            sets_B: [],
                            ganador: null
                        }
                    ];

                    // Propagar ganadores de Cuartos a Semifinales
                    cuartosMatches.forEach(match => {
                        if (match.estado === 'finalizado' && match.ganador) {
                            const destPosition = Math.floor((match.position - 1) / 2);
                            const isPlayerA = (match.position % 2 === 1);
                            const destMatch = semifinalesMatches[destPosition];
                            if (destMatch) {
                                if (isPlayerA) destMatch.jugador_A = match.ganador;
                                else destMatch.jugador_B = match.ganador;
                            }
                        }
                    });

                    const finalMatch = {
                        match_id: 'FINAL',
                        round: 'final',
                        position: 1,
                        jugador_A: null,
                        jugador_B: null,
                        seed_A: null,
                        seed_B: null,
                        estado: 'pendiente',
                        sets_A: [],
                        sets_B: [],
                        ganador: null
                    };

                    // Propagar ganadores de Semifinales a la Final
                    semifinalesMatches.forEach(match => {
                        if (match.estado === 'finalizado' && match.ganador) {
                            if (match.position === 1) finalMatch.jugador_A = match.ganador;
                            else finalMatch.jugador_B = match.ganador;
                        }
                    });

                    newBracket = {
                        rondas: [
                            { name: 'Octavos de Final', round_key: 'octavos', matches: octavosMatches },
                            { name: 'Cuartos de Final', round_key: 'cuartos', matches: cuartosMatches },
                            { name: 'Semifinales', round_key: 'semifinales', matches: semifinalesMatches },
                            { name: 'Final', round_key: 'final', matches: [finalMatch] }
                        ],
                        tercerPuesto: oldBracket.tercerPuesto || {
                            match_id: '3RD',
                            round: 'tercerPuesto',
                            jugador_A: null,
                            jugador_B: null,
                            estado: 'pendiente',
                            sets_A: [],
                            sets_B: [],
                            ganador: null
                        },
                        campeon: oldBracket.campeon || null,
                        subcampeon: oldBracket.subcampeon || null,
                        tercero: oldBracket.tercero || null
                    };
                }
                // Caso B: Bracket antiguo de 8 jugadores o menos (Cuartos con 4 partidos)
                else if (oldBracket.cuartos && oldBracket.cuartos.length === 4) {
                    const cuartosMatches = oldBracket.cuartos.map((m, idx) => ({
                        ...m,
                        match_id: `QF${idx + 1}`,
                        round: 'cuartos',
                        position: idx + 1
                    }));
                    const semifinalesMatches = (oldBracket.semifinales || []).map((m, idx) => ({
                        ...m,
                        match_id: `SF${idx + 1}`,
                        round: 'semifinales',
                        position: idx + 1
                    }));
                    const finalMatches = (oldBracket.final || []).map(m => ({
                        ...m,
                        match_id: 'FINAL',
                        round: 'final',
                        position: 1
                    }));

                    newBracket = {
                        rondas: [
                            { name: 'Cuartos de Final', round_key: 'cuartos', matches: cuartosMatches },
                            { name: 'Semifinales', round_key: 'semifinales', matches: semifinalesMatches },
                            { name: 'Final', round_key: 'final', matches: finalMatches }
                        ],
                        tercerPuesto: oldBracket.tercerPuesto || {
                            match_id: '3RD',
                            round: 'tercerPuesto',
                            jugador_A: null,
                            jugador_B: null,
                            estado: 'pendiente',
                            sets_A: [],
                            sets_B: [],
                            ganador: null
                        },
                        campeon: oldBracket.campeon || null,
                        subcampeon: oldBracket.subcampeon || null,
                        tercero: oldBracket.tercero || null
                    };
                }

                if (newBracket) {
                    updateTournament({ bracket: newBracket });
                    console.log('Bracket antiguo migrado a rondas dinámicas exitosamente con IDs únicos.');
                }
            } catch (e) {
                console.error('Error migrando el bracket:', e);
            }
        } else if (tournament && tournament.bracket && tournament.bracket.rondas) {
            // Sanar brackets dinámicos ya migrados pero con IDs colisionados
            let hasChanges = false;
            const updatedRondas = tournament.bracket.rondas.map(ronda => {
                const updatedMatches = ronda.matches.map((match, idx) => {
                    let newMatchId = match.match_id;
                    
                    if (ronda.round_key === 'octavos' && !match.match_id.startsWith('OCT')) {
                        newMatchId = `OCT${idx + 1}`;
                        hasChanges = true;
                    } else if (ronda.round_key === 'cuartos' && !match.match_id.startsWith('QF')) {
                        newMatchId = `QF${idx + 1}`;
                        hasChanges = true;
                    } else if (ronda.round_key === 'semifinales' && !match.match_id.startsWith('SF')) {
                        newMatchId = `SF${idx + 1}`;
                        hasChanges = true;
                    }
                    
                    return newMatchId !== match.match_id ? { ...match, match_id: newMatchId } : match;
                });
                
                return { ...ronda, matches: updatedMatches };
            });

            if (hasChanges) {
                try {
                    const octavos = updatedRondas.find(r => r.round_key === 'octavos');
                    const cuartos = updatedRondas.find(r => r.round_key === 'cuartos');
                    const semifinales = updatedRondas.find(r => r.round_key === 'semifinales');
                    const final = updatedRondas.find(r => r.round_key === 'final');

                    // Reiniciar y recalcular las semifinales si estaban corruptas por la colisión
                    if (semifinales && cuartos) {
                        semifinales.matches.forEach(sfMatch => {
                            sfMatch.jugador_A = null;
                            sfMatch.jugador_B = null;
                        });

                        cuartos.matches.forEach(match => {
                            if (match.estado === 'finalizado' && match.ganador) {
                                const destPosition = Math.floor((match.position - 1) / 2);
                                const isPlayerA = (match.position % 2 === 1);
                                const destMatch = semifinales.matches[destPosition];
                                if (destMatch) {
                                    if (isPlayerA) destMatch.jugador_A = match.ganador;
                                    else destMatch.jugador_B = match.ganador;
                                }
                            }
                        });
                    }

                    // Recalcular la final si estaba corrupta
                    if (final && semifinales) {
                        final.matches.forEach(fMatch => {
                            fMatch.jugador_A = null;
                            fMatch.jugador_B = null;
                        });

                        semifinales.matches.forEach(match => {
                            if (match.estado === 'finalizado' && match.ganador) {
                                if (match.position === 1) final.matches[0].jugador_A = match.ganador;
                                else final.matches[0].jugador_B = match.ganador;
                            }
                        });
                    }

                    updateTournament({
                        bracket: {
                            ...tournament.bracket,
                            rondas: updatedRondas
                        }
                    });
                    console.log('Sanación de IDs colisionados completada y ganadores re-propagados.');
                } catch (e) {
                    console.error('Error al sanar los IDs colisionados:', e);
                }
            }
        }
    }, [tournament]);

    const registeredPlayers = tournament.jugadores_inscritos?.map(insc => {
        const player = players.find(p => p.id_nacional === insc.player_id);
        return player ? { ...player, payment_status: insc.payment_status } : null;
    }).filter(Boolean) || [];

    const handleRegisterPlayer = (playerId) => {
        const alreadyRegistered = tournament.jugadores_inscritos?.some(j => j.player_id === playerId);
        if (alreadyRegistered) {
            addToast('⚠️ Este jugador ya está inscrito en el torneo', 'warning');
            return;
        }

        updateTournament({
            jugadores_inscritos: [
                ...(tournament.jugadores_inscritos || []),
                { player_id: playerId, payment_status: false }
            ]
        });
    };

    const handleTogglePayment = (playerId) => {
        const updatedInscriptions = tournament.jugadores_inscritos.map(j =>
            j.player_id === playerId ? { ...j, payment_status: !j.payment_status } : j
        );
        updateTournament({ jugadores_inscritos: updatedInscriptions });
    };

    const handleImportPlayers = () => {
        try {
            let importedPlayers = [];

            if (importType === 'mock') {
                // Generar 32 jugadores ficticios
                importedPlayers = generateMockPlayers(32);
            } else if (importType === 'csv') {
                importedPlayers = parseCSV(importData);
            } else if (importType === 'google') {
                importedPlayers = parseGoogleFormsData(importData);
            }

            // Lógica anti-duplicados y auto-registro
            const newPlayers = [];
            const registeredPlayerIds = [];

            importedPlayers.forEach(importedPlayer => {
                const playerData = importedPlayer.toJSON ? importedPlayer.toJSON() : importedPlayer;
                const existingPlayer = players.find(p => p.id_nacional === playerData.id_nacional);

                if (existingPlayer) {
                    // Jugador ya existe, usar datos guardados
                    registeredPlayerIds.push(existingPlayer.id_nacional);
                } else {
                    // Jugador nuevo, crear perfil
                    const newPlayer = new Player(playerData);
                    newPlayers.push(newPlayer.toJSON());
                    registeredPlayerIds.push(newPlayer.id_nacional);
                }
            });

            // Guardar nuevos jugadores en el sistema
            if (newPlayers.length > 0) {
                setPlayers([...players, ...newPlayers]);
            }

            // Inscribir todos los jugadores al torneo (evitando duplicados)
            const currentInscriptions = tournament.jugadores_inscritos || [];
            const newInscriptions = registeredPlayerIds
                .filter(playerId => !currentInscriptions.some(insc => insc.player_id === playerId))
                .map(playerId => ({ player_id: playerId, payment_status: false }));

            updateTournament({
                jugadores_inscritos: [...currentInscriptions, ...newInscriptions]
            });

            addToast(`📥 Importación completada: ${newPlayers.length} nuevos, ${importedPlayers.length - newPlayers.length} existentes, ${newInscriptions.length} inscritos`, 'success');

            setShowImportModal(false);
            setImportData('');
        } catch (error) {
            addToast('❌ Error al importar: ' + error.message, 'error');
        }
    };

    const handleGenerateGroups = () => {
        // Validación básica de jugadores inscritos
        if (!tournament.jugadores_inscritos || tournament.jugadores_inscritos.length === 0) {
            addToast('❌ No hay jugadores inscritos en el torneo', 'error');
            return;
        }

        const isTodosContraTodos = tournament.modalidad === 'todos_contra_todos';
        const playersPerGroup = tournament.configuracion?.jugadores_por_grupo || 4;
        const minPlayers = isTodosContraTodos ? 3 : playersPerGroup;

        if (registeredPlayers.length < minPlayers) {
            addToast(`❌ Se necesitan al menos ${minPlayers} jugadores (actualmente hay ${registeredPlayers.length})`, 'error');
            return;
        }

        try {
            // Generar grupos
            let groups = [];
            if (isTodosContraTodos) {
                groups = generateSingleRoundRobinGroup(registeredPlayers);
            } else {
                groups = generateGroupsWithClubProtection(registeredPlayers, playersPerGroup);
            }

            // Asignar mesas con rotación
            const mesasDisponibles = tournament.configuracion?.mesas_disponibles || 4;
            let allMatches = assignTablesWithRotation(groups, mesasDisponibles);

            // Intercalar partidos si está habilitado
            if (tournament.configuracion?.intercalar_partidos ?? true) {
                allMatches = intercalateMatches(allMatches);
            }

            // Actualizar matches en grupos
            groups.forEach(group => {
                group.matches = allMatches.filter(m => m.group_id === group.id);
            });

            updateTournament({
                grupos: groups,
                matches: allMatches,
                estado: 'grupos'
            });

            if (isTodosContraTodos) {
                addToast(`✅ ¡Calendario de Liga generado exitosamente con ${registeredPlayers.length} jugadores!`, 'success');
            } else {
                addToast(`✅ ¡Grupos generados exitosamente! ${groups.length} grupo(s) con ${registeredPlayers.length} jugadores.`, 'success');
            }
        } catch (error) {
            console.error('Error al generar grupos:', error);
            addToast('❌ Error al generar grupos: ' + error.message, 'error');
        }
    };

    const handleFillTestResults = () => {
        if (!tournament.grupos || tournament.grupos.length === 0) {
            addToast('❌ No hay grupos generados', 'error');
            return;
        }

        showConfirm(
            'Llenar Resultados de Prueba',
            '⚠️ ¿Estás seguro de llenar todos los partidos con resultados aleatorios? Esto sobrescribirá cualquier resultado existente.',
            () => {
                try {
                    const config = tournament.configuracion || {
                        total_sets: 3,
                        sets_para_ganar: 2,
                        puntos_por_set: 11,
                        diferencia_minima: 2
                    };

                    // Llenar todos los partidos con resultados aleatorios
                    const updatedGroups = fillAllGroupMatches(tournament.grupos, config);

                    // Actualizar standings para cada grupo
                    updatedGroups.forEach(group => {
                        let standings = group.standings;
                        group.matches.forEach(match => {
                            if (match.estado === 'finalizado') {
                                standings = updateStandings(standings, match);
                            }
                        });
                        group.standings = standings;
                    });

                    updateTournament({
                        grupos: updatedGroups
                    });

                    addToast('✅ ¡Resultados de prueba generados exitosamente!', 'success');
                } catch (error) {
                    console.error('Error al llenar resultados:', error);
                    addToast('❌ Error al generar resultados: ' + error.message, 'error');
                }
            }
        );
    };

    const handleUpdateMatch = (matchResult) => {
        try {
            // Encontrar el grupo del partido
            const groupIndex = tournament.grupos.findIndex(g =>
                g.matches.some(m => m.match_id === matchResult.match_id)
            );

            if (groupIndex === -1) {
                throw new Error('Grupo no encontrado');
            }

            const updatedGroups = [...tournament.grupos];
            const group = updatedGroups[groupIndex];

            // Actualizar partido
            const matchIndex = group.matches.findIndex(m => m.match_id === matchResult.match_id);
            group.matches[matchIndex] = matchResult;

            // Actualizar tabla de posiciones
            group.standings = updateStandings(group.standings, matchResult);

            // Verificar si todos los partidos del grupo están finalizados
            const allFinished = group.matches.every(m => m.estado === 'finalizado');
            if (allFinished) {
                console.log(`Grupo ${group.id} completado`);
            }

            // Verificar si todos los grupos están completos
            const allGroupsFinished = updatedGroups.every(g =>
                g.matches.every(m => m.estado === 'finalizado')
            );

            let newEstado = tournament.estado;
            if (allGroupsFinished) {
                if (tournament.modalidad === 'todos_contra_todos') {
                    newEstado = 'finalizado';
                } else {
                    newEstado = 'clasificacion';
                }
            } else {
                newEstado = 'grupos';
            }

            updateTournament({
                grupos: updatedGroups,
                estado: newEstado
            });

            addToast('💾 Resultado del partido guardado correctamente', 'success');
        } catch (error) {
            addToast('❌ Error al guardar resultado: ' + error.message, 'error');
        }
    };

    const handleGenerateBracket = () => {
        try {
            // Generar seeding
            const seededPlayers = generateSeeding(tournament.grupos, 2);

            // Generar bracket
            const bracket = generateBracket(seededPlayers);

            updateTournament({
                bracket: bracket,
                estado: 'bracket'
            });

            addToast('🏆 ¡Llaves eliminatorias generadas exitosamente!', 'success');
        } catch (error) {
            addToast('❌ Error al generar llaves: ' + error.message, 'error');
        }
    };

    const handleUpdateBracketMatch = (matchResult) => {
        try {
            const updatedBracket = updateBracket(tournament.bracket, matchResult);

            // Actualizar el partido en el bracket (soporte dinámico para rondas e histórico)
            if (updatedBracket.rondas) {
                updatedBracket.rondas = updatedBracket.rondas.map(ronda => ({
                    ...ronda,
                    matches: ronda.matches.map(m =>
                        m.match_id === matchResult.match_id ? matchResult : m
                    )
                }));
            } else {
                const updateMatchInRound = (round) => {
                    if (Array.isArray(round)) {
                        return round.map(m =>
                            m.match_id === matchResult.match_id ? matchResult : m
                        );
                    }
                    return round.match_id === matchResult.match_id ? matchResult : round;
                };

                updatedBracket.cuartos = updateMatchInRound(updatedBracket.cuartos);
                updatedBracket.semifinales = updateMatchInRound(updatedBracket.semifinales);
                updatedBracket.final = updateMatchInRound(updatedBracket.final);
            }

            if (matchResult.match_id === '3RD') {
                updatedBracket.tercerPuesto = matchResult;
            }

            // Verificar si el torneo está finalizado
            const isFinished = updatedBracket.campeon && updatedBracket.tercero;

            updateTournament({
                bracket: updatedBracket,
                estado: isFinished ? 'finalizado' : 'bracket'
            });

            setSelectedMatch(null); // Cerrar modal automáticamente
            addToast('💾 Resultado de la llave guardado correctamente', 'success');
        } catch (error) {
            addToast('❌ Error al guardar resultado: ' + error.message, 'error');
        }
    };

    const handleWalkover = (match, winnerId) => {
        const updatedMatch = processWalkover(match, winnerId);
        const updatedMatches = tournament.matches.map(m =>
            m.match_id === match.match_id ? updatedMatch : m
        );
        updateTournament({ matches: updatedMatches });
    };

    const handleGenerateQR = async (match) => {
        const url = `${window.location.origin}/judge/${match.juez_token}`;
        try {
            const qrUrl = await QRCode.toDataURL(url, {
                width: 300,
                margin: 2,
                color: {
                    dark: '#2563EB',
                    light: '#FFFFFF'
                }
            });
            setQrCodeUrl(qrUrl);
            setSelectedMatch(match);
            setShowQRModal(true);
        } catch (error) {
            console.error('Error generating QR:', error);
        }
    };

    const availablePlayers = players.filter(p =>
        !tournament.jugadores_inscritos?.some(j => j.player_id === p.id_nacional)
    );

    return (
        <div className="space-y-6 animate-fade-in font-sans">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200/80 pb-4">
                <div>
                    <Button
                        variant="ghost"
                        onClick={() => navigate('/tournaments')}
                        className="py-1 px-2.5 text-xs text-slate-500 hover:bg-slate-100 mb-3"
                    >
                        ← Volver a Torneos
                    </Button>
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight leading-tight">{tournament.nombre}</h1>
                    <p className="text-xs text-slate-500 font-medium mt-1">
                        📅 Vigencia: {tournament.fecha_inicio} a {tournament.fecha_fin}
                    </p>
                </div>

                <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                    tournament.estado === 'inscripcion' ? 'bg-amber-50 text-amber-600 border border-amber-200/40' :
                    tournament.estado === 'finalizado' ? 'bg-slate-100 text-slate-600 border border-slate-250' :
                    'bg-blue-50 text-blue-600 border border-blue-200/40'
                }`}>
                    {tournament.estado.toUpperCase()}
                </span>
            </div>

            {/* Stats KPIs */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white border border-slate-200 p-3 rounded-lg text-center shadow-xs">
                    <div className="text-xl font-bold text-slate-800 font-display">
                        {tournament.jugadores_inscritos?.length || 0}
                    </div>
                    <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Inscritos</div>
                </div>
                <div className="bg-white border border-slate-200 p-3 rounded-lg text-center shadow-xs">
                    <div className="text-xl font-bold text-emerald-600 font-display">
                        {tournament.jugadores_inscritos?.filter(j => j.payment_status).length || 0}
                    </div>
                    <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Pagos Confirmados</div>
                </div>
                <div className="bg-white border border-slate-200 p-3 rounded-lg text-center shadow-xs">
                    <div className="text-xl font-bold text-blue-600 font-display">
                        {tournament.grupos?.length || 0}
                    </div>
                    <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Grupos</div>
                </div>
                <div className="bg-white border border-slate-200 p-3 rounded-lg text-center shadow-xs">
                    <div className="text-xl font-bold text-slate-700 font-display">
                        {tournament.matches?.length || 0}
                    </div>
                    <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Partidos</div>
                </div>
            </div>

            {/* Banner de Campeón para Todos contra Todos */}
            {tournament.estado === 'finalizado' && tournament.modalidad === 'todos_contra_todos' && tournament.grupos?.[0]?.standings?.[0] && (
                <div className="bg-gradient-to-r from-amber-500/10 via-blue-500/5 to-amber-500/10 border border-amber-250/40 text-center py-6 rounded-xl animate-fade-in shadow-xs">
                    <div className="text-4xl mb-2 animate-bounce">🏆</div>
                    <h2 className="text-xl font-bold text-slate-800 font-display">¡Torneo Finalizado!</h2>
                    <p className="text-xs text-slate-500 mt-1">Podio de Honor:</p>
                    <div className="flex justify-center gap-8 mt-5">
                        {tournament.grupos[0].standings[1] && (
                            <div className="text-center flex flex-col items-center">
                                <span className="text-xl">🥈</span>
                                <span className="font-semibold text-slate-400 text-[10px] uppercase tracking-wider">2º Lugar</span>
                                <span className="text-slate-800 text-sm font-bold mt-0.5">{tournament.grupos[0].standings[1].nombre}</span>
                                <span className="text-slate-500 text-[11px]">{tournament.grupos[0].standings[1].club}</span>
                            </div>
                        )}
                        <div className="text-center flex flex-col items-center scale-105">
                            <span className="text-2xl">🥇</span>
                            <span className="font-semibold text-amber-600 text-[10px] uppercase tracking-wider">Campeón</span>
                            <span className="text-amber-700 text-base font-black mt-0.5">{tournament.grupos[0].standings[0].nombre}</span>
                            <span className="text-amber-800/80 text-[11px]">{tournament.grupos[0].standings[0].club}</span>
                        </div>
                        {tournament.grupos[0].standings[2] && (
                            <div className="text-center flex flex-col items-center">
                                <span className="text-xl">🥉</span>
                                <span className="font-semibold text-slate-400 text-[10px] uppercase tracking-wider">3º Lugar</span>
                                <span className="text-slate-800 text-sm font-bold mt-0.5">{tournament.grupos[0].standings[2].nombre}</span>
                                <span className="text-slate-500 text-[11px]">{tournament.grupos[0].standings[2].club}</span>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Información del Torneo */}
            <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-xs">
                <h2 className="text-base font-bold text-slate-800 mb-4 font-display pb-2 border-b border-slate-100">Información del Torneo</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    <div className="bg-slate-50/50 p-3 rounded-lg border border-slate-100">
                        <div className="text-[11px] text-slate-400 font-bold uppercase tracking-wider mb-0.5">📍 Sede</div>
                        <div className="text-slate-800 font-semibold text-sm">{tournament.sede || 'No especificada'}</div>
                    </div>
                    <div className="bg-slate-50/50 p-3 rounded-lg border border-slate-100">
                        <div className="text-[11px] text-slate-400 font-bold uppercase tracking-wider mb-0.5">👥 Organizadores</div>
                        <div className="text-slate-800 font-semibold text-sm">{tournament.organizadores || 'No especificados'}</div>
                    </div>
                    <div className="bg-slate-50/50 p-3 rounded-lg border border-slate-100">
                        <div className="text-[11px] text-slate-400 font-bold uppercase tracking-wider mb-0.5">🏓 Disciplina</div>
                        <div className="text-slate-800 font-semibold text-sm">{tournament.disciplina || 'Tenis de Mesa'}</div>
                    </div>
                    <div className="bg-slate-50/50 p-3 rounded-lg border border-slate-100">
                        <div className="text-[11px] text-slate-400 font-bold uppercase tracking-wider mb-0.5">🏆 Categoría</div>
                        <div className="text-slate-800 font-semibold text-sm">{tournament.categoria || 'Libre'}</div>
                    </div>
                    <div className="bg-slate-50/50 p-3 rounded-lg border border-slate-100">
                        <div className="text-[11px] text-slate-400 font-bold uppercase tracking-wider mb-0.5">💵 Costo de Inscripción</div>
                        <div className="text-blue-600 font-bold text-base">
                            ${tournament.costo ? tournament.costo.toFixed(2) : '0.00'} USD
                        </div>
                    </div>
                    <div className="bg-slate-50/50 p-3 rounded-lg border border-slate-100">
                        <div className="text-[11px] text-slate-400 font-bold uppercase tracking-wider mb-0.5">📅 Duración</div>
                        <div className="text-slate-800 font-semibold text-sm">
                            {tournament.fecha_inicio} - {tournament.fecha_fin}
                        </div>
                    </div>
                </div>
            </div>

            {/* Configuración del Torneo */}
            {tournament.estado === 'inscripcion' && (
                <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-xs">
                    <h2 className="text-base font-bold text-slate-800 mb-2 font-display pb-2 border-b border-slate-100">⚙️ Configuración del Torneo</h2>
                    <p className="text-xs text-slate-400 mb-4">
                        Configura los parámetros del torneo antes de generar los grupos
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        {/* Total de sets */}
                        <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">Formato de Sets</label>
                            <select
                                className="w-full bg-white border border-slate-200 text-slate-700 rounded-lg p-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500/20"
                                value={tournament.configuracion?.total_sets || 3}
                                onChange={(e) => {
                                    const totalSets = parseInt(e.target.value);
                                    const setsParaGanar = totalSets === 3 ? 2 : totalSets === 5 ? 3 : 4;
                                    updateTournament({
                                        configuracion: {
                                            ...tournament.configuracion,
                                            total_sets: totalSets,
                                            sets_para_ganar: setsParaGanar,
                                            puntos_por_set: 11,
                                            diferencia_minima: 2
                                        }
                                    });
                                }}
                            >
                                <option value={3}>Mejor de 3 (2 para ganar)</option>
                                <option value={5}>Mejor de 5 (3 para ganar)</option>
                                <option value={7}>Mejor de 7 (4 para ganar)</option>
                            </select>
                            <p className="text-[10px] text-slate-400 mt-1.5">
                                {tournament.configuracion?.total_sets === 3 && '2 sets para ganar'}
                                {tournament.configuracion?.total_sets === 5 && '3 sets para ganar'}
                                {tournament.configuracion?.total_sets === 7 && '4 sets para ganar'}
                            </p>
                        </div>

                        {/* Configuración de Sets por Fase */}
                        <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 md:col-span-2">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 block">🏆 Configuración de Sets por Fase
                            </label>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                                {/* Fase de Grupos */}
                                <div>
                                    <label className="text-[10px] text-slate-400 mb-1 block">Fase de Grupos</label>
                                    <select
                                        className="w-full bg-white border border-slate-200 text-slate-700 rounded-lg p-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500/20"
                                        value={tournament.configuracion?.sets_por_fase?.grupos?.total_sets || 3}
                                        onChange={(e) => {
                                            const totalSets = parseInt(e.target.value);
                                            const setsParaGanar = totalSets === 3 ? 2 : totalSets === 5 ? 3 : 4;
                                            updateTournament({
                                                configuracion: {
                                                    ...tournament.configuracion,
                                                    sets_por_fase: {
                                                        ...tournament.configuracion?.sets_por_fase,
                                                        grupos: { total_sets: totalSets, sets_para_ganar: setsParaGanar }
                                                    }
                                                }
                                            });
                                        }}
                                    >
                                        <option value={3}>Mejor de 3 (2-1)</option>
                                        <option value={5}>Mejor de 5 (3-2)</option>
                                        <option value={7}>Mejor de 7 (4-3)</option>
                                    </select>
                                </div>

                                {/* Octavos de Final */}
                                <div>
                                    <label className="text-[10px] text-slate-400 mb-1 block">Octavos de Final</label>
                                    <select
                                        className="w-full bg-white border border-slate-200 text-slate-700 rounded-lg p-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500/20"
                                        value={tournament.configuracion?.sets_por_fase?.octavos?.total_sets || 5}
                                        onChange={(e) => {
                                            const totalSets = parseInt(e.target.value);
                                            const setsParaGanar = totalSets === 3 ? 2 : totalSets === 5 ? 3 : 4;
                                            updateTournament({
                                                configuracion: {
                                                    ...tournament.configuracion,
                                                    sets_por_fase: {
                                                        ...tournament.configuracion?.sets_por_fase,
                                                        octavos: { total_sets: totalSets, sets_para_ganar: setsParaGanar }
                                                    }
                                                }
                                            });
                                        }}
                                    >
                                        <option value={3}>Mejor de 3 (2-1)</option>
                                        <option value={5}>Mejor de 5 (3-2)</option>
                                        <option value={7}>Mejor de 7 (4-3)</option>
                                    </select>
                                </div>

                                {/* Cuartos de Final */}
                                <div>
                                    <label className="text-[10px] text-slate-400 mb-1 block">Cuartos de Final</label>
                                    <select
                                        className="w-full bg-white border border-slate-200 text-slate-700 rounded-lg p-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500/20"
                                        value={tournament.configuracion?.sets_por_fase?.cuartos?.total_sets || 5}
                                        onChange={(e) => {
                                            const totalSets = parseInt(e.target.value);
                                            const setsParaGanar = totalSets === 3 ? 2 : totalSets === 5 ? 3 : 4;
                                            updateTournament({
                                                configuracion: {
                                                    ...tournament.configuracion,
                                                    sets_por_fase: {
                                                        ...tournament.configuracion?.sets_por_fase,
                                                        cuartos: { total_sets: totalSets, sets_para_ganar: setsParaGanar }
                                                    }
                                                }
                                            });
                                        }}
                                    >
                                        <option value={3}>Mejor de 3 (2-1)</option>
                                        <option value={5}>Mejor de 5 (3-2)</option>
                                        <option value={7}>Mejor de 7 (4-3)</option>
                                    </select>
                                </div>

                                {/* Semifinal */}
                                <div>
                                    <label className="text-[10px] text-slate-400 mb-1 block">Semifinal</label>
                                    <select
                                        className="w-full bg-white border border-slate-200 text-slate-700 rounded-lg p-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500/20"
                                        value={tournament.configuracion?.sets_por_fase?.semifinal?.total_sets || 5}
                                        onChange={(e) => {
                                            const totalSets = parseInt(e.target.value);
                                            const setsParaGanar = totalSets === 3 ? 2 : totalSets === 5 ? 3 : 4;
                                            updateTournament({
                                                configuracion: {
                                                    ...tournament.configuracion,
                                                    sets_por_fase: {
                                                        ...tournament.configuracion?.sets_por_fase,
                                                        semifinal: { total_sets: totalSets, sets_para_ganar: setsParaGanar }
                                                    }
                                                }
                                            });
                                        }}
                                    >
                                        <option value={3}>Mejor de 3 (2-1)</option>
                                        <option value={5}>Mejor de 5 (3-2)</option>
                                        <option value={7}>Mejor de 7 (4-3)</option>
                                    </select>
                                </div>

                                {/* Final */}
                                <div>
                                    <label className="text-[10px] text-slate-400 mb-1 block">Final</label>
                                    <select
                                        className="w-full bg-white border border-slate-200 text-slate-700 rounded-lg p-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500/20"
                                        value={tournament.configuracion?.sets_por_fase?.final?.total_sets || 7}
                                        onChange={(e) => {
                                            const totalSets = parseInt(e.target.value);
                                            const setsParaGanar = totalSets === 3 ? 2 : totalSets === 5 ? 3 : 4;
                                            updateTournament({
                                                configuracion: {
                                                    ...tournament.configuracion,
                                                    sets_por_fase: {
                                                        ...tournament.configuracion?.sets_por_fase,
                                                        final: { total_sets: totalSets, sets_para_ganar: setsParaGanar }
                                                    }
                                                }
                                            });
                                        }}
                                    >
                                        <option value={3}>Mejor de 3 (2-1)</option>
                                        <option value={5}>Mejor de 5 (3-2)</option>
                                        <option value={7}>Mejor de 7 (4-3)</option>
                                    </select>
                                </div>
                            </div>
                            <p className="text-[10px] text-slate-400 mt-2">
                                📌 Configura el formato de sets para cada fase del torneo
                            </p>
                        </div>

                        {/* Jugadores por grupo con sugerencias */}
                        {tournament.modalidad === 'todos_contra_todos' ? (
                            <div className="glass-light p-4 rounded-lg flex flex-col justify-center">
                                <label className="text-sm text-gray-400 mb-2 block font-semibold">Grupo Único de Liga</label>
                                <p className="text-sm text-gray-300">
                                    Todos los jugadores inscritos ({registeredPlayers.length}) se enfrentarán en una única liga round-robin. No es necesario dividir en grupos.
                                </p>
                            </div>
                        ) : (
                            <div className="glass-light p-4 rounded-lg">
                                <label className="text-sm text-gray-400 mb-2 block">
                                    Jugadores por Grupo
                                    {registeredPlayers.length > 0 && (
                                        <span className="text-sigot-turquoise ml-2">
                                            ({registeredPlayers.length} inscritos)
                                        </span>
                                    )}
                                </label>
                                <select
                                    className="w-full bg-dark-card border border-dark-border text-white rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-sigot-red"
                                    value={tournament.configuracion?.jugadores_por_grupo || 4}
                                    onChange={(e) => updateTournament({
                                        configuracion: {
                                            ...tournament.configuracion,
                                            jugadores_por_grupo: parseInt(e.target.value)
                                        }
                                    })}
                                >
                                    <option value={3}>3 Jugadores</option>
                                    <option value={4}>4 Jugadores</option>
                                    <option value={5}>5 Jugadores</option>
                                </select>
                                {registeredPlayers.length > 0 && (() => {
                                    const totalPlayers = registeredPlayers.length;
                                    const suggestions = [];

                                    // Calcular sugerencias
                                    for (let playersPerGroup of [3, 4, 5]) {
                                        const numGroups = Math.ceil(totalPlayers / playersPerGroup);
                                        const remainder = totalPlayers % playersPerGroup;
                                        const isBalanced = remainder === 0 || remainder >= playersPerGroup - 1;

                                        if (isBalanced) {
                                            suggestions.push({
                                                playersPerGroup,
                                                numGroups,
                                                label: `${numGroups} grupo${numGroups > 1 ? 's' : ''} de ${playersPerGroup}`
                                            });
                                        }
                                    }

                                    return suggestions.length > 0 && (
                                        <div className="mt-2 text-xs">
                                            <p className="text-gray-500 mb-1">💡 Sugerencias balanceadas:</p>
                                            {suggestions.map((s, i) => (
                                                <button
                                                    key={i}
                                                    onClick={() => updateTournament({
                                                        configuracion: {
                                                            ...tournament.configuracion,
                                                            jugadores_por_grupo: s.playersPerGroup
                                                        }
                                                    })}
                                                    className={`text-xs px-2 py-1 rounded mr-1 mb-1 ${tournament.configuracion?.jugadores_por_grupo === s.playersPerGroup
                                                        ? 'bg-blue-600 text-white'
                                                        : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                                                        }`}
                                                >
                                                    {s.label}
                                                </button>
                                            ))}
                                        </div>
                                    );
                                })()}
                            </div>
                        )}

                        {/* Mesas disponibles */}
                        <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">Mesas Disponibles</label>
                            <input
                                type="number"
                                className="w-full bg-white border border-slate-200 text-slate-700 rounded-lg p-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500/20"
                                value={tournament.configuracion?.mesas_disponibles || 4}
                                onChange={(e) => updateTournament({
                                    configuracion: {
                                        ...tournament.configuracion,
                                        mesas_disponibles: parseInt(e.target.value) || 1
                                    }
                                })}
                                min="1"
                                max="20"
                            />
                            <p className="text-[10px] text-slate-400 mt-1.5">
                                Número de mesas para jugar simultáneamente
                            </p>
                        </div>

                        {/* Opciones de rotación e intercalado */}
                        <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2.5 block">Opciones Avanzadas</label>

                            <div className="flex items-center justify-between mb-3">
                                <div className="flex-1">
                                    <div className="text-slate-700 text-xs font-bold">Rotación de Mesas</div>
                                    <div className="text-[10px] text-slate-400">Rotar partidos entre mesas</div>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        className="sr-only peer"
                                        checked={tournament.configuracion?.rotacion_mesas ?? true}
                                        onChange={(e) => updateTournament({
                                            configuracion: {
                                                ...tournament.configuracion,
                                                rotacion_mesas: e.target.checked
                                            }
                                        })}
                                    />
                                    <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none peer-focus:ring-1 peer-focus:ring-blue-500/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-350 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
                                </label>
                            </div>

                            <div className="flex items-center justify-between">
                                <div className="flex-1">
                                    <div className="text-slate-700 text-xs font-bold">Intercalar Partidos</div>
                                    <div className="text-[10px] text-slate-400">Evitar juegos consecutivos</div>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        className="sr-only peer"
                                        checked={tournament.configuracion?.intercalar_partidos ?? true}
                                        onChange={(e) => updateTournament({
                                            configuracion: {
                                                ...tournament.configuracion,
                                                intercalar_partidos: e.target.checked
                                            }
                                        })}
                                    />
                                    <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none peer-focus:ring-1 peer-focus:ring-blue-500/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-350 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
                                </label>
                            </div>
                        </div>
                    </div>

                    {/* Resumen de configuración */}
                    <div className="bg-blue-50/70 border border-blue-200/40 rounded-lg p-4 mb-4">
                        <h3 className="text-blue-800 font-bold text-xs mb-2">📋 Resumen de Configuración</h3>
                        <div className="text-[11px] text-slate-600 space-y-1">
                            <p>• Formato: Mejor de {tournament.configuracion?.total_sets || 3} sets ({tournament.configuracion?.sets_para_ganar || 2} para ganar) a 11 puntos</p>
                            {tournament.modalidad === 'todos_contra_todos' ? (
                                <p>• Grupos: Todos contra Todos (Liga Única)</p>
                            ) : (
                                <p>• Grupos: {tournament.configuracion?.jugadores_por_grupo || 4} jugadores por grupo (máx 2 del mismo club)</p>
                            )}
                            <p>• Mesas: {tournament.configuracion?.mesas_disponibles || 4} mesa(s) disponible(s)</p>
                            <p>• {tournament.configuracion?.rotacion_mesas ?? true ? '✓' : '✗'} Rotación de mesas {tournament.configuracion?.rotacion_mesas ?? true ? 'activada' : 'desactivada'}</p>
                            <p>• {tournament.configuracion?.intercalar_partidos ?? true ? '✓' : '✗'} Intercalado de partidos {tournament.configuracion?.intercalar_partidos ?? true ? 'activado' : 'desactivada'}</p>
                        </div>
                    </div>

                    {/* Botón Crear Grupos */}
                    <div className="flex flex-col items-center">
                        <Button
                            variant="primary"
                            onClick={handleGenerateGroups}
                            disabled={registeredPlayers.length < (tournament.modalidad === 'todos_contra_todos' ? 3 : (tournament.configuracion?.jugadores_por_grupo || 4))}
                            className="w-full sm:w-auto py-2.5 px-5 text-xs font-semibold"
                        >
                            {tournament.modalidad === 'todos_contra_todos' ? '🎲 Generar Calendario de Liga' : '🎲 Crear Grupos'}
                        </Button>
                        {registeredPlayers.length < (tournament.modalidad === 'todos_contra_todos' ? 3 : (tournament.configuracion?.jugadores_por_grupo || 4)) && (
                            <p className="text-center text-[10px] text-slate-400 mt-2">
                                Se necesitan al menos {tournament.modalidad === 'todos_contra_todos' ? 3 : (tournament.configuracion?.jugadores_por_grupo || 4)} jugadores inscritos
                            </p>
                        )}
                    </div>
                </div>
            )}

            {/* Inscripción */}
            {tournament.estado === 'inscripcion' && (
                <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-xs">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4 pb-2 border-b border-slate-100">
                        <h2 className="text-base font-bold text-slate-800 font-display">Jugadores Inscritos</h2>
                        <div className="flex flex-wrap gap-1.5">
                            <Button
                                variant="primary"
                                onClick={() => { resetInscriptionForm(); setShowRegisterModal(true); }}
                                className="py-1.5 px-3 text-xs font-semibold"
                            >
                                ➕ Inscribir Jugador
                            </Button>

                            <Button
                                variant="secondary"
                                onClick={() => {
                                    setImportType('google');
                                    setShowImportModal(true);
                                }}
                                className="py-1.5 px-3 text-xs font-semibold bg-white text-slate-700 border border-slate-205 hover:bg-slate-50"
                            >
                                📝 Google Forms
                            </Button>

                            <Button
                                variant="secondary"
                                onClick={() => {
                                    setImportType('csv');
                                    setShowImportModal(true);
                                }}
                                className="py-1.5 px-3 text-xs font-semibold bg-white text-slate-700 border border-slate-205 hover:bg-slate-50"
                            >
                                📄 Importar CSV
                            </Button>

                            <Button
                                variant="ghost"
                                onClick={() => {
                                    setImportType('mock');
                                    handleImportPlayers();
                                }}
                                className="py-1.5 px-3 text-xs font-semibold text-slate-500 hover:bg-slate-100"
                                title="Generar 32 jugadores ficticios para pruebas"
                            >
                                🎲 Generar Prueba
                            </Button>
                        </div>
                    </div>

                    {registeredPlayers.length === 0 ? (
                        <div className="text-center py-10 text-slate-400 text-xs">
                            No hay jugadores inscritos aún. Usa el botón "Inscribir" o carga una plantilla de prueba.
                        </div>
                    ) : (
                        <div className="overflow-x-auto border border-slate-200 rounded-lg shadow-xs">
                            <table className="w-full text-xs text-left text-slate-500 border-collapse">
                                <thead className="bg-slate-50 text-[10px] text-slate-400 font-bold uppercase tracking-wider border-b border-slate-200">
                                    <tr>
                                        <th className="p-3">Cédula</th>
                                        <th className="p-3">Nombre</th>
                                        <th className="p-3">Club</th>
                                        <th className="p-3">Ranking</th>
                                        <th className="p-3">Estado de Pago</th>
                                        <th className="p-3 text-right">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {registeredPlayers.map(player => (
                                        <tr key={player.id_nacional} className="border-b border-slate-100 hover:bg-slate-50/60 transition-colors">
                                            <td className="p-3 text-slate-700 font-medium">{player.id_nacional}</td>
                                            <td className="p-3 font-semibold text-slate-800">{player.nombre} {player.apellido}</td>
                                            <td className="p-3 text-slate-650">{player.club}</td>
                                            <td className="p-3 font-bold text-amber-500">{player.ranking}</td>
                                            <td className="p-3">
                                                <button
                                                    onClick={() => handleTogglePayment(player.id_nacional)}
                                                    className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border transition-colors ${
                                                        player.payment_status 
                                                            ? 'bg-emerald-50 text-emerald-600 border-emerald-200' 
                                                            : 'bg-red-50 text-red-500 border-red-200'
                                                    }`}
                                                    title="Haga clic para cambiar estado"
                                                >
                                                    {player.payment_status ? '✓ Pagado' : '⏳ Pendiente'}
                                                </button>
                                            </td>
                                            <td className="p-3 text-right">
                                                <button
                                                    onClick={() => {
                                                        showConfirm(
                                                            'Eliminar Inscripción',
                                                            `¿Estás seguro de eliminar a ${player.nombre} ${player.apellido} de este torneo?`,
                                                            () => {
                                                                const updated = tournament.jugadores_inscritos.filter(
                                                                    j => j.player_id !== player.id_nacional
                                                                );
                                                                updateTournament({ jugadores_inscritos: updated });
                                                                addToast(`Jugador ${player.nombre} desinscrito del torneo`, 'info');
                                                            }
                                                        );
                                                    }}
                                                    className="text-red-500 hover:text-red-750 font-bold transition-colors"
                                                >
                                                    Eliminar
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {/* Grupos */}
            {(tournament.estado === 'grupos' || (tournament.estado === 'finalizado' && tournament.modalidad === 'todos_contra_todos')) && tournament.grupos && tournament.grupos.length > 0 && (
                <div className="space-y-6 animate-fade-in">
                    <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-xs">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4 pb-2 border-b border-slate-100">
                            <h2 className="text-base font-bold text-slate-800 font-display">
                                {tournament.modalidad === 'todos_contra_todos' ? 'Tabla de Posiciones y Calendario' : 'Fase de Grupos'}
                            </h2>
                            {tournament.estado === 'finalizado' ? (
                                <span className="text-emerald-600 text-xs font-bold flex items-center gap-1">
                                    <span>✓</span>
                                    <span>Resultados Consolidados</span>
                                </span>
                            ) : (
                                <div className="flex flex-wrap gap-1.5">
                                    <Button
                                        variant="ghost"
                                        onClick={handleFillTestResults}
                                        className="py-1.5 px-3 text-xs font-semibold text-slate-500 hover:bg-slate-100"
                                        title="Llenar todos los partidos con resultados aleatorios para pruebas"
                                    >
                                        🎲 Simular Resultados
                                    </Button>
                                    {tournament.modalidad !== 'todos_contra_todos' && (
                                        <Button
                                            variant="primary"
                                            onClick={handleGenerateBracket}
                                            disabled={!tournament.grupos.every(g => g.matches.every(m => m.estado === 'finalizado'))}
                                            className="py-1.5 px-3 text-xs font-semibold"
                                        >
                                            🏆 Generar Llaves
                                        </Button>
                                    )}
                                </div>
                            )}
                        </div>
                        <p className="text-xs text-slate-400">
                            Configuración: Mejor de {tournament.configuracion?.total_sets || 3} sets • {tournament.configuracion?.mesas_disponibles || 4} mesa(s)
                            {tournament.configuracion?.rotacion_mesas && ' • Rotación activa'}
                            {tournament.configuracion?.intercalar_partidos && ' • Intercalado activo'}
                        </p>
                    </div>

                    <GroupsDisplay
                        groups={tournament.grupos}
                        players={players}
                        config={getGroupsMatchConfig()}
                        onUpdateMatch={handleUpdateMatch}
                        isRoundRobin={tournament.modalidad === 'todos_contra_todos'}
                    />
                </div>
            )}

            {/* Clasificación */}
            {tournament.estado === 'clasificacion' && (
                <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-xs">
                    <h2 className="text-base font-bold text-slate-800 mb-2 font-display pb-2 border-b border-slate-100">Clasificados a Llaves Eliminatorias</h2>
                    <p className="text-xs text-slate-400 mb-4">
                        Todos los grupos han finalizado. Los 2 mejores de cada grupo clasifican a las llaves eliminatorias.
                    </p>
                    <div className="flex justify-center">
                        <Button
                            variant="primary"
                            onClick={handleGenerateBracket}
                            className="py-2 px-4 text-xs font-semibold"
                        >
                            🏆 Generar Llaves Eliminatorias
                        </Button>
                    </div>
                </div>
            )}

            {/* Bracket */}
            {(tournament.estado === 'bracket' || tournament.estado === 'finalizado') && tournament.bracket && (
                <div className="space-y-6">
                    <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-xs">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-2 border-b border-slate-100">
                            <h2 className="text-base font-bold text-slate-800 font-display">Llaves Eliminatorias</h2>
                            <div className="flex items-center flex-wrap gap-2">
                                <Button
                                    variant="outline"
                                    onClick={() => exportToInstagram('bracket')}
                                    className="py-1.5 px-3 text-[10px] font-black flex items-center gap-1.5 border-slate-200 text-slate-600 hover:bg-slate-50 transition-all shadow-xs"
                                >
                                    📸 Descargar Bracket (Instagram 1:1)
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={() => exportToInstagram('podium')}
                                    className="py-1.5 px-3 text-[10px] font-black flex items-center gap-1.5 border-slate-200 text-slate-600 hover:bg-slate-50 transition-all shadow-xs"
                                >
                                    🏆 Descargar Podio (Instagram 1:1)
                                </Button>
                                {tournament.estado === 'finalizado' && (
                                    <div className="text-emerald-600 text-xs font-bold flex items-center gap-1 sm:ml-2">
                                        <span>✓</span>
                                        <span>Torneo Finalizado</span>
                                    </div>
                                )}
                            </div>
                        </div>
                        <p className="text-xs text-slate-400">
                            Sistema de eliminación simple con seeding basado en posiciones de grupos.
                        </p>
                    </div>

                    <BracketVisualization
                        bracket={tournament.bracket}
                        players={players}
                        onMatchClick={(match) => {
                            setSelectedMatch(match);
                            setShowQRModal(false);
                        }}
                    />
                </div>
            )}

            {/* Modal de resultado de bracket */}
            {selectedMatch && selectedMatch.round && (
                <Modal
                    isOpen={true}
                    onClose={() => setSelectedMatch(null)}
                    title="Ingresar Resultado"
                    size="lg"
                >
                    <MatchScoreInput
                        match={selectedMatch}
                        players={players}
                        config={getMatchConfig(selectedMatch)}
                        onSave={handleUpdateBracketMatch}
                        onCancel={() => setSelectedMatch(null)}
                    />
                </Modal>
            )}

            {/* Partidos */}
            {tournament.matches && tournament.matches.length > 0 && (
                <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-xs">
                    <h2 className="text-base font-bold text-slate-800 mb-4 font-display pb-2 border-b border-slate-100">Partidos Recientes</h2>
                    <div className="space-y-2">
                        {tournament.matches.slice(0, 10).map(match => {
                            const playerA = players.find(p => p.id_nacional === match.jugador_A);
                            const playerB = players.find(p => p.id_nacional === match.jugador_B);

                            return (
                                <div key={match.match_id} className="bg-slate-50 border border-slate-200/60 p-3 rounded-lg flex items-center justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3">
                                            <span className="text-slate-800 font-bold text-xs">
                                                {playerA?.nombre} {playerA?.apellido}
                                            </span>
                                            <span className="text-[10px] text-slate-400 font-bold uppercase">vs</span>
                                            <span className="text-slate-800 font-bold text-xs">
                                                {playerB?.nombre} {playerB?.apellido}
                                            </span>
                                        </div>
                                        <div className="text-[10px] text-slate-400 mt-1 font-mono">
                                            ID: {match.match_id.substring(0, 8)} • Estado: <span className="capitalize">{match.estado}</span>
                                        </div>
                                    </div>

                                    <div className="flex gap-1.5">
                                        <Button
                                            variant="secondary"
                                            onClick={() => handleGenerateQR(match)}
                                            className="py-1 px-2.5 bg-white text-slate-700 border border-slate-205 text-xs font-semibold hover:bg-slate-50"
                                        >
                                            📱 QR
                                        </Button>
                                        {match.estado === 'pendiente' && (
                                            <Button
                                                variant="danger"
                                                onClick={() => {
                                                    showConfirm(
                                                        'Declarar Walkover (W.O.)',
                                                        `¿Deseas declarar ganador por incomparecencia (W.O.) a ${playerA?.nombre} ${playerA?.apellido}?`,
                                                        () => {
                                                            handleWalkover(match, match.jugador_A);
                                                            addToast(`W.O. declarado a favor de ${playerA?.nombre}`, 'info');
                                                        },
                                                        () => {
                                                            // Si cancela, preguntar por el jugador B
                                                            setTimeout(() => {
                                                                showConfirm(
                                                                    'Declarar Walkover (W.O.)',
                                                                    `¿Deseas declarar ganador por incomparecencia (W.O.) a ${playerB?.nombre} ${playerB?.apellido}?`,
                                                                    () => {
                                                                        handleWalkover(match, match.jugador_B);
                                                                        addToast(`W.O. declarado a favor de ${playerB?.nombre}`, 'info');
                                                                    }
                                                                );
                                                            }, 300);
                                                        }
                                                    );
                                                }}
                                                className="py-1 px-2.5 text-xs bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 rounded-md font-semibold"
                                            >
                                                W.O.
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Modal: Inscribir Jugador - Formulario Dinámico Avanzado */}
            <Modal
                isOpen={showRegisterModal}
                onClose={() => { resetInscriptionForm(); setShowRegisterModal(false); }}
                title="Formulario de Inscripción de Jugador"
                size="lg"
            >
                <form 
                    onSubmit={(e) => {
                        e.preventDefault();
                        
                        // Validar campos obligatorios
                        if (!formNombre || !formApellido || !formIDNacional || !formFechaNacimiento || !formEdad || !formTelefono || !formClub) {
                            addToast('⚠️ Por favor rellene todos los campos obligatorios del formulario', 'warning');
                            return;
                        }

                        if (formClub === 'Agrega tu Club' && !customClub.trim()) {
                            addToast('⚠️ Por favor escriba el nombre de su nuevo club', 'warning');
                            return;
                        }

                        const finalClubName = formClub === 'Agrega tu Club' ? customClub.trim() : formClub;
                        const finalId = formIDNacional.startsWith('V-') || formIDNacional.startsWith('E-') 
                            ? formIDNacional 
                            : `V-${formIDNacional}`;

                        // Si es un jugador nuevo (no seleccionado del sistema), guardarlo globalmente primero
                        if (!isPreExistingPlayer) {
                            const alreadyExists = players.some(p => p.id_nacional === finalId);
                            if (alreadyExists) {
                                addToast('⚠️ Este ID de jugador ya existe en el sistema global', 'warning');
                                return;
                            }

                            const newPlayerObj = {
                                id_nacional: finalId,
                                nombre: formNombre,
                                apellido: formApellido,
                                fecha_nacimiento: formFechaNacimiento,
                                edad: parseInt(formEdad),
                                telefono: formTelefono,
                                instagram: formInstagram,
                                club: finalClubName,
                                ranking: 0,
                                foto: formFoto,
                                categoria: tournament.categoria || 'Libre',
                                genero: formGenero
                            };

                            // Guardar en la base de datos global de jugadores
                            setPlayers([...players, newPlayerObj]);
                        }

                        // Simular envío de correo al administrador si se agrega club
                        if (formClub === 'Agrega tu Club') {
                            addToast(`📧 Solicitud de autorización enviada a sigot.oficial@gmail.com para el club: "${finalClubName}"`, 'info');
                        }

                        // Inscribir en el torneo actual
                        handleRegisterPlayer(finalId);
                        addToast(`✨ ${formNombre} ${formApellido} inscrito exitosamente en el torneo`, 'success');
                        resetInscriptionForm();
                        setShowRegisterModal(false);
                    }}
                    className="space-y-4 max-h-[80vh] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-200"
                >
                    {/* BUSCADOR: ¿Ya estoy en el sistema? */}
                    <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-200/60 dark:border-slate-800/80 relative">
                        <label className="text-[10px] font-extrabold text-slate-450 dark:text-slate-500 uppercase tracking-widest block mb-1.5">
                            🔍 ¿Ya estás registrado en el sistema? (Coloca tu ID)
                        </label>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                placeholder="Ej: 12.345.678"
                                value={searchID}
                                disabled={isPreExistingPlayer}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    setSearchID(formatCedula(val));
                                }}
                                className="flex-1 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 rounded-lg p-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500/20 disabled:opacity-65"
                            />
                            {isPreExistingPlayer && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        resetInscriptionForm();
                                    }}
                                    className="bg-red-500/10 hover:bg-red-500/20 text-red-500 text-[10px] font-bold px-3 py-1.5 rounded-lg border border-red-500/20 transition-all duration-150"
                                >
                                    Limpiar datos / Cambiar
                                </button>
                            )}
                        </div>

                        {/* Listado dinámico de autocompletado */}
                        {!isPreExistingPlayer && searchID.trim().length > 0 && (
                            <div className="absolute left-4 right-4 mt-1 bg-white dark:bg-slate-950 border border-slate-250 dark:border-slate-800/90 rounded-xl shadow-lg z-50 max-h-48 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-900">
                                {players.filter(p => {
                                    const cleanQuery = searchID.replace(/\D/g, '');
                                    const cleanId = p.id_nacional.replace(/\D/g, '');
                                    const notInscribed = !tournament.jugadores_inscritos?.some(j => j.player_id === p.id_nacional);
                                    const matchesGender = !tournament.genero || tournament.genero === 'Libre'
                                        ? true
                                        : (!p.genero || p.genero === tournament.genero);
                                    return cleanQuery.length > 0 && cleanId.includes(cleanQuery) && notInscribed && matchesGender;
                                }).length === 0 ? (
                                    <div className="p-3 text-[10px] text-slate-400 italic text-center">
                                        No se encontró ningún jugador registrado con este ID y género. Rellene el formulario para crearlo.
                                    </div>
                                ) : (
                                    players.filter(p => {
                                        const cleanQuery = searchID.replace(/\D/g, '');
                                        const cleanId = p.id_nacional.replace(/\D/g, '');
                                        const notInscribed = !tournament.jugadores_inscritos?.some(j => j.player_id === p.id_nacional);
                                        const matchesGender = !tournament.genero || tournament.genero === 'Libre'
                                            ? true
                                            : (!p.genero || p.genero === tournament.genero);
                                        return cleanQuery.length > 0 && cleanId.includes(cleanQuery) && notInscribed && matchesGender;
                                    }).map(player => (
                                        <div
                                            key={player.id_nacional}
                                            onClick={() => {
                                                const idParts = player.id_nacional.split('-');
                                                const cleanNum = idParts.length > 1 ? idParts[1] : player.id_nacional;
                                                
                                                setSelectedFoundPlayer(player);
                                                setFormNombre(player.nombre);
                                                setFormApellido(player.apellido);
                                                setFormIDNacional(formatCedula(cleanNum));
                                                setFormFechaNacimiento(player.fecha_nacimiento);
                                                setFormEdad(player.edad || calculateAge(player.fecha_nacimiento));
                                                setFormTelefono(player.telefono);
                                                setFormInstagram(player.instagram || '');
                                                setFormClub(player.club);
                                                setFormFoto(player.foto || player.foto_url || '');
                                                setIsPreExistingPlayer(true);
                                                setSearchID('');
                                            }}
                                            className="p-2.5 hover:bg-blue-500/10 cursor-pointer flex items-center justify-between transition-colors duration-150"
                                        >
                                            <div className="text-left">
                                                <div className="text-xs font-bold text-slate-700 dark:text-slate-200">{player.nombre} {player.apellido}</div>
                                                <div className="text-[9px] text-slate-400 dark:text-slate-500 font-mono mt-0.5">CI: {player.id_nacional} • Club: {player.club}</div>
                                            </div>
                                            <span className="text-[9px] bg-blue-500/10 text-blue-500 px-2 py-0.5 rounded-full font-bold">Seleccionar</span>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}
                    </div>

                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800 pb-1 pt-2">
                        📋 Información del Formulario
                    </div>

                    {/* DATOS PERSONALES */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Nombre */}
                        <div>
                            <label className="text-[10px] font-bold text-slate-450 dark:text-slate-500 mb-1 block">Nombre *</label>
                            <input
                                type="text"
                                required
                                placeholder="Ej: Juan"
                                value={formNombre}
                                disabled={isPreExistingPlayer}
                                onChange={(e) => setFormNombre(e.target.value)}
                                className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-750 dark:text-slate-200 rounded-lg p-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500/20 disabled:opacity-65"
                            />
                        </div>

                        {/* Apellido */}
                        <div>
                            <label className="text-[10px] font-bold text-slate-450 dark:text-slate-500 mb-1 block">Apellido *</label>
                            <input
                                type="text"
                                required
                                placeholder="Ej: Perez"
                                value={formApellido}
                                disabled={isPreExistingPlayer}
                                onChange={(e) => setFormApellido(e.target.value)}
                                className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-750 dark:text-slate-200 rounded-lg p-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500/20 disabled:opacity-65"
                            />
                        </div>

                        {/* ID Cédula */}
                        <div>
                            <label className="text-[10px] font-bold text-slate-450 dark:text-slate-500 mb-1 block">Cédula de Identidad (ID) *</label>
                            <input
                                type="text"
                                required
                                placeholder="Ej: 12.345.678"
                                value={formIDNacional}
                                disabled={isPreExistingPlayer}
                                onChange={(e) => setFormIDNacional(formatCedula(e.target.value))}
                                className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-750 dark:text-slate-200 rounded-lg p-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500/20 disabled:opacity-65 font-mono"
                            />
                        </div>

                        {/* Fecha de Nacimiento */}
                        <div>
                            <label className="text-[10px] font-bold text-slate-450 dark:text-slate-500 mb-1 block">Fecha de Nacimiento *</label>
                            <input
                                type="date"
                                required
                                value={formFechaNacimiento}
                                disabled={isPreExistingPlayer}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    setFormFechaNacimiento(val);
                                    setFormEdad(calculateAge(val));
                                }}
                                className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-750 dark:text-slate-200 rounded-lg p-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500/20 disabled:opacity-65"
                            />
                        </div>

                        {/* Edad calculada automáticamente */}
                        <div>
                            <label className="text-[10px] font-bold text-slate-450 dark:text-slate-500 mb-1 block">Edad (Calculada) *</label>
                            <input
                                type="number"
                                required
                                readOnly
                                placeholder="Calculada automáticamente"
                                value={formEdad}
                                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-400 rounded-lg p-2 text-xs focus:outline-none cursor-not-allowed font-semibold"
                            />
                        </div>

                        {/* Número de Contacto */}
                        <div>
                            <label className="text-[10px] font-bold text-slate-450 dark:text-slate-500 mb-1 block">Número de Contacto *</label>
                            <input
                                type="text"
                                required
                                placeholder="Ej: 04121234567"
                                value={formTelefono}
                                disabled={isPreExistingPlayer}
                                onChange={(e) => setFormTelefono(formatPhone(e.target.value))}
                                className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-750 dark:text-slate-200 rounded-lg p-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500/20 disabled:opacity-65 font-mono"
                            />
                        </div>

                        {/* Instagram */}
                        <div>
                            <label className="text-[10px] font-bold text-slate-450 dark:text-slate-500 mb-1 block">Usuario de Instagram (Opcional)</label>
                            <input
                                type="text"
                                placeholder="Ej: @mi_usuario"
                                value={formInstagram}
                                disabled={isPreExistingPlayer}
                                onChange={(e) => setFormInstagram(e.target.value)}
                                className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-750 dark:text-slate-200 rounded-lg p-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500/20 disabled:opacity-65"
                            />
                        </div>

                        {/* Categoría (Bloqueada a la del torneo) */}
                        <div>
                            <label className="text-[10px] font-bold text-slate-450 dark:text-slate-500 mb-1 block">Categoría (Preconfigurada) *</label>
                            <select
                                disabled
                                value={tournament.categoria || 'Libre'}
                                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 rounded-lg p-2 text-xs cursor-not-allowed font-semibold"
                            >
                                <option value="Libre">Libre</option>
                                <option value="1RA Categoría">1RA Categoría</option>
                                <option value="2DA Categoría">2DA Categoría</option>
                                <option value="3RA Categoría">3RA Categoría</option>
                                <option value="4TA Categoría">4TA Categoría</option>
                                <option value="5TA Categoría">5TA Categoría</option>
                            </select>
                        </div>

                        {/* Género del Jugador */}
                        <div>
                            <label className="text-[10px] font-bold text-slate-450 dark:text-slate-500 mb-1 block">Género *</label>
                            <select
                                value={formGenero}
                                disabled={isPreExistingPlayer || (tournament.genero && tournament.genero !== 'Libre')}
                                onChange={(e) => setFormGenero(e.target.value)}
                                className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 rounded-lg p-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500/20 disabled:opacity-65 font-semibold"
                            >
                                <option value="Masculino">Masculino</option>
                                <option value="Femenino">Femenino</option>
                            </select>
                        </div>
                    </div>

                    {/* CLUB REPRESENTANTE */}
                    <div className="space-y-2">
                        <label className="text-[10px] font-bold text-slate-450 dark:text-slate-500 block">Representa al Club *</label>
                        <select
                            required
                            value={formClub}
                            disabled={isPreExistingPlayer}
                            onChange={(e) => {
                                const val = e.target.value;
                                setFormClub(val);
                                if (val === 'Agrega tu Club') {
                                    setShowCustomClubInput(true);
                                } else {
                                    setShowCustomClubInput(false);
                                    setCustomClub('');
                                }
                            }}
                            className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-750 dark:text-slate-200 rounded-lg p-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500/20 disabled:opacity-65"
                        >
                            <option value="">Seleccione un Club</option>
                            <option value="Academia Francisco Lopez">Academia Francisco Lopez</option>
                            <option value="Academia Navas TT">Academia Navas TT</option>
                            <option value="Armenio">Armenio</option>
                            <option value="Club Tachira">Club Tachira</option>
                            <option value="Dragon Dorado">Dragon Dorado</option>
                            <option value="Fasanaro Sport">Fasanaro Sport</option>
                            <option value="Hermandad Gallega">Hermandad Gallega</option>
                            <option value="Hogar Canario">Hogar Canario</option>
                            <option value="La Candelaria">La Candelaria</option>
                            <option value="Paracotos">Paracotos</option>
                            <option value="Parque Miranda">Parque Miranda</option>
                            <option value="San Jose">San Jose</option>
                            <option value="Tablet Pong">Tablet Pong</option>
                            <option value="The Best">The Best</option>
                            <option value="Los Proceres">Los Proceres</option>
                            <option value="UCV">UCV</option>
                            <option value="VAAC (Valle Arriba Atletic Club)">VAAC (Valle Arriba Atletic Club)</option>
                            <option value="Independiente">Independiente (Sin Club)</option>
                            <option value="Agrega tu Club">➕ Agrega tu Club (Escribir uno nuevo)</option>
                        </select>

                        {showCustomClubInput && (
                            <div className="bg-blue-500/5 p-3 rounded-lg border border-blue-500/10 space-y-1.5 animate-fade-in">
                                <label className="text-[9px] font-bold text-blue-500 uppercase block">Nombre del Nuevo Club</label>
                                <input
                                    type="text"
                                    placeholder="Escribe el nombre del club aquí..."
                                    value={customClub}
                                    onChange={(e) => setCustomClub(e.target.value)}
                                    className="w-full bg-white dark:bg-slate-950 border border-blue-500/30 text-slate-700 dark:text-slate-200 rounded-lg p-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500/40"
                                />
                                <span className="text-[8px] text-slate-400 block leading-tight">
                                    💡 Se enviará una solicitud al administrador de SIGOT para registrar este club formalmente en el sistema.
                                </span>
                            </div>
                        )}
                    </div>

                    {/* FOTO DEL JUGADOR */}
                    <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-200/60 dark:border-slate-800/80 flex flex-col sm:flex-row items-center gap-4">
                        <div className="relative">
                            {formFoto ? (
                                <img src={formFoto} alt="Preview" className="w-16 h-16 rounded-full object-cover border-2 border-blue-500 shadow-md" />
                            ) : (
                                <div className="w-16 h-16 rounded-full bg-slate-200 dark:bg-slate-850 flex items-center justify-center text-slate-400 dark:text-slate-650 text-xl font-bold shadow-xs">
                                    {formNombre && formApellido ? `${formNombre[0]}${formApellido[0]}`.toUpperCase() : '?'}
                                </div>
                            )}
                        </div>
                        <div className="flex-1 space-y-1">
                            <label className="text-[10px] font-bold text-slate-450 dark:text-slate-500 block">Fotografía del Jugador (Opcional)</label>
                            <input
                                type="file"
                                accept="image/*"
                                disabled={isPreExistingPlayer}
                                onChange={(e) => {
                                    const file = e.target.files[0];
                                    if (file) {
                                        const reader = new FileReader();
                                        reader.onloadend = () => {
                                            setFormFoto(reader.result);
                                        };
                                        reader.readAsDataURL(file);
                                    }
                                }}
                                className="text-[10px] text-slate-550 dark:text-slate-400 file:mr-3 file:py-1 file:px-2.5 file:rounded-md file:border-0 file:text-[10px] file:font-semibold file:bg-blue-500/10 file:text-blue-500 hover:file:bg-blue-500/20 file:cursor-pointer disabled:opacity-65"
                            />
                        </div>
                    </div>

                    {/* ACCIONES DEL FORMULARIO */}
                    <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800/80">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => { resetInscriptionForm(); setShowRegisterModal(false); }}
                            className="py-2 px-4 text-xs font-semibold"
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            className="py-2 px-5 text-xs font-bold"
                        >
                            {isPreExistingPlayer ? 'Inscribir Jugador' : 'Crear e Inscribir'}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Modal: QR Code */}
            <Modal
                isOpen={showQRModal}
                onClose={() => setShowQRModal(false)}
                title="Código QR para Juez"
                size="sm"
            >
                {qrCodeUrl && (
                    <div className="text-center p-2">
                        <img src={qrCodeUrl} alt="QR Code" className="mx-auto mb-4 rounded-lg border border-slate-200 p-2 bg-white" />
                        <p className="text-xs text-slate-650 mb-1 leading-relaxed">
                            Escanea este código con el móvil del juez para arbitrar.
                        </p>
                        <p className="text-[10px] text-slate-400 mb-4 font-mono">
                            ID: {selectedMatch?.match_id.substring(0, 8)}
                        </p>
                        <a
                            href={`/judge/${selectedMatch?.juez_token}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block text-xs text-blue-600 hover:text-blue-700 hover:underline font-semibold"
                        >
                            Abrir pantalla de juez →
                        </a>
                    </div>
                )}
            </Modal>

            {/* Import Modal */}
            <Modal
                isOpen={showImportModal}
                onClose={() => {
                    setShowImportModal(false);
                    setImportData('');
                }}
                title={
                    importType === 'csv' ? 'Importar desde CSV' :
                        importType === 'google' ? 'Importar desde Google Forms' :
                            'Importar Jugadores'
                }
                size="lg"
            >
                <div className="space-y-4 font-sans">
                    <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                        <p className="text-xs text-slate-605 leading-relaxed">
                            {importType === 'csv' ? (
                                <>
                                    <strong>Formato CSV esperado:</strong><br />
                                    cedula,nombre,apellido,club,ranking<br />
                                    V-12345678,Juan,Pérez,Navas TT,1200
                                </>
                            ) : (
                                <>
                                    <strong>Formato JSON esperado:</strong><br />
                                    Pega el JSON de respuestas de Google Forms
                                </>
                            )}
                        </p>
                    </div>

                    <textarea
                        className="w-full h-48 bg-slate-50 border border-slate-200 text-slate-800 rounded-lg p-3 focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono text-xs"
                        placeholder={
                            importType === 'csv'
                                ? 'Pega aquí el contenido CSV...'
                                : 'Pega aquí el JSON de Google Forms...'
                        }
                        value={importData}
                        onChange={(e) => setImportData(e.target.value)}
                    />

                    <div className="flex gap-2">
                        <Button
                            variant="primary"
                            onClick={handleImportPlayers}
                            disabled={!importData.trim()}
                            className="flex-1 py-2 text-xs font-semibold"
                        >
                            Importar Jugadores
                        </Button>
                        <Button
                            variant="ghost"
                            onClick={() => {
                                setShowImportModal(false);
                                setImportData('');
                            }}
                            className="py-2 px-3 text-xs font-semibold text-slate-500 hover:bg-slate-100"
                        >
                            Cancelar
                        </Button>
                    </div>
                </div>
            </Modal>
            <ConfirmDialog 
                isOpen={confirmConfig.isOpen}
                title={confirmConfig.title}
                message={confirmConfig.message}
                onConfirm={confirmConfig.onConfirm}
                onCancel={confirmConfig.onCancel}
                confirmText="Aceptar"
                cancelText="Cancelar"
            />
        </div>
    );
}

export default TournamentDetailPage;
