import { useState, useEffect } from 'react';
import { saveToStorage, getFromStorage } from '../services/storageService';

/**
 * Hook personalizado para usar LocalStorage con React state
 * @param {string} key - Clave de almacenamiento
 * @param {any} initialValue - Valor inicial
 * @returns {Array} [value, setValue, removeValue]
 */
export function useLocalStorage(key, initialValue) {
    // Obtener valor inicial del storage o usar el proporcionado
    const [storedValue, setStoredValue] = useState(() => {
        try {
            const item = getFromStorage(key);
            return item !== null ? item : initialValue;
        } catch (error) {
            console.error('Error loading from storage:', error);
            return initialValue;
        }
    });

    // Función para actualizar el valor
    const setValue = (value) => {
        try {
            // Permitir que value sea una función como en useState
            const valueToStore = value instanceof Function ? value(storedValue) : value;

            setStoredValue(valueToStore);
            saveToStorage(key, valueToStore);
        } catch (error) {
            console.error('Error saving to storage:', error);
        }
    };

    // Función para remover el valor
    const removeValue = () => {
        try {
            setStoredValue(initialValue);
            localStorage.removeItem(`sigot_${key}`);
        } catch (error) {
            console.error('Error removing from storage:', error);
        }
    };

    return [storedValue, setValue, removeValue];
}

export default useLocalStorage;
