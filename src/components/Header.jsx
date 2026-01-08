import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Header.css';

const Header = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <header className="main-header">
            <div className="header-content">
                <Link to="/home" className="header-logo">
                    <span className="logo-icon">📚</span>
                    <span className="logo-text">BookSocial</span>
                </Link>

                <nav className="header-nav">
                    <Link to="/mi-biblioteca" className="nav-link">Mi Biblioteca</Link>
                    <Link to="/explorar" className="nav-link">Explorar</Link>
                    <Link to="/usuarios" className="nav-link">Usuarios</Link>
                </nav>

                <div className="header-user-actions">
                    <div className="user-profile-summary">
                        <div className="user-avatar-small">
                            {user?.nombre_completo?.[0]?.toUpperCase() || 'U'}
                        </div>
                        <span className="user-display-name">{user?.nombre_completo || 'Usuario'}</span>
                    </div>
                    <button onClick={handleLogout} className="logout-btn-header" title="Cerrar Sesión">
                        <span className="logout-icon">🚪</span>
                    </button>
                </div>
            </div>
        </header>
    );
};

export default Header;
