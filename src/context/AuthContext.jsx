import { createContext, useContext, useState, useEffect } from 'react';
import authService from '../api/auth.service';
import { saveToken, getToken, saveUser, getUser, clearAuth } from '../utils/storage';

//Crea el contexto vacío. Este será el "contenedor" que almacenará el estado de autenticación.
const AuthContext = createContext(null);

//Este es un componente proveedor que envuelve toda la app y proporciona el estado de autenticación
export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null); //Almacena el usuario autenticado
    const [token, setToken] = useState(null); //Almacena el token de autenticación
    const [isAuthenticated, setIsAuthenticated] = useState(false); //Indica si el usuario está autenticado
    const [loading, setLoading] = useState(true); //Indica si se está cargando el estado de autenticación

    // Restaurar sesión al cargar la app
    useEffect(() => {
        const storedToken = getToken(); //Obtiene el token guardado
        const storedUser = getUser(); //Obtiene el usuario guardado

        if (storedToken && storedUser) { //Si hay token y usuario guardados
            setToken(storedToken); //Establece el token
            setUser(storedUser); //Establece el usuario
            setIsAuthenticated(true); //Establece que el usuario está autenticado
        }
        setLoading(false); //Indica que se ha cargado el estado de autenticación
    }, []);

    const login = async (username_or_email, password) => {
        try {
            // 1. Llama al servicio que hace POST al backend
            const data = await authService.login(username_or_email, password);

            // 2. Extrae el token (puede venir como 'token', 'access' o 'access_token')
            const authToken = data.token || data.access || data.access_token;

            // 3. Extrae el usuario (puede venir como 'user' o 'user_data')
            const userData = data.usuario || { username: username_or_email };

            // 4. Guarda el token y el usuario en localStorage
            saveToken(authToken);
            saveUser(userData);

            // 5. Actualiza el estado de React
            setToken(authToken); //Establece el token
            setUser(userData); //Establece el usuario
            setIsAuthenticated(true); //Establece que el usuario está autenticado

            return { success: true, data };
        } catch (error) {
            return { success: false, error: error.message };
        }
    };

    const register = async (userData) => {
        try {
            // Recibe un objeto completo userData con todos los campos del registro
            // Hace POST a /auth/register/ en lugar de /auth/login/
            const data = await authService.register(userData);

            const authToken = data.token || data.access || data.access_token;
            const user = data.user || { username: userData.nombre_usuario };

            saveToken(authToken);
            saveUser(user);

            setToken(authToken);
            setUser(user);
            setIsAuthenticated(true);

            return { success: true, data };
        } catch (error) {
            return { success: false, error: error.message };
        }
    };

    const logout = () => {
        clearAuth(); //Limpia localStorage
        setToken(null); //Limpia el estado de token
        setUser(null); //Limpia el estado de usuario
        setIsAuthenticated(false); //Marca como NO autenticado
    };

    //Este objeto contiene todo lo que queremos compartir con el resto de la aplicación
    const value = {
        //Estados
        user,
        token,
        isAuthenticated,
        loading,
        //Funciones
        login,
        register,
        logout,
    };
    /**
     * AuthContext.Provider envuelve los componentes hijos (children)
     * Pasa el objeto value a todos los descendientes
     * Los children son toda nuestra app (configurado en App.jsx)
     */
    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
    //Hook personalizado para acceder al contexto de autenticación
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth debe ser usado dentro de un AuthProvider');
    }
    return context;
};
