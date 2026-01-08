import './ReviewDetailModal.css';

function ReviewDetailModal({ lectura, resena, onClose }) {
    const { libro_detalle } = lectura;
    const isFinished = lectura.estado === 'terminado';


    console.log(resena);


    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="review-modal" onClick={e => e.stopPropagation()}>
                <button className="modal-close-btn" onClick={onClose}>✕</button>

                <div className="review-modal-grid">
                    <aside className="review-cover-column">
                        <div className={`review-cover-wrapper ${isFinished ? 'finished-filter' : ''}`}>
                            {libro_detalle.imagen_portada ? (
                                <img src={libro_detalle.imagen_portada} alt={libro_detalle.titulo} className="review-cover-img" />
                            ) : (
                                <div className="review-cover-placeholder">📖</div>
                            )}
                        </div>

                        <div className="follower-badge">
                            <span className="badge-label">Actividad de</span>
                            <span className="badge-name">{lectura.follower_name}</span>
                        </div>
                    </aside>

                    <main className="review-info-column">
                        <header className="review-header">
                            <h2 className="review-title">{libro_detalle.titulo}</h2>
                            <p className="review-author">de <strong>{libro_detalle.autores_str}</strong></p>
                            <div className={`review-status-pill ${lectura.estado}`}>
                                {lectura.estado.charAt(0).toUpperCase() + lectura.estado.slice(1)}
                            </div>
                        </header>

                        <section className="review-content-section">
                            <h3>Reseña del seguidor</h3>
                            {resena ? (
                                <div className="resena-container">
                                    {resena.puntuacion && (
                                        <div className="resena-rating">
                                            {Array.from({ length: 5 }).map((_, i) => (
                                                <span key={i} className={i < resena.puntuacion ? 'star active' : 'star'}>⭐</span>
                                            ))}
                                        </div>
                                    )}
                                    <p className="resena-texto">"{resena.contenido}"</p>
                                    <time className="resena-date">
                                        Publicada el {new Date(resena.fecha_creacion).toLocaleDateString()}
                                    </time>
                                </div>
                            ) : (
                                <div className="no-resena-msg">
                                    <p>Este seguidor aún no ha escrito una reseña para este libro.</p>
                                </div>
                            )}
                        </section>

                        <footer className="review-footer">
                            <button className="btn-close-review" onClick={onClose}>Cerrar</button>
                        </footer>
                    </main>
                </div>
            </div>
        </div>
    );
}

export default ReviewDetailModal;
