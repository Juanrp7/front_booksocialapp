import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import bibliotecaService from '../api/biblioteca.service';
import BookCard from '../components/BookCard';
import BookDetailModal from '../components/BookDetailModal';
import Header from '../components/Header';

import './MiBiblioteca.css';

function MiBiblioteca() {
    const { user } = useAuth();
    const [lecturas, setLecturas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeTab, setActiveTab] = useState('todos');

    const [selectedLectura, setSelectedLectura] = useState(null);
    const [showModal, setShowModal] = useState(false);

    // Estado para notificaciones (Toast)
    const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

    useEffect(() => {
        fetchLecturas();
    }, [user.id]);

    const fetchLecturas = async () => {
        setLoading(true);
        setError(null);
        try {
            // Obtener lecturas y reseñas en paralelo
            const [data, resenas] = await Promise.all([
                bibliotecaService.getLecturas(user.id),
                bibliotecaService.getResenasPorUsuario(user.id)
            ]);

            const lecturasRaw = data.results || data || [];

            // Mapear lecturas para incluir el rating de la reseña
            const lecturasConRating = lecturasRaw.map(l => {
                const resena = resenas.find(r => r.libro === l.libro);
                return {
                    ...l,
                    rating: resena ? resena.rating : 0
                };
            });

            setLecturas(lecturasConRating);
        } catch (err) {
            console.error('Error al cargar lecturas:', err);
            setError('No se pudieron cargar tus libros. Por favor, intenta de nuevo.');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (lectura) => {
        setSelectedLectura(lectura);
        setShowModal(true);
    };

    const handleUpdateSuccess = (message) => {
        fetchLecturas(); // Recargar la lista
        showToast(message);
    };

    const showToast = (message, type = 'success') => {
        setToast({ show: true, message, type });
        setTimeout(() => {
            setToast({ show: false, message: '', type: 'success' });
        }, 4000);
    };

    const categorizedBooks = useMemo(() => {
        return {
            leyendo: lecturas.filter(l => l.estado === 'leyendo'),
            terminado: lecturas.filter(l => l.estado === 'terminado'),
            pendiente: lecturas.filter(l => l.estado === 'pendiente')
        };
    }, [lecturas]);

    const filteredBooks = useMemo(() => {
        if (activeTab === 'todos') return lecturas;
        return lecturas.filter(l => l.estado === activeTab);
    }, [lecturas, activeTab]);

    const stats = [
        { label: 'Leyendo', value: categorizedBooks.leyendo.length, icon: '📖' },
        { label: 'Leídos', value: categorizedBooks.terminado.length, icon: '✅' },
        { label: 'Pendientes', value: categorizedBooks.pendiente.length, icon: '⏳' },
        { label: 'Total', value: lecturas.length, icon: '📚' }
    ];

    if (loading) {
        return (
            <div className="biblioteca-wrapper">
                <Header />
                <div className="loading-overlay">
                    <div className="loader-premium"></div>
                    <p>Organizando tu estantería...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="biblioteca-wrapper">
            <Header />
            <main className="biblioteca-main">

                <section className="stats-dashboard">
                    {stats.map((stat, index) => (
                        <div key={index} className="stat-card-premium">
                            <div className="stat-card-icon">{stat.icon}</div>
                            <div className="stat-card-info">
                                <span className="stat-card-value">{stat.value}</span>
                                <span className="stat-card-label">{stat.label}</span>
                            </div>
                        </div>
                    ))}
                </section>

                <section className="library-content">
                    <div className="tabs-header">
                        <div className="tabs-list">
                            <button
                                className={`tab-btn ${activeTab === 'todos' ? 'active' : ''}`}
                                onClick={() => setActiveTab('todos')}
                            >
                                Todos ({lecturas.length})
                            </button>
                            <button
                                className={`tab-btn ${activeTab === 'leyendo' ? 'active' : ''}`}
                                onClick={() => setActiveTab('leyendo')}
                            >
                                Leyendo ({categorizedBooks.leyendo.length})
                            </button>
                            <button
                                className={`tab-btn ${activeTab === 'terminado' ? 'active' : ''}`}
                                onClick={() => setActiveTab('terminado')}
                            >
                                Terminados ({categorizedBooks.terminado.length})
                            </button>
                            <button
                                className={`tab-btn ${activeTab === 'pendiente' ? 'active' : ''}`}
                                onClick={() => setActiveTab('pendiente')}
                            >
                                Pendientes ({categorizedBooks.pendiente.length})
                            </button>
                        </div>
                    </div>

                    {error ? (
                        <div className="error-card">
                            <p>{error}</p>
                            <button onClick={fetchLecturas} className="retry-btn">Reintentar</button>
                        </div>
                    ) : filteredBooks.length > 0 ? (
                        <div className="books-premium-grid">
                            {filteredBooks.map(lectura => (
                                <BookCard
                                    key={lectura.id}
                                    lectura={lectura}
                                    onClick={handleOpenModal}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="empty-library-state">
                            <div className="empty-icon">📂</div>
                            <h3>No hay libros aquí</h3>
                            <p>Parece que aún no tienes libros en esta categoría.</p>
                        </div>
                    )}
                </section>

                {showModal && selectedLectura && (
                    <BookDetailModal
                        lectura={selectedLectura}
                        onClose={() => setShowModal(false)}
                        onUpdateSuccess={handleUpdateSuccess}
                    />
                )}

                {/* Toast Notification Premium */}
                {toast.show && (
                    <div className={`toast-premium ${toast.type} ${toast.show ? 'show' : ''}`}>
                        <div className="toast-icon">
                            {toast.type === 'success' ? '✅' : 'ℹ️'}
                        </div>
                        <div className="toast-content">
                            <p>{toast.message}</p>
                        </div>
                        <button className="toast-close" onClick={() => setToast({ ...toast, show: false })}>✕</button>
                    </div>
                )}
            </main>
        </div>
    );
}

export default MiBiblioteca;
