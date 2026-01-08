import './ExploreBookCard.css';

function ExploreBookCard({ book, onAddClick }) {
    const {
        title,
        author_name,
        cover_i,
        first_publish_year,
        language
    } = book;

    const coverUrl = cover_i
        ? `https://covers.openlibrary.org/b/id/${cover_i}-M.jpg`
        : null;

    const authors = author_name ? author_name.join(', ') : 'Autor desconocido';
    const lang = language ? language[0]?.toUpperCase() : 'N/A';

    return (
        <div className="explore-book-card">
            <div className="explore-book-cover">
                {coverUrl ? (
                    <img
                        src={coverUrl}
                        alt={title}
                        className="explore-cover-image"
                        loading="lazy"
                    />
                ) : (
                    <div className="explore-cover-placeholder">
                        <span className="explore-book-icon">📖</span>
                        <span className="explore-no-cover-text">Sin portada</span>
                    </div>
                )}
                <div className="explore-book-badge">{lang}</div>
            </div>

            <div className="explore-book-info">
                <div className="explore-title-wrapper">
                    <h3 className="explore-book-title" title={title}>{title}</h3>
                </div>

                <div className="explore-book-author">
                    <span className="explore-author-icon">👤</span>
                    <span className="explore-author-name">{authors}</span>
                </div>

                <div className="explore-book-footer">
                    <div className="explore-book-year">
                        <span className="calendar-icon">📅</span>
                        {first_publish_year || 'S/N'}
                    </div>
                    <button
                        className="add-to-library-btn"
                        title="Añadir a mi biblioteca"
                        onClick={() => onAddClick(book)}
                    >
                        ＋
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ExploreBookCard;
