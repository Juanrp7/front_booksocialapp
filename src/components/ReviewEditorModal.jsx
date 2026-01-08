import { useState } from 'react';
import './ReviewEditorModal.css';

function ReviewEditorModal({ isOpen, onClose, onSave, initialContent, isUpdating = false, loading = false }) {

    const [content, setContent] = useState(initialContent);

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(content);
    };

    return (
        <div className="review-editor-overlay" onClick={onClose}>
            <div className="review-editor-modal" onClick={e => e.stopPropagation()}>
                <header className="review-editor-header">
                    <h2>{isUpdating ? 'Actualizar Reseña' : 'Crear Reseña'}</h2>
                    <button className="close-editor-btn" onClick={onClose}>✕</button>
                </header>

                <form onSubmit={handleSubmit} className="review-editor-form">
                    <p className="editor-instruction">
                        Comparte tus pensamientos sobre este libro con otros lectores.
                    </p>

                    <textarea
                        className="review-textarea"
                        placeholder={initialContent}
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        required
                        disabled={loading}
                    />

                    <footer className="review-editor-footer">
                        <button
                            type="button"
                            className="btn-cancel-review"
                            onClick={onClose}
                            disabled={loading}
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            className="btn-save-review"
                            disabled={loading || !content.trim()}
                        >
                            {loading ? 'Guardando...' : 'Guardar Reseña'}
                        </button>
                    </footer>
                </form>
            </div>
        </div>
    );
}

export default ReviewEditorModal;
