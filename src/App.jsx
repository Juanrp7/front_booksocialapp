import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Login from './components/Login';
import Register from './components/Register';
import Home from './pages/Home';
import MiBiblioteca from './pages/MiBiblioteca';
import Explorar from './pages/Explorar';
import Comunidad from './pages/Comunidad';
import Usuarios from './pages/Usuarios';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>
                    <Route path="/" element={<Navigate to="/login" replace />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route
                        path="/home"
                        element={
                            <ProtectedRoute>
                                <Home />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/mi-biblioteca"
                        element={
                            <ProtectedRoute>
                                <MiBiblioteca />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/explorar"
                        element={
                            <ProtectedRoute>
                                <Explorar />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/comunidad"
                        element={
                            <ProtectedRoute>
                                <Comunidad />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/usuarios"
                        element={
                            <ProtectedRoute>
                                <Usuarios />
                            </ProtectedRoute>
                        }
                    />
                    <Route path="*" element={<Navigate to="/login" replace />} />
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;


