import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import NavigationBar from './components/Navbar';
import UsuariosList from './components/Usuarios/UsuariosList';
import TiposDocumentoList from './components/TiposDocumento/TiposDocumentoList';
import RolesList from './components/Roles/RolesList';
import './App.css';

// Componente de layout protegido
const ProtectedLayout = () => {
  const { user, logout } = useAuth();
  
  return (
    <>
      <NavigationBar user={user} onLogout={logout} />
      <Routes>
        <Route path="/" element={<Dashboard />} />
        
        {/* Módulos del sistema */}
        <Route path="/tipos-documento" element={<TiposDocumentoList />} />
        <Route path="/roles" element={<RolesList />} />
        <Route path="/usuarios" element={<UsuariosList />} />
        
        {/* Rutas para opciones del menú (placeholder) */}
        <Route path="/opcion1" element={
          <div className="container mt-4">
            <h2>📊 Opción 1</h2>
            <p>Módulo en desarrollo</p>
          </div>
        } />
        <Route path="/opcion2" element={
          <div className="container mt-4">
            <h2>⚙️ Opción 2</h2>
            <p>Módulo en desarrollo</p>
          </div>
        } />
        <Route path="/opcion3" element={
          <div className="container mt-4">
            <h2>📈 Opción 3</h2>
            <p>Módulo en desarrollo</p>
          </div>
        } />
        
        {/* Ruta por defecto */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </>
  );
};

// Componente de ruta protegida
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
      </div>
    );
  }
  
  return isAuthenticated ? children : <Navigate to="/login" />;
};

// Componente público para login
const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
      </div>
    );
  }
  
  return !isAuthenticated ? children : <Navigate to="/dashboard" />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            {/* Rutas públicas */}
            <Route 
              path="/login" 
              element={
                <PublicRoute>
                  <Login />
                </PublicRoute>
              } 
            />
            
            {/* Rutas protegidas */}
            <Route 
              path="/dashboard/*" 
              element={
                <ProtectedRoute>
                  <ProtectedLayout />
                </ProtectedRoute>
              } 
            />
            
            {/* Ruta por defecto */}
            <Route 
              path="/" 
              element={<Navigate to="/dashboard" />} 
            />
            
            {/* Ruta 404 */}
            <Route path="*" element={<Navigate to="/dashboard" />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;