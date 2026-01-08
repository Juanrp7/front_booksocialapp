import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Register.css';

function Register() {
    const [formData, setFormData] = useState({
        nombre_usuario: '',
        email: '',
        password: '',
        nombre_completo: '',
        perfil_publico: true,
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        const result = await register(formData);

        if (result.success) {
            navigate('/home');
        } else {
            setError(result.error);
        }

        setLoading(false);
    };

    return (
        <div className="register-container">
            <div className="register-box">
                <h1>📚 BookSocialApp</h1>
                <p>Crea tu cuenta y comienza a compartir</p>

                {error && <div className="error-message">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label htmlFor="nombre_usuario">Nombre de Usuario</label>
                        <input
                            type="text"
                            id="nombre_usuario"
                            name="nombre_usuario"
                            placeholder="usuario123"
                            value={formData.nombre_usuario}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label htmlFor="email">Correo Electrónico</label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            placeholder="tu@email.com"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label htmlFor="password">Contraseña</label>
                        <input
                            type="password"
                            id="password"
                            name="password"
                            placeholder="••••••••"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label htmlFor="nombre_completo">Nombre Completo</label>
                        <input
                            type="text"
                            id="nombre_completo"
                            name="nombre_completo"
                            placeholder="Juan Pérez"
                            value={formData.nombre_completo}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="checkbox-group">
                        <input
                            type="checkbox"
                            id="perfil_publico"
                            name="perfil_publico"
                            checked={formData.perfil_publico}
                            onChange={handleChange}
                        />
                        <label htmlFor="perfil_publico">Perfil público</label>
                    </div>

                    <button type="submit" className="btn" disabled={loading}>
                        {loading ? 'Registrando...' : 'Crear Cuenta'}
                    </button>

                    <div className="login-link">
                        ¿Ya tienes cuenta? <Link to="/login">Inicia sesión aquí</Link>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default Register;
