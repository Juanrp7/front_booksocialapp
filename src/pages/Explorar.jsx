import { useState, useEffect, useCallback } from 'react';
import Header from '../components/Header';
import ExploreBookCard from '../components/ExploreBookCard';
import AddBookModal from '../components/AddBookModal';
import openLibraryService from '../api/openLibrary.service';
import { useAuth } from '../context/AuthContext';
import './Explorar.css';

function Explorar() {
    const { user } = useAuth();
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalBooks, setTotalBooks] = useState(0);
    const [isSearching, setIsSearching] = useState(false);

    // Estados para el modal
    const [selectedBook, setSelectedBook] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');

    const BOOKS_PER_PAGE = 10;
    const MAX_RECENT_BOOKS = 50;

    const fetchInitialBooks = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await openLibraryService.getRecentBooks(MAX_RECENT_BOOKS);
            setBooks(data);
            setTotalBooks(MAX_RECENT_BOOKS);
            setIsSearching(false);
        } catch (err) {
            setError('Error al conectar con OpenLibrary. Reinténtalo más tarde.');
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = async (e) => {
        if (e) e.preventDefault();

        const query = searchQuery.trim();
        if (!query) {
            fetchInitialBooks();
            return;
        }

        if (query.length < 3) {
            setError('Por favor, ingresa al menos 3 caracteres para buscar.');
            return;
        }

        setLoading(true);
        setError(null);
        setIsSearching(true);
        setCurrentPage(1);

        try {
            const { docs, numFound } = await openLibraryService.searchBooks(searchQuery, 1, 100);
            // We fetch more to allow local pagination of a decent subset if needed, 
            // but for now let's just use what comes back for the first page.
            setBooks(docs);
            setTotalBooks(numFound > 100 ? 100 : numFound); // Limit to 100 for this demo
        } catch (err) {
            setError('Error en la búsqueda. Intentalo de nuevo.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInitialBooks();
    }, []);

    const indexOfLastBook = currentPage * BOOKS_PER_PAGE;
    const indexOfFirstBook = indexOfLastBook - BOOKS_PER_PAGE;
    const currentBooks = books.slice(indexOfFirstBook, indexOfLastBook);
    const totalPages = Math.ceil(books.length / BOOKS_PER_PAGE);

    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    const handleOpenModal = (book) => {
        setSelectedBook(book);
        setShowModal(true);
    };

    const handleSaveSuccess = () => {
        setSuccessMessage('¡Libro añadido con éxito a tu biblioteca!');
        setTimeout(() => setSuccessMessage(''), 5000);
    };

    return (
        <div className="explorar-wrapper">
            <Header />
            <main className="explorar-main">
                <header className="explorar-header">
                    <div className="explorar-title-section">
                        <h1>Explorar Libros</h1>
                    </div>

                    <form className="search-bar-premium" onSubmit={handleSearch}>
                        <div className="search-input-wrapper">
                            <span className="search-icon">🔍</span>
                            <input
                                type="text"
                                placeholder="Busca por título, autor o tema..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                            {searchQuery && (
                                <button
                                    type="button"
                                    className="clear-search"
                                    onClick={() => { setSearchQuery(''); fetchInitialBooks(); }}
                                >
                                    ✕
                                </button>
                            )}
                        </div>
                        <button type="submit" className="search-submit-btn">
                            Buscar
                        </button>
                    </form>
                </header>

                {error && (
                    <div className="explorar-error">
                        <div className="error-icon">⚠️</div>
                        <p>{error}</p>
                        <button onClick={fetchInitialBooks} className="retry-btn">
                            Cargar libros recientes
                        </button>
                    </div>
                )}

                {loading ? (
                    <div className="explorar-loading">
                        <div className="loader-premium"></div>
                        <p>Buscando en los archivos...</p>
                    </div>
                ) : (
                    <>
                        <div className="explorar-results-info">
                            {isSearching ? (
                                <span>Encontrados <strong>{totalBooks}</strong> resultados para "{searchQuery}"</span>
                            ) : (
                                <span>Mostrando <strong>{books.length}</strong> libros recién agregados</span>
                            )}
                        </div>

                        {successMessage && (
                            <div className="success-toast">
                                {successMessage}
                            </div>
                        )}

                        <div className="explore-grid">
                            {currentBooks.map((book, index) => (
                                <ExploreBookCard
                                    key={book.key || index}
                                    book={book}
                                    onAddClick={handleOpenModal}
                                />
                            ))}
                        </div>

                        {showModal && selectedBook && (
                            <AddBookModal
                                book={selectedBook}
                                userId={user.id}
                                onClose={() => setShowModal(false)}
                                onSaveSuccess={handleSaveSuccess}
                            />
                        )}

                        {totalPages > 1 && (
                            <div className="pagination-premium">
                                <button
                                    disabled={currentPage === 1}
                                    onClick={() => paginate(currentPage - 1)}
                                    className="pag-btn"
                                >
                                    Anterior
                                </button>
                                <div className="page-numbers">
                                    {[...Array(totalPages)].map((_, i) => (
                                        <button
                                            key={i + 1}
                                            onClick={() => paginate(i + 1)}
                                            className={`page-num ${currentPage === i + 1 ? 'active' : ''}`}
                                        >
                                            {i + 1}
                                        </button>
                                    ))}
                                </div>
                                <button
                                    disabled={currentPage === totalPages}
                                    onClick={() => paginate(currentPage + 1)}
                                    className="pag-btn"
                                >
                                    Siguiente
                                </button>
                            </div>
                        )}
                    </>
                )}
            </main>
        </div>
    );
}

export default Explorar;
