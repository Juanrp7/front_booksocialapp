import axiosInstance from './axios.config';

const authService = {
    // Login
    login: async (username_or_email, password) => {
        try {
            const response = await axiosInstance.post('/auth/login/', {
                username_or_email,
                password,
            });
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    // Register
    register: async (userData) => {
        try {
            const response = await axiosInstance.post('/auth/register/', userData);
            return response.data;
        } catch (error) {
            throw error;
        }
    },
};

export default authService;
