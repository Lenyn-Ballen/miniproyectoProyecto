import React from 'react';
import { Navbar, Nav, Container, NavDropdown, Button } from 'react-bootstrap';
import { useNavigate, useLocation } from 'react-router-dom';

// Ahora recibe user y onLogout como props
const NavigationBar = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    onLogout();
  };

  const isActive = (path) => {
    return location.pathname.includes(path);
  };

  return (
    <Navbar bg="dark" variant="dark" expand="lg" className="shadow-sm">
      <Container>
        <Navbar.Brand 
          onClick={() => navigate('/dashboard')}
          style={{ cursor: 'pointer', fontWeight: 'bold', fontSize: '1.5rem' }}
          className="d-flex align-items-center"
        >
          🚀 Sistema de Gestión
        </Navbar.Brand>
        
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        
        <Navbar.Collapse id="basic-navbar-nav">
          {/* Menú Principal */}
          <Nav className="me-auto">
            {/* Menú Sistema en Cascada */}
            <NavDropdown 
              title="Sistema" 
              id="sistema-dropdown"
              menuVariant="dark"
              className={`mx-2 ${isActive('/tipos-documento') || isActive('/roles') || isActive('/usuarios') ? 'active' : ''}`}
            >
              <NavDropdown.Item 
                onClick={() => navigate('/dashboard/tipos-documento')}
                className={isActive('/tipos-documento') ? 'active' : ''}
              >
                📄 Tipo de Documento
              </NavDropdown.Item>
              
              <NavDropdown.Item 
                onClick={() => navigate('/dashboard/roles')}
                className={isActive('/roles') ? 'active' : ''}
              >
                👥 Roles
              </NavDropdown.Item>
              
              <NavDropdown.Item 
                onClick={() => navigate('/dashboard/usuarios')}
                className={isActive('/usuarios') ? 'active' : ''}
              >
                👤 Usuarios
              </NavDropdown.Item>
            </NavDropdown>

            {/* Opciones adicionales del menú */}
            <Nav.Link 
              className={`mx-2 ${isActive('/opcion1') ? 'active' : ''}`}
              onClick={() => navigate('/dashboard/opcion1')}
            >
              📊 Opción 1
            </Nav.Link>
            
            <Nav.Link 
              className={`mx-2 ${isActive('/opcion2') ? 'active' : ''}`}
              onClick={() => navigate('/dashboard/opcion2')}
            >
              ⚙️ Opción 2
            </Nav.Link>
            
            <Nav.Link 
              className={`mx-2 ${isActive('/opcion3') ? 'active' : ''}`}
              onClick={() => navigate('/dashboard/opcion3')}
            >
              📈 Opción 3
            </Nav.Link>
          </Nav>

          {/* Información del usuario */}
          <Nav>
            <Navbar.Text className="me-3 d-none d-md-block">
              👋 Bienvenido: <strong>{user?.nombres} {user?.apellidos}</strong>
              <br />
              <small className="text-light-emphasis">Rol: {user?.rol === 1 ? 'Super Administrador' : 'Administrador'}</small>
            </Navbar.Text>
            
            <Button 
              variant="outline-light" 
              size="sm" 
              onClick={handleLogout}
              className="border-2"
            >
              🚪 Cerrar Sesión
            </Button>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default NavigationBar;