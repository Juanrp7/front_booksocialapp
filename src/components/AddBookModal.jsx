import { useState, useEffect } from 'react';
import bibliotecaService from '../api/biblioteca.service';
import './AddBookModal.css';

function AddBookModal({ book, onClose, onSaveSuccess, userId }) {
    const [loading, setLoading] = useState(false);
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('');
    const [status, setStatus] = useState('pendiente');
    const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
    const [error, setError] = useState(null);

    const {
        title,
        subtitle,
        author_name,
        cover_i,
        first_publish_year,
        number_of_pages_median
    } = book;

    const coverUrl = cover_i
        ? `https://covers.openlibrary.org/b/id/${cover_i}-L.jpg`
        : null;

    const authorsStr = author_name ? author_name.join(', ') : 'Autor desconocido';

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const data = await bibliotecaService.getCategorias();
                const categoriesList = data.results || data || [];
                setCategories(categoriesList);
                if (categoriesList.length > 0) {
                    const firstId = categoriesList[0].id || categoriesList[0].pk;
                    setSelectedCategory(firstId);
                }

            } catch (err) {
                console.error('Error fetching categories:', err);
            }
        };
        fetchCategories();
    }, []);

    const handleSave = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            // 1. Manejar Autores: Buscar si ya existe antes de crear
            let autorId;
            const searchName = author_name?.[0]?.toLowerCase().trim() || 'autor desconocido';

            try {
                // Obtener todos los autores
                const dataAutores = await bibliotecaService.getAutores();
                const autoresList = dataAutores.results || dataAutores || [];

                // Buscar coincidencia por nombre completo
                const autorExistente = autoresList.find(a => {
                    const fullName = `${a.nombre} ${a.apellido}`.toLowerCase().trim();
                    return fullName === searchName;
                });

                if (autorExistente) {
                    console.log('Autor encontrado:', autorExistente);
                    autorId = autorExistente.id;
                } else {
                    console.log('Autor no encontrado, creando nuevo...');
                    const names = author_name?.[0]?.split(' ') || ['Autor', 'Desconocido'];
                    const nuevoAutor = await bibliotecaService.createAutor({
                        nombre: names[0],
                        apellido: names.slice(1).join(' ') || ' ',
                        biografia: 'Importado de OpenLibrary'
                    });
                    autorId = nuevoAutor.id;
                }
            } catch (err) {
                console.error('Error handling author:', err);
                setError('Error al procesar el autor del libro.');
                setLoading(false);
                return;
            }

            // 2. Crear Libro
            const libroData = {
                titulo: title,
                subtitulo: subtitle || '',
                paginas: number_of_pages_median || 0,
                fecha_publicacion: first_publish_year ? `${first_publish_year}-01-01` : '2000-01-01',
                imagen_portada: coverUrl,
                autores: [autorId],
                categorias: [parseInt(selectedCategory)]
            };

            const nuevoLibro = await bibliotecaService.createLibro(libroData);

            // 3. Crear Lectura
            const lecturaData = {
                usuario: userId,
                libro: nuevoLibro.id,
                estado: status,
                fecha_inicio: status === 'leyendo' ? startDate : null
            };

            await bibliotecaService.createLectura(lecturaData);

            onSaveSuccess();
            onClose();
        } catch (err) {
            console.error('Error saving book:', err);
            setError('Ocurrió un error al guardar el libro en tu biblioteca.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="add-book-modal" onClick={e => e.stopPropagation()}>
                <button className="modal-close-btn" onClick={onClose}>✕</button>

                <div className="modal-content-grid">
                    <div className="modal-cover-section">
                        {coverUrl ? (
                            <img src={coverUrl} alt={title} className="modal-cover-img" />
                        ) : (
                            <div className="modal-cover-placeholder">📖</div>
                        )}
                    </div>

                    <div className="modal-info-section">
                        <h2>Añadir a Biblioteca</h2>
                        <div className="book-summary-header">
                            <h3 className="modal-book-title">{title}</h3>
                            {subtitle && <p className="modal-book-subtitle">{subtitle}</p>}
                            <p className="modal-book-author">por <strong>{authorsStr}</strong></p>
                        </div>

                        <div className="book-meta-details">
                            <div className="meta-pill">📅 {first_publish_year || 'S/N'}</div>
                            <div className="meta-pill">📄 {number_of_pages_median || '---'} págs</div>
                        </div>

                        <form onSubmit={handleSave} className="add-book-form">
                            <div className="form-group">
                                <label>Categoría</label>
                                <select
                                    value={selectedCategory}
                                    onChange={e => setSelectedCategory(e.target.value)}
                                    required
                                >
                                    {categories.map(cat => (
                                        <option key={cat.id} value={cat.id}>
                                            {cat.nombre_categoria}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label>¿Quieres empezar a leerlo ahora?</label>
                                <div className="status-toggle">
                                    <button
                                        type="button"
                                        className={`toggle-btn ${status === 'pendiente' ? 'active' : ''}`}
                                        onClick={() => setStatus('pendiente')}
                                    >
                                        Pendiente ⏳
                                    </button>
                                    <button
                                        type="button"
                                        className={`toggle-btn ${status === 'leyendo' ? 'active' : ''}`}
                                        onClick={() => setStatus('leyendo')}
                                    >
                                        Leyendo 📖
                                    </button>
                                </div>
                            </div>

                            {status === 'leyendo' && (
                                <div className="form-group animate-in">
                                    <label>Fecha de inicio</label>
                                    <input
                                        type="date"
                                        value={startDate}
                                        onChange={e => setStartDate(e.target.value)}
                                        required
                                    />
                                </div>
                            )}

                            {error && <div className="modal-error-msg">{error}</div>}

                            <div className="modal-actions">
                                <button type="button" className="btn-cancel" onClick={onClose}>Cancelar</button>
                                <button type="submit" className="btn-save" disabled={loading}>
                                    {loading ? 'Guardando...' : 'Añadir a mi biblioteca'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AddBookModal;
