import React, { useState } from 'react';
import { Form, Button, Container, Card, Alert, Row, Col } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Login = () => {
  const [credentials, setCredentials] = useState({
    login: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { login } = useAuth(); // Ahora está dentro del AuthProvider
  const navigate = useNavigate();

  // ... (resto del código del Login se mantiene igual)
  const handleChange = (field, value) => {
    const processedValue = field === 'login' ? value.toLowerCase() : value;
    
    setCredentials(prev => ({
      ...prev,
      [field]: processedValue
    }));
    
    validateField(field, processedValue);
  };

  const validateField = (field, value) => {
    let error = null;

    switch (field) {
      case 'login':
        if (!value || value.trim() === '') {
          error = 'El login es obligatorio';
        } else if (value.length > 40) {
          error = 'El login no puede exceder 40 caracteres';
        }
        break;
      
      case 'password':
        if (!value || value.trim() === '') {
          error = 'La contraseña es obligatoria';
        } else if (value.length > 200) {
          error = 'La contraseña no puede exceder 200 caracteres';
        } else if (value.length < 3) {
          error = 'La contraseña debe tener al menos 3 caracteres';
        }
        break;
      
      default:
        break;
    }

    setErrors(prev => ({
      ...prev,
      [field]: error
    }));

    return !error;
  };

  const validateForm = () => {
    const loginValid = validateField('login', credentials.login);
    const passwordValid = validateField('password', credentials.password);
    
    return loginValid && passwordValid;
  };

  const simulateRSAEncryption = (password) => {
    const simulatedHash = btoa(password + '-rsa-256bit-simulation');
    return simulatedHash.substring(0, 200);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    
    try {
      setTimeout(() => {
        const encryptedPassword = simulateRSAEncryption(credentials.password);
        console.log('Password encriptado (simulado):', encryptedPassword);
        
        const user = {
          id: 1,
          login: credentials.login,
          nombres: 'Administrador',
          apellidos: 'Sistema',
          tipoDocumento: 1,
          numeroDocumento: '123456789',
          genero: 'M',
          email: `${credentials.login}@sistema.com`,
          telefono: '3001234567',
          rol: 1,
          fechaNacimiento: '1990-01-01',
          foto: '',
          estado: true,
          fechaCreacion: new Date().toISOString(),
          usuarioCreacion: 'system'
        };
        
        login(user, 'demo-jwt-token');
        navigate('/dashboard');
        
      }, 1500);
      
    } catch (error) {
      console.error('Error en login:', error);
      setErrors({ 
        general: 'Error al iniciar sesión. Por favor, intente nuevamente.' 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container fluid className="min-vh-100 d-flex align-items-center justify-content-center bg-light">
      <Row className="w-100 justify-content-center">
        <Col xs={12} sm={8} md={6} lg={4}>
          <Card className="shadow-lg border-0">
            <Card.Body className="p-5">
              <div className="text-center mb-4">
                <div className="bg-primary rounded-circle d-inline-flex align-items-center justify-content-center mb-3" 
                     style={{ width: '60px', height: '60px' }}>
                  <span style={{ fontSize: '1.5rem' }}>🔐</span>
                </div>
                <h3 className="fw-bold text-dark">Iniciar Sesión</h3>
                <p className="text-muted">Sistema de Gestión de Usuarios</p>
              </div>

              {errors.general && (
                <Alert variant="danger" className="text-center">
                  ⚠️ {errors.general}
                </Alert>
              )}

              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label className="fw-semibold">
                    👤 Usuario
                  </Form.Label>
                  <Form.Control
                    type="text"
                    value={credentials.login}
                    onChange={(e) => handleChange('login', e.target.value)}
                    isInvalid={!!errors.login}
                    placeholder="Ingrese su usuario (máx. 40 caracteres)"
                    disabled={loading}
                    className="py-2"
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.login}
                  </Form.Control.Feedback>
                  <Form.Text className="text-muted">
                    No distingue entre mayúsculas y minúsculas
                  </Form.Text>
                </Form.Group>

                <Form.Group className="mb-4">
                  <Form.Label className="fw-semibold">
                    🔒 Contraseña
                  </Form.Label>
                  <Form.Control
                    type="password"
                    value={credentials.password}
                    onChange={(e) => handleChange('password', e.target.value)}
                    isInvalid={!!errors.password}
                    placeholder="Ingrese su contraseña (máx. 200 caracteres)"
                    disabled={loading}
                    className="py-2"
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.password}
                  </Form.Control.Feedback>
                  <Form.Text className="text-muted">
                    Se almacenará con encriptación RSA-256
                  </Form.Text>
                </Form.Group>

                <Button 
                  variant="primary" 
                  type="submit" 
                  className="w-100 py-2 fw-semibold" 
                  disabled={loading}
                  size="lg"
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                      Autenticando...
                    </>
                  ) : (
                    '🚀 Iniciar Sesión'
                  )}
                </Button>
              </Form>

              <div className="text-center mt-4 p-3 bg-light rounded">
                <small className="text-muted">
                  <strong>💡 Para pruebas:</strong><br />
                  Use cualquier usuario y contraseña<br />
                  <em>Ej: usuario: "admin", password: "123456"</em>
                </small>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Login;

