import Header from '../components/Header';
import './Home.css';
import { Link } from 'react-router-dom';

function Home() {
    return (
        <div className="home-wrapper">
            <Header />
            <main className="home-main">
                <div className="actions-section">
                    <Link to="/mi-biblioteca" className='lnk-navigate'>
                        <div className="action-card-premium">
                            <div className="card-icon">📖</div>
                            <div className="card-info">
                                <h3>Mi Biblioteca</h3>
                                <p>Toda tu colección organizada en un solo lugar.</p>
                            </div>
                        </div>
                    </Link>

                    <Link to="/explorar" className='lnk-navigate'>
                        <div className="action-card-premium">
                            <div className="card-icon">🔍</div>
                            <div className="card-info">
                                <h3>Explorar</h3>
                                <p>Accede a una biblioteca de libros y descubre tus nuevos favoritos.</p>
                            </div>
                        </div>
                    </Link>
                    <Link to="/usuarios" className='lnk-navigate'>
                        <div className="action-card-premium">
                            <div className="card-icon">👥</div>
                            <div className="card-info">
                                <h3>Usuarios</h3>
                                <p>Descubre a otros usuarios.</p>
                            </div>
                        </div>
                    </Link>
                </div>
            </main>
        </div>
    );
}

export default Home;
