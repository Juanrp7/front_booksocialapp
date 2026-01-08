import axios from 'axios';
import { getToken } from '../utils/storage';

// Configuración base de axios
const axiosInstance = axios.create({
    baseURL: 'http://localhost:8000/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Interceptor para agregar token a las peticiones
axiosInstance.interceptors.request.use(
    (config) => {
        const token = getToken();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Interceptor para manejar respuestas de error
axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response) {
            // El servidor respondió con un código de error
            const errorMessage = error.response.data?.message ||
                error.response.data?.error ||
                'Error en la petición';
            return Promise.reject(new Error(errorMessage));
        } else if (error.request) {
            // La petición fue hecha pero no hubo respuesta
            return Promise.reject(new Error('No se pudo conectar con el servidor'));
        } else {
            // Error al configurar la petición
            return Promise.reject(error);
        }
    }
);

export default axiosInstance;
