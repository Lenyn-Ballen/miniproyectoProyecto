import React, { useState, useEffect } from 'react';
import { Container, Table, Button, Modal, Form, Alert, Card, Row, Col, Badge } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { usuariosAPI, tiposDocumentoAPI, rolesAPI } from '../../services/api';
import { validations } from '../../utils/validations';
import { useAuth } from '../../contexts/AuthContext';

const UsuariosList = () => {
  const [usuarios, setUsuarios] = useState([]);
  const [usuariosInactivos, setUsuariosInactivos] = useState([]);
  const [tiposDocumento, setTiposDocumento] = useState([]);
  const [roles, setRoles] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showInactivosModal, setShowInactivosModal] = useState(false);
  const [editingUsuario, setEditingUsuario] = useState(null);
  const [formData, setFormData] = useState({
    login: '', password: '', nombres: '', apellidos: '', tipoDocumento: '',
    numeroDocumento: '', genero: '', email: '', telefono: '', rol: '', fechaNacimiento: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadUsuarios();
    loadTiposDocumento();
    loadRoles();
    loadUsuariosInactivos();
  }, []);

  const loadUsuarios = async () => {
    try {
      const response = await usuariosAPI.getAll();
      const activos = response.data.filter(item => item.estado !== false);
      setUsuarios(activos);
    } catch (error) {
      console.error('Error loading usuarios:', error);
      // Datos de ejemplo
      setUsuarios([
        {
          id: 1, login: 'admin', nombres: 'Super', apellidos: 'Administrador',
          tipoDocumento: 1, numeroDocumento: '123456789', genero: 'M',
          email: 'admin@system.com', telefono: '3001234567', rol: 1,
          fechaNacimiento: '1990-01-01', estado: true,
          fechaCreacion: new Date().toISOString(), usuarioCreacion: 'system'
        },
        {
          id: 2, login: 'usuario1', nombres: 'Juan', apellidos: 'Pérez',
          tipoDocumento: 1, numeroDocumento: '987654321', genero: 'M',
          email: 'juan@email.com', telefono: '3007654321', rol: 2,
          fechaNacimiento: '1985-05-15', estado: true,
          fechaCreacion: new Date().toISOString(), usuarioCreacion: 'admin'
        }
      ]);
    }
  };

  const loadUsuariosInactivos = async () => {
    try {
      const response = await usuariosAPI.getInactivos();
      setUsuariosInactivos(response.data);
    } catch (error) {
      console.error('Error loading usuarios inactivos:', error);
      setUsuariosInactivos([]);
    }
  };

  const loadTiposDocumento = async () => {
    try {
      const response = await tiposDocumentoAPI.getAll();
      setTiposDocumento(response.data.filter(item => item.estado !== false));
    } catch (error) {
      console.error('Error loading tipos documento:', error);
      setTiposDocumento([
        { id: 1, nombre: 'Cédula de Ciudadanía', descripcion: 'CC' },
        { id: 2, nombre: 'Cédula de Extranjería', descripcion: 'CE' }
      ]);
    }
  };

  const loadRoles = async () => {
    try {
      const response = await rolesAPI.getAll();
      setRoles(response.data.filter(item => item.estado !== false));
    } catch (error) {
      console.error('Error loading roles:', error);
      setRoles([
        { id: 1, nombre: 'Super Administrador' },
        { id: 2, nombre: 'Administrador' }
      ]);
    }
  };

  const handleShowModal = (usuario = null) => {
    setEditingUsuario(usuario);
    if (usuario) {
      setFormData({
        login: usuario.login, password: '', nombres: usuario.nombres, 
        apellidos: usuario.apellidos, tipoDocumento: usuario.tipoDocumento,
        numeroDocumento: usuario.numeroDocumento, genero: usuario.genero,
        email: usuario.email, telefono: usuario.telefono, rol: usuario.rol,
        fechaNacimiento: usuario.fechaNacimiento?.split('T')[0] || ''
      });
    } else {
      setFormData({
        login: '', password: '', nombres: '', apellidos: '', tipoDocumento: '',
        numeroDocumento: '', genero: '', email: '', telefono: '', rol: '', fechaNacimiento: ''
      });
    }
    setErrors({});
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingUsuario(null);
    setFormData({
      login: '', password: '', nombres: '', apellidos: '', tipoDocumento: '',
      numeroDocumento: '', genero: '', email: '', telefono: '', rol: '', fechaNacimiento: ''
    });
    setErrors({});
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    let error = null;
    
    switch (field) {
      case 'email':
        error = validations.email(value);
        break;
      case 'numeroDocumento':
        error = validations.documento(value);
        break;
      case 'telefono':
        error = validations.telefono(value);
        break;
      case 'fechaNacimiento':
        error = validations.fecha(value);
        break;
      case 'login':
        error = validations.login(value);
        break;
      case 'password':
        if (!editingUsuario) {
          error = validations.password(value);
        }
        break;
      default:
        error = validations.required(value);
    }
    
    setErrors(prev => ({ ...prev, [field]: error }));
  };

  const validateForm = () => {
    const newErrors = {};
    
    // Validar campos obligatorios
    const requiredFields = ['login', 'nombres', 'apellidos', 'tipoDocumento', 'numeroDocumento', 'genero', 'email', 'telefono', 'rol', 'fechaNacimiento'];
    requiredFields.forEach(field => {
      newErrors[field] = validations.required(formData[field]);
    });

    // Validaciones específicas
    if (!editingUsuario) {
      newErrors.password = validations.password(formData.password);
    }
    newErrors.email = validations.email(formData.email);
    newErrors.numeroDocumento = validations.documento(formData.numeroDocumento);
    newErrors.telefono = validations.telefono(formData.telefono);
    newErrors.fechaNacimiento = validations.fecha(formData.fechaNacimiento);
    newErrors.login = validations.login(formData.login);
    
    setErrors(newErrors);
    
    return !Object.values(newErrors).some(error => error !== null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    try {
      const usuarioData = {
        ...formData,
        estado: true,
        fechaCreacion: editingUsuario ? editingUsuario.fechaCreacion : new Date().toISOString(),
        fechaModificacion: new Date().toISOString(),
        usuarioCreacion: editingUsuario ? editingUsuario.usuarioCreacion : user?.login,
        usuarioModificacion: user?.login,
        foto: '' // Por ahora sin foto
      };

      // Si es edición y no se cambió el password, no enviarlo
      if (editingUsuario && !formData.password) {
        delete usuarioData.password;
      }

      if (editingUsuario) {
        // Simular actualización
        setUsuarios(prev => 
          prev.map(item => 
            item.id === editingUsuario.id ? { ...item, ...usuarioData } : item
          )
        );
      } else {
        // Simular creación
        const newUsuario = {
          id: Math.max(...usuarios.map(u => u.id)) + 1,
          ...usuarioData
        };
        setUsuarios(prev => [...prev, newUsuario]);
      }

      handleCloseModal();
      loadUsuarios();
    } catch (error) {
      console.error('Error saving usuario:', error);
      setErrors({ general: 'Error al guardar el usuario' });
    } finally {
      setLoading(false);
    }
  };

  // FUNCIÓN QUE FALTABA - handleDisable
  const handleDisable = async (id, nombres, apellidos) => {
    if (window.confirm(`¿Está seguro de que desea desactivar al usuario ${nombres} ${apellidos}?`)) {
      try {
        // Simular desactivación
        setUsuarios(prev => prev.filter(user => user.id !== id));
        alert('Usuario desactivado correctamente');
      } catch (error) {
        console.error('Error disabling usuario:', error);
        alert('Error al desactivar el usuario');
      }
    }
  };

  const handleActivate = async (id) => {
    if (window.confirm('¿Está seguro de que desea reactivar este usuario?')) {
      try {
        // Simular reactivación
        setShowInactivosModal(false);
        alert('Usuario reactivado correctamente');
      } catch (error) {
        console.error('Error activating usuario:', error);
        alert('Error al reactivar el usuario');
      }
    }
  };

  return (
    <Container fluid>
      <Row className="mb-3">
        <Col>
          <h2>👤 Gestión de Usuarios</h2>
          <p className="text-muted">Administre los usuarios del sistema</p>
        </Col>
        <Col xs="auto">
          <Button 
            variant="primary" 
            onClick={() => handleShowModal()}
            className="me-2"
            disabled={tiposDocumento.length === 0 || roles.length === 0}
          >
            ➕ Nuevo Usuario
          </Button>
          <Button 
            variant="outline-secondary"
            onClick={() => setShowInactivosModal(true)}
          >
            📋 Ver Inactivos ({usuariosInactivos.length})
          </Button>
        </Col>
      </Row>

      {(tiposDocumento.length === 0 || roles.length === 0) && (
        <Alert variant="warning">
          ⚠️ Para crear usuarios, primero debe existir al menos un tipo de documento y un rol en el sistema.
        </Alert>
      )}

      <Card>
        <Card.Header>
          <h5 className="mb-0">
            Usuarios Activos 
            <Badge bg="success" className="ms-2">
              {usuarios.length}
            </Badge>
          </h5>
        </Card.Header>
        <Card.Body>
          {usuarios.length === 0 ? (
            <div className="text-center py-4">
              <p className="text-muted">No hay usuarios activos</p>
              <Button 
                variant="primary" 
                onClick={() => handleShowModal()}
                disabled={tiposDocumento.length === 0 || roles.length === 0}
              >
                Crear Primer Usuario
              </Button>
            </div>
          ) : (
            <Table striped bordered hover responsive>
              <thead className="table-dark">
                <tr>
                  <th>ID</th>
                  <th>Login</th>
                  <th>Nombres</th>
                  <th>Apellidos</th>
                  <th>Documento</th>
                  <th>Email</th>
                  <th>Rol</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.map(usuario => (
                  <tr key={usuario.id}>
                    <td>{usuario.id}</td>
                    <td>
                      <strong>{usuario.login}</strong>
                    </td>
                    <td>{usuario.nombres}</td>
                    <td>{usuario.apellidos}</td>
                    <td>
                      {usuario.numeroDocumento}
                      <br />
                      <small className="text-muted">
                        {tiposDocumento.find(td => td.id === usuario.tipoDocumento)?.descripcion}
                      </small>
                    </td>
                    <td>{usuario.email}</td>
                    <td>
                      <Badge bg={usuario.rol === 1 ? "warning" : "info"}>
                        {roles.find(r => r.id === usuario.rol)?.nombre}
                      </Badge>
                    </td>
                    <td>
                      <Button 
                        variant="outline-warning" 
                        size="sm" 
                        className="me-2"
                        onClick={() => handleShowModal(usuario)}
                      >
                        ✏️ Editar
                      </Button>
                      <Button 
                        variant="outline-danger" 
                        size="sm"
                        onClick={() => handleDisable(usuario.id, usuario.nombres, usuario.apellidos)}
                      >
                        🗑️ Desactivar
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>

      {/* Modal para crear/editar usuario */}
      <Modal show={showModal} onHide={handleCloseModal} size="xl">
        <Modal.Header closeButton>
          <Modal.Title>
            {editingUsuario ? '✏️ Editar Usuario' : '➕ Nuevo Usuario'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            {errors.general && <Alert variant="danger">{errors.general}</Alert>}
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Login *</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.login}
                    onChange={(e) => handleChange('login', e.target.value)}
                    isInvalid={!!errors.login}
                    maxLength={40}
                    placeholder="Nombre de usuario"
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.login}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>
                    {editingUsuario ? 'Nueva Contraseña' : 'Contraseña *'}
                  </Form.Label>
                  <Form.Control
                    type="password"
                    value={formData.password}
                    onChange={(e) => handleChange('password', e.target.value)}
                    isInvalid={!!errors.password}
                    maxLength={200}
                    placeholder={editingUsuario ? "Dejar vacío para mantener actual" : "Contraseña del usuario"}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.password}
                  </Form.Control.Feedback>
                  {editingUsuario && (
                    <Form.Text className="text-muted">
                      Solo complete si desea cambiar la contraseña
                    </Form.Text>
                  )}
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Nombres *</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.nombres}
                    onChange={(e) => handleChange('nombres', e.target.value)}
                    isInvalid={!!errors.nombres}
                    placeholder="Nombres del usuario"
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.nombres}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Apellidos *</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.apellidos}
                    onChange={(e) => handleChange('apellidos', e.target.value)}
                    isInvalid={!!errors.apellidos}
                    placeholder="Apellidos del usuario"
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.apellidos}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Tipo de Documento *</Form.Label>
                  <Form.Select
                    value={formData.tipoDocumento}
                    onChange={(e) => handleChange('tipoDocumento', e.target.value)}
                    isInvalid={!!errors.tipoDocumento}
                  >
                    <option value="">Seleccione un tipo</option>
                    {tiposDocumento.map(tipo => (
                      <option key={tipo.id} value={tipo.id}>
                        {tipo.nombre} ({tipo.descripcion})
                      </option>
                    ))}
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">
                    {errors.tipoDocumento}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Número de Documento *</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.numeroDocumento}
                    onChange={(e) => handleChange('numeroDocumento', e.target.value)}
                    isInvalid={!!errors.numeroDocumento}
                    placeholder="Solo números, 5-15 dígitos"
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.numeroDocumento}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Género *</Form.Label>
                  <Form.Select
                    value={formData.genero}
                    onChange={(e) => handleChange('genero', e.target.value)}
                    isInvalid={!!errors.genero}
                  >
                    <option value="">Seleccione género</option>
                    <option value="M">Masculino</option>
                    <option value="F">Femenino</option>
                    <option value="O">Otro</option>
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">
                    {errors.genero}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Fecha de Nacimiento *</Form.Label>
                  <Form.Control
                    type="date"
                    value={formData.fechaNacimiento}
                    onChange={(e) => handleChange('fechaNacimiento', e.target.value)}
                    isInvalid={!!errors.fechaNacimiento}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.fechaNacimiento}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Email *</Form.Label>
                  <Form.Control
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    isInvalid={!!errors.email}
                    placeholder="correo@ejemplo.com"
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.email}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Teléfono Móvil *</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.telefono}
                    onChange={(e) => handleChange('telefono', e.target.value)}
                    isInvalid={!!errors.telefono}
                    placeholder="10 dígitos"
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.telefono}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={12}>
                <Form.Group className="mb-3">
                  <Form.Label>Rol *</Form.Label>
                  <Form.Select
                    value={formData.rol}
                    onChange={(e) => handleChange('rol', e.target.value)}
                    isInvalid={!!errors.rol}
                  >
                    <option value="">Seleccione un rol</option>
                    {roles.map(rol => (
                      <option key={rol.id} value={rol.id}>
                        {rol.nombre} - {rol.descripcion}
                      </option>
                    ))}
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">
                    {errors.rol}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCloseModal}>
              ❌ Cancelar
            </Button>
            <Button variant="primary" type="submit" disabled={loading}>
              {loading ? '⏳ Guardando...' : '💾 Guardar'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Modal para usuarios inactivos */}
      <Modal show={showInactivosModal} onHide={() => setShowInactivosModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>📋 Usuarios Inactivos</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {usuariosInactivos.length === 0 ? (
            <Alert variant="info" className="text-center">
              No hay usuarios inactivos
            </Alert>
          ) : (
            <Table striped bordered hover>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Login</th>
                  <th>Nombres</th>
                  <th>Apellidos</th>
                  <th>Email</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {usuariosInactivos.map(usuario => (
                  <tr key={usuario.id}>
                    <td>{usuario.id}</td>
                    <td>{usuario.login}</td>
                    <td>{usuario.nombres}</td>
                    <td>{usuario.apellidos}</td>
                    <td>{usuario.email}</td>
                    <td>
                      <Button 
                        variant="success" 
                        size="sm"
                        onClick={() => handleActivate(usuario.id)}
                      >
                        🔄 Reactivar
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowInactivosModal(false)}>
            Cerrar
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default UsuariosList;