import React from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth(); // Ahora está dentro del AuthProvider

  const menuItems = [
    {
      title: 'Tipos de Documento',
      description: 'Gestione los tipos de documento de identidad del sistema',
      path: '/dashboard/tipos-documento',
      icon: '📄',
      color: 'primary',
      features: ['Crear', 'Editar', 'Desactivar', 'Reactivar']
    },
    {
      title: 'Roles',
      description: 'Administre los roles y permisos del sistema',
      path: '/dashboard/roles',
      icon: '👥',
      color: 'success',
      features: ['Crear', 'Editar', 'Desactivar', 'Límite Super Admin']
    },
    {
      title: 'Usuarios',
      description: 'Gestione los usuarios y sus permisos en el sistema',
      path: '/dashboard/usuarios',
      icon: '👤',
      color: 'info',
      features: ['Registro completo', 'Foto', 'Validaciones', 'Estados']
    }
  ];

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Buenos días';
    if (hour < 18) return 'Buenas tardes';
    return 'Buenas noches';
  };

  return (
    <Container fluid className="py-4">
      {/* Header de Bienvenida */}
      <Row className="mb-5">
        <Col>
          <Card className="border-0 bg-gradient-primary text-white shadow">
            <Card.Body className="p-5">
              <Row className="align-items-center">
                <Col md={8}>
                  <h1 className="display-6 fw-bold mb-3">
                    {getGreeting()}, {user?.nombres} {user?.apellidos}!
                  </h1>
                  <p className="lead mb-4 opacity-75">
                    Bienvenido al Sistema de Gestión de Usuarios de la Universidad del Cauca
                  </p>
                  <div className="d-flex gap-2 flex-wrap">
                    <span className="badge bg-light text-dark p-2">
                      👤 Usuario: {user?.login}
                    </span>
                    <span className="badge bg-light text-dark p-2">
                      🎯 Rol: {user?.rol === 1 ? 'Super Administrador' : 'Administrador'}
                    </span>
                    <span className="badge bg-light text-dark p-2">
                      📧 Email: {user?.email}
                    </span>
                  </div>
                </Col>
                <Col md={4} className="text-center d-none d-md-block">
                  <div style={{ fontSize: '5rem' }}>🎯</div>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Módulos del Sistema */}
      <Row className="g-4">
        <Col>
          <h3 className="fw-bold mb-4 text-dark">Módulos del Sistema</h3>
        </Col>
      </Row>
      
      <Row className="g-4">
        {menuItems.map((item, index) => (
          <Col key={index} lg={4} md={6}>
            <Card className="h-100 shadow-sm border-0 dashboard-card">
              <Card.Body className="p-4 d-flex flex-column">
                <div className="text-center mb-3">
                  <div 
                    className={`bg-${item.color} rounded-circle d-inline-flex align-items-center justify-content-center`}
                    style={{ width: '80px', height: '80px' }}
                  >
                    <span style={{ fontSize: '2rem' }}>{item.icon}</span>
                  </div>
                </div>
                
                <Card.Title className={`text-${item.color} text-center h5 fw-bold`}>
                  {item.title}
                </Card.Title>
                
                <Card.Text className="text-muted text-center flex-grow-1">
                  {item.description}
                </Card.Text>
                
                <div className="mb-3">
                  <small className="text-muted fw-semibold">Funcionalidades:</small>
                  <div className="d-flex flex-wrap gap-1 mt-1 justify-content-center">
                    {item.features.map((feature, idx) => (
                      <span key={idx} className="badge bg-light text-dark border">
                        {feature}
                      </span>
                    ))}
                  </div>
                </div>
                
                <Button 
                  variant={item.color}
                  onClick={() => navigate(item.path)}
                  className="mt-auto fw-semibold py-2"
                  size="lg"
                >
                  Acceder a {item.title}
                </Button>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Información del Sistema */}
      <Row className="mt-5">
        <Col>
          <Card className="border-0 bg-light">
            <Card.Body className="p-4">
              <Row>
                <Col md={6}>
                  <h5 className="fw-bold mb-3">📋 Características del Sistema</h5>
                  <ul className="list-unstyled">
                    <li className="mb-2">✅ Autenticación segura con validaciones</li>
                    <li className="mb-2">✅ Gestión completa de usuarios, roles y documentos</li>
                    <li className="mb-2">✅ Interfaz responsive y moderna</li>
                    <li className="mb-2">✅ Validaciones en tiempo real</li>
                    <li className="mb-2">✅ Sistema de estados (Activo/Inactivo)</li>
                    <li>✅ Auditoría automática de operaciones</li>
                  </ul>
                </Col>
                <Col md={6}>
                  <h5 className="fw-bold mb-3">🛡️ Seguridad</h5>
                  <ul className="list-unstyled">
                    <li className="mb-2">🔒 Login no case-sensitive (40 caracteres máx.)</li>
                    <li className="mb-2">🔒 Password con encriptación RSA-256 (200 caracteres máx.)</li>
                    <li className="mb-2">🔒 Protección de rutas y sesiones</li>
                    <li>🔒 Validación de permisos por rol</li>
                  </ul>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Dashboard;