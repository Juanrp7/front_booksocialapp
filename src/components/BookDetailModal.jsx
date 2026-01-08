import { useState, useEffect } from 'react';
import bibliotecaService from '../api/biblioteca.service';
import { useAuth } from '../context/AuthContext';
import ReviewEditorModal from './ReviewEditorModal';
import './BookDetailModal.css';

function BookDetailModal({ lectura, onClose, onUpdateSuccess }) {
    const [loading, setLoading] = useState(false);
    const [authorDetails, setAuthorDetails] = useState(null);
    const [loadingAuthor, setLoadingAuthor] = useState(true);
    const [status, setStatus] = useState(lectura.estado);
    const [error, setError] = useState(null);

    const { user } = useAuth();
    const [resenaExistente, setResenaExistente] = useState(null);
    const [editorOpen, setEditorOpen] = useState(false);
    const [savingReview, setSavingReview] = useState(false);

    const { libro_detalle } = lectura;
    const isFinished = status === 'terminado';

    useEffect(() => {
        const fetchAuthorDetails = async () => {

            if (libro_detalle.autores_ids && libro_detalle.autores_ids.length > 0) {

                try {
                    setLoadingAuthor(true);
                    // Obtenemos el detalle del primer autor
                    const data = await bibliotecaService.getAutor(libro_detalle.autores_ids[0]);
                    setAuthorDetails(data);
                } catch (err) {
                    console.error('Error fetching author details:', err);
                } finally {
                    setLoadingAuthor(false);
                }
            } else {
                setLoadingAuthor(false);
            }
        };

        const fetchUserReview = async () => {
            if (!user?.id) return;
            try {
                const resenas = await bibliotecaService.getResenasPorUsuario(user.id);
                // Buscar si hay una reseña para este libro específico
                const miResena = resenas.find(r => r.libro === lectura.libro);

                setResenaExistente(miResena);
            } catch (err) {
                console.error('Error fetching user review:', err);
            }
        };

        fetchAuthorDetails();
        fetchUserReview();
    }, [libro_detalle.autores, user?.id, lectura.libro]);

    const handleStatusUpdate = async (newStatus) => {
        if (newStatus === status) return;

        setLoading(true);
        setError(null);
        try {
            const updateData = { estado: newStatus };
            let successMsg = `Estado actualizado a "${newStatus.charAt(0).toUpperCase() + newStatus.slice(1)}"`;

            // Obtener fecha actual en formato YYYY-MM-DD
            const today = new Date().toISOString().split('T')[0];

            // Lógica de fechas según el cambio de estado
            if (status === 'pendiente' && newStatus === 'leyendo') {
                updateData.fecha_inicio = today;
                successMsg = '¡Comenzaste a leer este libro!';
            } else if (status === 'leyendo' && newStatus === 'terminado') {
                updateData.fecha_fin = today;
                successMsg = '¡Terminaste el libro! Felicidades.';
            }

            console.log('Updating status with data:', updateData);
            await bibliotecaService.updateLectura(lectura.id, updateData);

            setStatus(newStatus);
            onUpdateSuccess(successMsg);
            onClose(); // Cerrar el modal automáticamente
        } catch (err) {
            console.error('Error updating status:', err);
            setError('No se pudo actualizar el estado de la lectura.');
        } finally {
            setLoading(false);
        }
    };

    const handleSaveReview = async (contenido) => {
        setSavingReview(true);
        try {
            const resenaData = {
                usuario: user.id,
                libro: lectura.libro,
                contenido: contenido,
                publica: true
            };

            if (resenaExistente) {
                // Actualizar
                const updated = await bibliotecaService.updateResena(resenaExistente.id, resenaData);
                setResenaExistente(updated);
                onUpdateSuccess('Reseña actualizada con éxito');
            } else {
                // Crear
                const created = await bibliotecaService.createResena(resenaData);
                setResenaExistente(created);
                onUpdateSuccess('Reseña creada con éxito');
            }
            setEditorOpen(false);
        } catch (err) {
            console.error('Error saving review:', err);
            alert('No se pudo guardar la reseña. Inténtalo de nuevo.');
        } finally {
            setSavingReview(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="book-detail-modal" onClick={e => e.stopPropagation()}>
                <button className="modal-close-btn" onClick={onClose}>✕</button>

                <div className="detail-modal-grid">
                    <aside className="detail-cover-column">
                        <div className={`detail-cover-wrapper ${isFinished ? 'finished-filter' : ''}`}>
                            {libro_detalle.imagen_portada ? (
                                <img src={libro_detalle.imagen_portada} alt={libro_detalle.titulo} className="detail-cover-img" />
                            ) : (
                                <div className="detail-cover-placeholder">📖</div>
                            )}
                        </div>

                        <div className="detail-status-section">
                            <label>Estado de lectura</label>
                            <div className="status-options">
                                <button
                                    className={`status-btn pending ${status === 'pendiente' ? 'active' : ''}`}
                                    onClick={() => handleStatusUpdate('pendiente')}
                                    disabled={loading}
                                >
                                    Pendiente
                                </button>
                                <button
                                    className={`status-btn reading ${status === 'leyendo' ? 'active' : ''}`}
                                    onClick={() => handleStatusUpdate('leyendo')}
                                    disabled={loading}
                                >
                                    Leyendo
                                </button>
                                <button
                                    className={`status-btn finished ${status === 'terminado' ? 'active' : ''}`}
                                    onClick={() => handleStatusUpdate('terminado')}
                                    disabled={loading}
                                >
                                    Terminado
                                </button>
                            </div>
                            {error && <p className="status-error-msg">{error}</p>}
                        </div>

                        {status === 'terminado' && (
                            <div className="review-action-section">
                                <button
                                    className={`btn-review-modal ${resenaExistente ? 'update' : 'create'}`}
                                    onClick={() => setEditorOpen(true)}
                                >
                                    {resenaExistente ? '✏️ Actualizar reseña' : '✍️ Crear reseña'}
                                </button>
                            </div>
                        )}
                    </aside>

                    <main className="detail-info-column">
                        <header className="detail-header">
                            <h2 className="detail-title">{libro_detalle.titulo}</h2>
                            {libro_detalle.subtitulo && <p className="detail-subtitle">{libro_detalle.subtitulo}</p>}
                            <p className="detail-author">de <strong>{libro_detalle.autores_str}</strong></p>
                        </header>

                        <div className="detail-meta">
                            <div className="meta-badge">📄 {libro_detalle.paginas} páginas</div>
                            <div className="meta-badge">📅 {libro_detalle.fecha_publicacion ? new Date(libro_detalle.fecha_publicacion).getUTCFullYear() : 'S/N'}</div>
                        </div>

                        <section className="detail-bio-section">
                            <h3>Sobre el autor</h3>
                            {loadingAuthor ? (
                                <div className="bio-skeleton">Cargando biografía...</div>
                            ) : (authorDetails?.biografia || authorDetails?.biografia_autor || authorDetails?.bio) ? (
                                <p className="author-biografia">
                                    {(() => {
                                        const bio = authorDetails.biografia || authorDetails.biografia_autor || authorDetails.bio;
                                        return bio.length > 237 ? bio.substring(0, 237) + '...' : bio;
                                    })()}
                                </p>
                            ) : (
                                <p className="no-bio-text">No hay biografía disponible para este autor.</p>
                            )}
                        </section>

                        <footer className="detail-actions-footer">
                            <button className="btn-close-footer" onClick={onClose}>Cerrar</button>
                        </footer>
                    </main>
                </div>
            </div>

            <ReviewEditorModal
                isOpen={editorOpen}
                onClose={() => setEditorOpen(false)}
                onSave={handleSaveReview}
                initialContent={resenaExistente?.contenido || ''}
                isUpdating={!!resenaExistente}
                loading={savingReview}
            />
        </div>
    );
}

export default BookDetailModal;
