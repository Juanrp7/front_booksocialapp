import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import bibliotecaService from '../api/biblioteca.service';
import Header from '../components/Header';
import './Usuarios.css';

function Usuarios() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [usuarios, setUsuarios] = useState([]);
    const [seguidosIds, setSeguidosIds] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [followLoadingId, setFollowLoadingId] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            if (!user?.id) return;
            setLoading(true);
            try {
                // 1. Obtener todos los usuarios
                const allUsers = await bibliotecaService.getUsuarios();

                // 2. Obtener usuarios que ya sigo
                const seguidosData = await bibliotecaService.getSeguidores(user.id);
                const ids = (seguidosData.results || seguidosData || []).map(s => s.id);

                // 3. Filtrar al usuario logueado
                const others = (allUsers.results || allUsers || []).filter(u => u.id !== user.id);
                console.log('Usuarios encontrados:', others);

                // 4. Obtener estadísticas para cada usuario en paralelo
                const usersWithStats = await Promise.all(others.map(async (u) => {
                    try {
                        const stats = await bibliotecaService.getEstadisticasUsuario(u.id);
                        return { ...u, stats };
                    } catch (err) {
                        console.error(`Error fetching stats for user ${u.id}:`, err);
                        return { ...u, stats: { terminados: 0, leyendo: 0, pendientes: 0 } };
                    }
                }));

                setUsuarios(usersWithStats);
                setSeguidosIds(ids);
            } catch (err) {
                console.error('Error fetching users:', err);
                setError('No se pudo cargar la lista de usuarios.');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [user?.id]);

    const handleFollow = async (e, targetId) => {
        e.stopPropagation(); // Evitar que el clic en el botón active el clic en la tarjeta
        if (!user?.id || followLoadingId) return;

        setFollowLoadingId(targetId);
        try {
            await bibliotecaService.seguirUsuario(user.id, targetId);
            setSeguidosIds(prev => [...prev, targetId]);
        } catch (err) {
            console.error('Error following user:', err);
            alert('No se pudo seguir al usuario.');
        } finally {
            setFollowLoadingId(null);
        }
    };

    const handleCardClick = (targetId) => {
        if (seguidosIds.includes(targetId)) {
            navigate('/comunidad');
        }
    };

    return (
        <div className="usuarios-wrapper">
            <Header />
            <main className="usuarios-main">
                <header className="usuarios-page-header">
                    <h1>Descubrir Lectores</h1>
                    <p>Conecta con otros apasionados de la lectura y descubre sus bibliotecas.</p>
                </header>

                {loading ? (
                    <div className="usuarios-loading">
                        <div className="loader-premium"></div>
                        <p>Buscando lectores...</p>
                    </div>
                ) : error ? (
                    <div className="usuarios-error">
                        <p>{error}</p>
                        <button onClick={() => window.location.reload()} className="retry-btn">Reintentar</button>
                    </div>
                ) : usuarios.length > 0 ? (
                    <div className="usuarios-grid">
                        {usuarios.map(u => {
                            const isFollowing = seguidosIds.includes(u.id);
                            const name = u.nombre_completo || 'Usuario';
                            const initial = name.charAt(0).toUpperCase();

                            // Usar estadísticas reales del objeto u.stats
                            const stats = u.stats || { terminados: 0, leyendo: 0, pendientes: 0 };

                            return (
                                <div
                                    key={u.id}
                                    className={`usuario-card ${isFollowing ? 'following' : ''}`}
                                    onClick={() => handleCardClick(u.id)}
                                >
                                    <div className="user-card-header">
                                        <div className="user-avatar-large">
                                            {initial}
                                        </div>
                                        <div className="user-card-info">
                                            <h3>{name}</h3>
                                            <span className="user-handle">@{u.nombre_usuario}</span>
                                        </div>
                                    </div>

                                    <div className="user-stats-badges">
                                        <div className="stat-badge finished" title="Terminados">
                                            <span className="stat-count">{stats.terminados || 0}</span>
                                            <span className="stat-label">Leídos</span>
                                        </div>
                                        <div className="stat-badge reading" title="Leyendo">
                                            <span className="stat-count">{stats.leyendo || 0}</span>
                                            <span className="stat-label">Leyendo</span>
                                        </div>
                                        <div className="stat-badge pending" title="Pendientes">
                                            <span className="stat-count">{stats.pendientes || 0}</span>
                                            <span className="stat-label">Pendientes</span>
                                        </div>
                                    </div>

                                    {!isFollowing && (
                                        <button
                                            className="btn-follow-user"
                                            onClick={(e) => handleFollow(e, u.id)}
                                            disabled={followLoadingId === u.id}
                                        >
                                            {followLoadingId === u.id ? 'Siguiendo...' : 'Seguir'}
                                        </button>
                                    )}

                                    {isFollowing && (
                                        <div className="following-tag">
                                            <span>✓ Siguiendo</span>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="usuarios-empty">
                        <p>No se encontraron otros usuarios en el sistema.</p>
                    </div>
                )}
            </main>
        </div>
    );
}

export default Usuarios;
