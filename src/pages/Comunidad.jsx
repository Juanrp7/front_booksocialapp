import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import bibliotecaService from '../api/biblioteca.service';
import Header from '../components/Header';
import BookCard from '../components/BookCard';
import ReviewDetailModal from '../components/ReviewDetailModal';
import './Comunidad.css';

function Comunidad() {
    const { user } = useAuth();
    const [feed, setFeed] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedItem, setSelectedItem] = useState(null);
    const [selectedResena, setSelectedResena] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [loadingReview, setLoadingReview] = useState(false);

    useEffect(() => {
        const fetchCommunityFeed = async () => {
            if (!user || !user.id) return;

            setLoading(true);
            setError(null);
            try {
                // 1. Obtener seguidores del usuario actual
                const seguidores = await bibliotecaService.getSeguidores(user.id);

                // 2. Para cada seguidor, obtener sus lecturas y reseñas en paralelo
                const feedPromises = seguidores.map(async (follower) => {
                    try {
                        const [lecturasData, resenas] = await Promise.all([
                            bibliotecaService.getLecturas(follower.id),
                            bibliotecaService.getResenasPorUsuario(follower.id)
                        ]);

                        const lecturas = lecturasData.results || lecturasData || [];

                        // Añadimos la información del dueño y el rating a cada lectura
                        return lecturas.map(l => {
                            const resena = resenas.find(r => r.libro === l.libro);
                            return {
                                ...l,
                                follower_name: follower.nombre_completo || follower.nombre_usuario,
                                follower_username: follower.nombre_usuario,
                                rating: resena ? resena.rating : 0
                            };
                        });
                    } catch (err) {
                        console.error(`Error fetching data for follower ${follower.id}:`, err);
                        return [];
                    }
                });

                const results = await Promise.all(feedPromises);

                // 3. Aplanar la lista
                const flatFeed = results.flat();

                setFeed(flatFeed);
            } catch (err) {
                console.error('Error fetching community feed:', err);
                setError('No se pudo cargar la actividad de la comunidad.');
            } finally {
                setLoading(false);
            }
        };

        fetchCommunityFeed();
    }, [user.id]);

    const handleCardClick = async (item) => {
        setSelectedItem(item);
        setModalOpen(true);
        setLoadingReview(true);
        setSelectedResena(null);

        try {
            // Buscamos las reseñas del dueño del libro
            const resenas = await bibliotecaService.getResenasPorUsuario(item.usuario);
            // Buscamos la reseña específica para este libro
            // Usamos item.libro_id para identificar el libro
            const resenaEncontrada = resenas.find(r => r.libro === item.libro);
            setSelectedResena(resenaEncontrada);
        } catch (err) {
            console.error('Error fetching review:', err);
        } finally {
            setLoadingReview(false);
        }
    };

    return (
        <div className="comunidad-wrapper">
            <Header />
            <main className="comunidad-main">
                <header className="comunidad-header">
                    <h1>Comunidad</h1>
                    <p>Descubre qué están leyendo tus seguidores</p>
                </header>

                {loading ? (
                    <div className="community-loading">
                        <div className="loader-premium"></div>
                        <p>Cargando actividad de la comunidad...</p>
                    </div>
                ) : error ? (
                    <div className="community-error">
                        <p>{error}</p>
                        <button onClick={() => window.location.reload()} className="retry-btn">Reintentar</button>
                    </div>
                ) : feed.length > 0 ? (
                    <div className="community-grid">
                        {feed.map((item, index) => (
                            <BookCard
                                key={`${item.id}-${index}`}
                                lectura={item}
                                onClick={() => handleCardClick(item)}
                                ownerName={item.follower_name}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="community-empty">
                        <div className="empty-icon">👥</div>
                        <h3>Tu comunidad está tranquila</h3>
                        <p>Tus seguidores aún no han registrado lecturas públicas.</p>
                    </div>
                )}
            </main>

            {modalOpen && selectedItem && (
                <ReviewDetailModal
                    lectura={selectedItem}
                    resena={selectedResena}
                    onClose={() => {
                        setModalOpen(false);
                        setSelectedItem(null);
                        setSelectedResena(null);
                    }}
                />
            )}
        </div>
    );
}

export default Comunidad;
