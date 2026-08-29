import React, { useState, useEffect } from 'react';
import Button from './ui/Button';

// Lista de Clubes Oficiales
const OFFICIAL_CLUBS = [
    "Academia Francisco Lopez",
    "Academia Navas TT",
    "Armenio",
    "Club Tachira",
    "Dragon Dorado",
    "Fasanaro Sport",
    "Hermandad Gallega",
    "Hogar Canario",
    "La Candelaria",
    "Paracotos",
    "Parque Miranda",
    "San Jose",
    "Tablet Pong",
    "The Best",
    "Los Proceres",
    "UCV",
    "VAAC (Valle Arriba Atletic Club)",
    "Independiente"
];

const ADMIN_EMAIL = 'sigot.oficial@gmail.com';

export function PlayerForm({ onSubmit, onCancel, initialData = null, existingPlayers = [] }) {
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

    // Extraer número de cédula limpio y tipo
    const parseIdNacional = (idNac) => {
        if (!idNac) return { type: 'V', num: '' };
        const parts = idNac.split('-');
        if (parts.length > 1) {
            return { type: parts[0], num: formatCedula(parts[1]) };
        }
        return { type: 'V', num: formatCedula(idNac) };
    };

    const idData = parseIdNacional(initialData?.id_nacional);

    // Estados del formulario
    const [idType, setIdType] = useState(idData.type);
    const [idNumber, setIdNumber] = useState(idData.num);
    const [nombre, setNombre] = useState(initialData?.nombre || '');
    const [apellido, setApellido] = useState(initialData?.apellido || '');
    const [fechaNacimiento, setFechaNacimiento] = useState(initialData?.fecha_nacimiento || '');
    const [edad, setEdad] = useState(initialData?.edad || calculateAge(initialData?.fecha_nacimiento) || '');
    const [telefono, setTelefono] = useState(initialData?.telefono || '');
    const [instagram, setInstagram] = useState(initialData?.instagram || '');
    const [club, setClub] = useState(initialData?.club || '');
    const [customClub, setCustomClub] = useState('');
    const [showCustomClubInput, setShowCustomClubInput] = useState(false);
    const [categoria, setCategoria] = useState(initialData?.categoria || 'Libre');
    const [ranking, setRanking] = useState(initialData?.ranking !== undefined ? initialData?.ranking : (initialData?.elo !== undefined ? initialData.elo : 0));
    const [foto, setFoto] = useState(initialData?.foto || initialData?.foto_url || '');
    const [genero, setGenero] = useState(initialData?.genero || 'Masculino');
    
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    // Actualizar edad si cambia la fecha de nacimiento
    useEffect(() => {
        if (fechaNacimiento) {
            setEdad(calculateAge(fechaNacimiento));
        }
    }, [fechaNacimiento]);

    const validate = () => {
        const newErrors = {};

        if (!nombre.trim()) newErrors.nombre = 'El nombre es obligatorio';
        if (!apellido.trim()) newErrors.apellido = 'El apellido es obligatorio';
        
        const rawId = idNumber.replace(/\D/g, '');
        if (rawId.length < 7 || rawId.length > 8) {
            newErrors.idNumber = 'El ID de Venezuela debe contener entre 7 y 8 dígitos';
        } else if (!initialData) {
            // Verificar duplicados de ID nacional
            const fullId = `${idType}-${idNumber}`;
            const isDuplicate = existingPlayers.some(p => p.id_nacional === fullId || p.id_nacional === idNumber);
            if (isDuplicate) {
                newErrors.idNumber = 'Este ID de jugador ya está registrado';
            }
        }

        if (!fechaNacimiento) newErrors.fechaNacimiento = 'La fecha de nacimiento es obligatoria';
        if (!telefono) newErrors.telefono = 'El teléfono es obligatorio';
        if (!club) newErrors.club = 'El club es obligatorio';
        
        if (club === 'Agrega tu Club' && !customClub.trim()) {
            newErrors.customClub = 'Debes ingresar el nombre del nuevo club';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validate()) return;

        setLoading(true);

        try {
            const finalClub = club === 'Agrega tu Club' ? customClub.trim() : club;
            const fullId = `${idType}-${idNumber}`;

            const playerData = {
                id_nacional: fullId,
                nombre: nombre.trim(),
                apellido: apellido.trim(),
                fecha_nacimiento: fechaNacimiento,
                edad: parseInt(edad),
                telefono: telefono,
                instagram: instagram.trim(),
                club: finalClub,
                ranking: parseInt(ranking),
                foto: foto,
                categoria: categoria,
                genero: genero
            };

            // Simular correo al administrador si se agrega club
            if (club === 'Agrega tu Club') {
                alert(`📧 Solicitud enviada a ${ADMIN_EMAIL} para autorizar el club: "${finalClub}"`);
            }

            await onSubmit(playerData);
        } catch (error) {
            console.error('Error submitting player form:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4 text-slate-800 dark:text-slate-200">
            {/* ID Cédula (Venezuela format) */}
            <div className="grid grid-cols-3 gap-3">
                <div>
                    <label className="text-[10px] font-bold text-slate-450 dark:text-slate-500 mb-1 block">Tipo</label>
                    <select
                        value={idType}
                        disabled={initialData !== null}
                        onChange={(e) => setIdType(e.target.value)}
                        className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 rounded-lg p-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500/20 disabled:opacity-65"
                    >
                        <option value="V">V - Venezolano</option>
                        <option value="E">E - Extranjero</option>
                    </select>
                </div>
                <div className="col-span-2">
                    <label className="text-[10px] font-bold text-slate-450 dark:text-slate-500 mb-1 block">Número de Cédula *</label>
                    <input
                        type="text"
                        required
                        disabled={initialData !== null}
                        placeholder="Ej: 12.345.678"
                        value={idNumber}
                        onChange={(e) => setIdNumber(formatCedula(e.target.value))}
                        className={`w-full bg-white dark:bg-slate-950 border ${errors.idNumber ? 'border-red-500' : 'border-slate-200 dark:border-slate-800'} text-slate-700 dark:text-slate-200 rounded-lg p-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500/20 disabled:opacity-65 font-mono`}
                    />
                    {errors.idNumber && (
                        <p className="text-[9px] text-red-500 mt-1">{errors.idNumber}</p>
                    )}
                </div>
            </div>

            {/* Nombre y Apellido */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                    <label className="text-[10px] font-bold text-slate-450 dark:text-slate-500 mb-1 block">Nombre *</label>
                    <input
                        type="text"
                        required
                        placeholder="Ej: Juan"
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                        className={`w-full bg-white dark:bg-slate-950 border ${errors.nombre ? 'border-red-500' : 'border-slate-200 dark:border-slate-800'} text-slate-700 dark:text-slate-200 rounded-lg p-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500/20`}
                    />
                    {errors.nombre && (
                        <p className="text-[9px] text-red-500 mt-1">{errors.nombre}</p>
                    )}
                </div>
                <div>
                    <label className="text-[10px] font-bold text-slate-450 dark:text-slate-500 mb-1 block">Apellido *</label>
                    <input
                        type="text"
                        required
                        placeholder="Ej: Pérez"
                        value={apellido}
                        onChange={(e) => setApellido(e.target.value)}
                        className={`w-full bg-white dark:bg-slate-950 border ${errors.apellido ? 'border-red-500' : 'border-slate-200 dark:border-slate-800'} text-slate-700 dark:text-slate-200 rounded-lg p-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500/20`}
                    />
                    {errors.apellido && (
                        <p className="text-[9px] text-red-500 mt-1">{errors.apellido}</p>
                    )}
                </div>
            </div>

            {/* Datos de contacto y nacimiento */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-1">
                    <label className="text-[10px] font-bold text-slate-450 dark:text-slate-500 mb-1 block">Fecha de Nacimiento *</label>
                    <input
                        type="date"
                        required
                        value={fechaNacimiento}
                        onChange={(e) => setFechaNacimiento(e.target.value)}
                        className={`w-full bg-white dark:bg-slate-950 border ${errors.fechaNacimiento ? 'border-red-500' : 'border-slate-200 dark:border-slate-800'} text-slate-700 dark:text-slate-200 rounded-lg p-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500/20`}
                    />
                    {errors.fechaNacimiento && (
                        <p className="text-[9px] text-red-500 mt-1">{errors.fechaNacimiento}</p>
                    )}
                </div>
                <div>
                    <label className="text-[10px] font-bold text-slate-450 dark:text-slate-500 mb-1 block">Edad (Calculada) *</label>
                    <input
                        type="number"
                        readOnly
                        placeholder="Automática"
                        value={edad}
                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-400 rounded-lg p-2.5 text-xs focus:outline-none cursor-not-allowed font-semibold"
                    />
                </div>
                <div>
                    <label className="text-[10px] font-bold text-slate-450 dark:text-slate-500 mb-1 block">Número de Contacto *</label>
                    <input
                        type="text"
                        required
                        placeholder="Ej: 04121234567"
                        value={telefono}
                        onChange={(e) => setTelefono(formatPhone(e.target.value))}
                        className={`w-full bg-white dark:bg-slate-950 border ${errors.telefono ? 'border-red-500' : 'border-slate-200 dark:border-slate-800'} text-slate-700 dark:text-slate-200 rounded-lg p-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500/20 font-mono`}
                    />
                    {errors.telefono && (
                        <p className="text-[9px] text-red-500 mt-1">{errors.telefono}</p>
                    )}
                </div>
            </div>

            {/* Instagram, Categoría y Género */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                    <label className="text-[10px] font-bold text-slate-450 dark:text-slate-500 mb-1 block">Instagram (Opcional)</label>
                    <input
                        type="text"
                        placeholder="Ej: @mi_usuario"
                        value={instagram}
                        onChange={(e) => setInstagram(e.target.value)}
                        className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-750 dark:text-slate-200 rounded-lg p-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500/20"
                    />
                </div>
                <div>
                    <label className="text-[10px] font-bold text-slate-450 dark:text-slate-500 mb-1 block">Categoría *</label>
                    <select
                        value={categoria}
                        onChange={(e) => setCategoria(e.target.value)}
                        className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 rounded-lg p-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500/20"
                    >
                        <option value="Libre">Libre</option>
                        <option value="1RA Categoría">1RA Categoría</option>
                        <option value="2DA Categoría">2DA Categoría</option>
                        <option value="3RA Categoría">3RA Categoría</option>
                        <option value="4TA Categoría">4TA Categoría</option>
                        <option value="5TA Categoría">5TA Categoría</option>
                    </select>
                </div>
                <div>
                    <label className="text-[10px] font-bold text-slate-450 dark:text-slate-500 mb-1 block">Género *</label>
                    <select
                        value={genero}
                        onChange={(e) => setGenero(e.target.value)}
                        className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 rounded-lg p-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500/20"
                    >
                        <option value="Masculino">Masculino</option>
                        <option value="Femenino">Femenino</option>
                    </select>
                </div>
            </div>

            {/* Club Representante */}
            <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-450 dark:text-slate-500 block">Representa al Club *</label>
                <select
                    required
                    value={showCustomClubInput ? 'Agrega tu Club' : club}
                    onChange={(e) => {
                        const val = e.target.value;
                        if (val === 'Agrega tu Club') {
                            setShowCustomClubInput(true);
                            setClub('Agrega tu Club');
                        } else {
                            setShowCustomClubInput(false);
                            setClub(val);
                            setCustomClub('');
                        }
                    }}
                    className={`w-full bg-white dark:bg-slate-950 border ${errors.club ? 'border-red-500' : 'border-slate-200 dark:border-slate-800'} text-slate-750 dark:text-slate-200 rounded-lg p-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500/20`}
                >
                    <option value="">Seleccione un Club</option>
                    {OFFICIAL_CLUBS.map((cName) => (
                        <option key={cName} value={cName}>{cName}</option>
                    ))}
                    <option value="Agrega tu Club">➕ Agrega tu Club (Escribir uno nuevo)</option>
                </select>
                {errors.club && (
                    <p className="text-[9px] text-red-500 mt-1">{errors.club}</p>
                )}

                {showCustomClubInput && (
                    <div className="bg-blue-500/5 p-3 rounded-lg border border-blue-500/10 space-y-1.5 animate-fade-in">
                        <label className="text-[9px] font-bold text-blue-500 uppercase block">Nombre del Nuevo Club</label>
                        <input
                            type="text"
                            placeholder="Escribe el nombre del club aquí..."
                            value={customClub}
                            onChange={(e) => setCustomClub(e.target.value)}
                            className={`w-full bg-white dark:bg-slate-950 border ${errors.customClub ? 'border-red-500' : 'border-blue-500/30'} text-slate-700 dark:text-slate-200 rounded-lg p-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500/40`}
                        />
                        {errors.customClub && (
                            <p className="text-[9px] text-red-500 mt-1">{errors.customClub}</p>
                        )}
                    </div>
                )}
            </div>

            {/* Ranking y Foto */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                <div>
                    <label className="text-[10px] font-bold text-slate-450 dark:text-slate-500 mb-1 block">Puntos de Ranking</label>
                    <input
                        type="number"
                        min="0"
                        max="3000"
                        value={ranking}
                        onChange={(e) => setRanking(e.target.value)}
                        className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 rounded-lg p-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500/20"
                    />
                </div>
                <div className="sm:col-span-2 flex items-center gap-3">
                    <div className="relative flex-shrink-0">
                        {foto ? (
                            <img src={foto} alt="Preview" className="w-12 h-12 rounded-full object-cover border border-blue-500" />
                        ) : (
                            <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-slate-850 flex items-center justify-center text-slate-450 dark:text-slate-650 text-sm font-bold">
                                {nombre && apellido ? `${nombre[0]}${apellido[0]}`.toUpperCase() : '?'}
                            </div>
                        )}
                    </div>
                    <div className="flex-1">
                        <label className="text-[10px] font-bold text-slate-450 dark:text-slate-500 mb-1 block">Fotografía del Jugador (Opcional)</label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                                const file = e.target.files[0];
                                if (file) {
                                    const reader = new FileReader();
                                    reader.onloadend = () => {
                                        setFoto(reader.result);
                                    };
                                    reader.readAsDataURL(file);
                                }
                            }}
                            className="text-[10px] text-slate-550 dark:text-slate-400 file:mr-3 file:py-1 file:px-2.5 file:rounded-md file:border-0 file:text-[10px] file:font-semibold file:bg-blue-500/10 file:text-blue-500 hover:file:bg-blue-500/20 file:cursor-pointer"
                        />
                    </div>
                </div>
            </div>

            {/* Acciones */}
            <div className="flex gap-3 pt-4 border-t border-slate-100 dark:border-slate-800/80">
                <Button
                    type="submit"
                    variant="primary"
                    loading={loading}
                    className="flex-1 py-2 text-xs font-bold"
                >
                    {initialData ? 'Actualizar Jugador' : 'Agregar Jugador'}
                </Button>
                <Button
                    type="button"
                    variant="secondary"
                    onClick={onCancel}
                    disabled={loading}
                    className="py-2 px-4 text-xs font-semibold"
                >
                    Cancelar
                </Button>
            </div>
        </form>
    );
}

export default PlayerForm;
