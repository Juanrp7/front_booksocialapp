import axiosInstance from './axios.config';

const bibliotecaService = {
    /**
     * Obtener las lecturas de un usuario
     * @param {number} usuarioId - ID del usuario
     * @param {number} page - Número de página para paginación
     * @returns {Promise} - Promesa con los datos de las lecturas
     */
    getLecturas: async (usuarioId, page = 1) => {
        try {
            const response = await axiosInstance.get(`/lecturas`, {
                params: {
                    usuario: usuarioId,
                    page: page
                }
            });
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    /**
     * Obtener todas las categorías
     */
    getCategorias: async () => {
        try {
            const response = await axiosInstance.get('/categorias');
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    /**
     * Crear un nuevo autor
     */
    createAutor: async (autorData) => {
        try {
            const response = await axiosInstance.post('/autores/', autorData);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    /**
     * Obtener todos los autores
     */
    getAutores: async () => {
        try {
            const response = await axiosInstance.get('/autores/');
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    /**
     * Crear un nuevo libro
     */
    createLibro: async (libroData) => {
        try {
            const response = await axiosInstance.post('/libros/', libroData);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    /**
     * Crear una nueva lectura
     */
    createLectura: async (lecturaData) => {
        try {
            const response = await axiosInstance.post('/lecturas/', lecturaData);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    /**
     * Actualizar una lectura existente
     */
    updateLectura: async (lecturaId, lecturaData) => {
        try {
            const response = await axiosInstance.patch(`/lecturas/${lecturaId}/`, lecturaData);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    /**
     * Obtener detalle de un autor
     */
    getAutor: async (autorId) => {
        try {
            const response = await axiosInstance.get(`/autores/${autorId}/`);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    /**
     * Obtener los seguidores de un usuario
     */
    getSeguidores: async (usuarioId) => {
        try {
            const response = await axiosInstance.get(`/usuarios/${usuarioId}/seguidores/`);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    /**
     * Obtener las reseñas de un usuario
     */
    getResenasPorUsuario: async (usuarioId) => {
        try {
            const response = await axiosInstance.get(`/resenas/por_usuario/`, {
                params: { usuario_id: usuarioId }
            });
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    /**
     * Crear una nueva reseña
     */
    createResena: async (resenaData) => {
        try {
            const response = await axiosInstance.post('/resenas/', resenaData);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    /**
     * Actualizar una reseña existente
     */
    updateResena: async (resenaId, resenaData) => {
        try {
            const response = await axiosInstance.patch(`/resenas/${resenaId}/`, resenaData);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    /**
     * Obtener todos los usuarios
     */
    getUsuarios: async () => {
        try {
            const response = await axiosInstance.get('/usuarios/');
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    /**
     * Seguir a un usuario
     * @param {number} logueadoId - ID del usuario que sigue
     * @param {number} targetId - ID del usuario a ser seguido
     */
    seguirUsuario: async (logueadoId, targetId) => {
        try {
            const response = await axiosInstance.post(`/usuarios/${logueadoId}/seguir/`, {
                usuario_id: targetId
            });
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    /**
     * Obtener estadísticas de lectura de un usuario
     * @param {number} usuarioId - ID del usuario
     */
    getEstadisticasUsuario: async (usuarioId) => {
        try {
            const response = await axiosInstance.get(`/lecturas/estadisticas-usuario/`, {
                params: { usuario_id: usuarioId }
            });
            return response.data;
        } catch (error) {
            throw error;
        }
    }
};

export default bibliotecaService;
