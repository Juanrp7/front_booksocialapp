import './BookCard.css';

function BookCard({ lectura, onClick, ownerName }) {
    const { libro_detalle, estado, duracion_dias } = lectura;
    const isFinished = estado === 'terminado';

    // Determinar el color del estado
    const getStatusColor = () => {
        switch (estado) {
            case 'terminado':
                return 'status-finished';
            case 'leyendo':
                return 'status-reading';
            default:
                return 'status-pending';
        }
    };

    // Determinar el texto del estado
    const getStatusText = () => {
        switch (estado) {
            case 'terminado':
                return 'Leído';
            case 'leyendo':
                return 'Leyendo';
            default:
                return 'Pendiente';
        }
    };

    return (
        <div
            className={`book-card ${isFinished ? 'book-finished' : ''}`}
            onClick={() => onClick(lectura)}
            role="button"
            tabIndex="0"
        >
            <div className="book-cover">
                {libro_detalle.imagen_portada ? (
                    <img
                        src={libro_detalle.imagen_portada}
                        alt={libro_detalle.titulo}
                        className="cover-image"
                    />
                ) : (
                    <div className="cover-placeholder">
                        <span className="book-icon">📖</span>
                        <span className="no-cover-text">Sin portada</span>
                    </div>
                )}
            </div>

            <div className="book-info">
                <div className="book-title-container">
                    <div className="book-icon-small">📕</div>
                    <h3 className="book-title">{libro_detalle.titulo}</h3>
                </div>

                <div className="book-author">
                    <div className="author-icon">👤</div>
                    <span>{libro_detalle.autores_str}</span>
                </div>

                {ownerName && (
                    <div className="book-owner-tag">
                        <span className="owner-label">De:</span>
                        <span className="owner-name">{ownerName}</span>
                    </div>
                )}

                <div className="book-footer">
                    <div className="book-rating" title={lectura.rating ? `${lectura.rating} de 5 estrellas` : 'Sin calificación'}>
                        {Array.from({ length: 5 }).map((_, i) => (
                            <span
                                key={i}
                                className={`star ${lectura.rating && i < lectura.rating ? 'active' : ''}`}
                            >
                                {lectura.rating && i < lectura.rating ? '★' : '☆'}
                            </span>
                        ))}
                    </div>
                    <div className={`book-status ${getStatusColor()}`}>
                        {getStatusText()}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default BookCard;
