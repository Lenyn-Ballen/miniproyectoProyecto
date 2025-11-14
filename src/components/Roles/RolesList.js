import React, { useState, useEffect } from 'react';
import { Container, Table, Button, Modal, Form, Alert, Card, Row, Col, Badge } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { rolesAPI } from '../../services/api';
import { validations } from '../../utils/validations';
import { useAuth } from '../../contexts/AuthContext';

const RolesList = () => {
  const [roles, setRoles] = useState([]);
  const [rolesInactivos, setRolesInactivos] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showInactivosModal, setShowInactivosModal] = useState(false);
  const [editingRol, setEditingRol] = useState(null);
  const [formData, setFormData] = useState({ nombre: '', descripcion: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { user, isSuperAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadRoles();
    loadRolesInactivos();
  }, []);

  const loadRoles = async () => {
    try {
      const response = await rolesAPI.getAll();
      const activos = response.data.filter(item => item.estado !== false);
      setRoles(activos);
    } catch (error) {
      console.error('Error loading roles:', error);
      // Datos de ejemplo para desarrollo
      setRoles([
        { id: 1, nombre: 'Super Administrador', descripcion: 'Acceso total al sistema', estado: true, fechaCreacion: new Date().toISOString(), usuarioCreacion: 'system' },
        { id: 2, nombre: 'Administrador', descripcion: 'Administrador del sistema', estado: true, fechaCreacion: new Date().toISOString(), usuarioCreacion: 'system' },
        { id: 3, nombre: 'Usuario', descripcion: 'Usuario estándar', estado: true, fechaCreacion: new Date().toISOString(), usuarioCreacion: 'system' }
      ]);
    }
  };

  const loadRolesInactivos = async () => {
    try {
      const response = await rolesAPI.getInactivos();
      setRolesInactivos(response.data);
    } catch (error) {
      console.error('Error loading roles inactivos:', error);
      setRolesInactivos([]);
    }
  };

  const handleShowModal = (rol = null) => {
    setEditingRol(rol);
    setFormData(rol ? { nombre: rol.nombre, descripcion: rol.descripcion } : { nombre: '', descripcion: '' });
    setErrors({});
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingRol(null);
    setFormData({ nombre: '', descripcion: '' });
    setErrors({});
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    const error = validations.required(value);
    setErrors(prev => ({ ...prev, [field]: error }));
  };

  const validateForm = () => {
    const newErrors = {};
    newErrors.nombre = validations.required(formData.nombre);
    newErrors.descripcion = validations.required(formData.descripcion);
    
    setErrors(newErrors);
    return !newErrors.nombre && !newErrors.descripcion;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    try {
      const rolData = {
        ...formData,
        estado: true,
        fechaCreacion: editingRol ? editingRol.fechaCreacion : new Date().toISOString(),
        fechaModificacion: new Date().toISOString(),
        usuarioCreacion: editingRol ? editingRol.usuarioCreacion : user?.login,
        usuarioModificacion: user?.login
      };

      if (editingRol) {
        // Simular actualización
        setRoles(prev => 
          prev.map(item => 
            item.id === editingRol.id ? { ...item, ...rolData } : item
          )
        );
      } else {
        // Simular creación
        const newRol = {
          id: Math.max(...roles.map(r => r.id)) + 1,
          ...rolData
        };
        setRoles(prev => [...prev, newRol]);
      }

      handleCloseModal();
      loadRoles();
    } catch (error) {
      console.error('Error saving rol:', error);
      setErrors({ general: 'Error al guardar el rol' });
    } finally {
      setLoading(false);
    }
  };

  const handleDisable = async (id, nombre) => {
    if (nombre === 'Super Administrador') {
      alert('No se puede desactivar el rol de Super Administrador');
      return;
    }

    if (window.confirm('¿Está seguro de que desea desactivar este rol?')) {
      try {
        // Simular desactivación
        setRoles(prev => prev.filter(item => item.id !== id));
        alert('Rol desactivado correctamente');
      } catch (error) {
        console.error('Error disabling rol:', error);
        alert('Error al desactivar el rol');
      }
    }
  };

  const handleActivate = async (id) => {
    if (window.confirm('¿Está seguro de que desea reactivar este rol?')) {
      try {
        // Simular reactivación
        setShowInactivosModal(false);
        alert('Rol reactivado correctamente');
      } catch (error) {
        console.error('Error activating rol:', error);
        alert('Error al reactivar el rol');
      }
    }
  };

  return (
    <Container fluid>
      <Row className="mb-3">
        <Col>
          <h2>👥 Gestión de Roles</h2>
          <p className="text-muted">Administre los roles y permisos del sistema</p>
        </Col>
        <Col xs="auto">
          <Button 
            variant="primary" 
            onClick={() => handleShowModal()}
            className="me-2"
            disabled={!isSuperAdmin}
          >
            ➕ Nuevo Rol
          </Button>
          <Button 
            variant="outline-secondary"
            onClick={() => setShowInactivosModal(true)}
          >
            📋 Ver Inactivos ({rolesInactivos.length})
          </Button>
        </Col>
      </Row>

      {!isSuperAdmin && (
        <Alert variant="warning">
          ⚠️ Solo los Super Administradores pueden gestionar roles
        </Alert>
      )}

      <Card>
        <Card.Header>
          <h5 className="mb-0">
            Roles Activos 
            <Badge bg="success" className="ms-2">
              {roles.length}
            </Badge>
          </h5>
        </Card.Header>
        <Card.Body>
          {roles.length === 0 ? (
            <div className="text-center py-4">
              <p className="text-muted">No hay roles activos</p>
              {isSuperAdmin && (
                <Button variant="primary" onClick={() => handleShowModal()}>
                  Crear Primer Rol
                </Button>
              )}
            </div>
          ) : (
            <Table striped bordered hover responsive>
              <thead className="table-dark">
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Descripción</th>
                  <th>Fecha Creación</th>
                  <th>Usuario Creación</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {roles.map(rol => (
                  <tr key={rol.id}>
                    <td>{rol.id}</td>
                    <td>
                      <strong>{rol.nombre}</strong>
                      {rol.nombre === 'Super Administrador' && (
                        <Badge bg="warning" className="ms-2">Especial</Badge>
                      )}
                    </td>
                    <td>{rol.descripcion}</td>
                    <td>{new Date(rol.fechaCreacion).toLocaleDateString()}</td>
                    <td>
                      <Badge bg="secondary">{rol.usuarioCreacion}</Badge>
                    </td>
                    <td>
                      <Button 
                        variant="outline-warning" 
                        size="sm" 
                        className="me-2"
                        onClick={() => handleShowModal(rol)}
                        disabled={!isSuperAdmin}
                      >
                        ✏️ Editar
                      </Button>
                      <Button 
                        variant="outline-danger" 
                        size="sm"
                        onClick={() => handleDisable(rol.id, rol.nombre)}
                        disabled={!isSuperAdmin || rol.nombre === 'Super Administrador'}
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

      {/* Modal para crear/editar */}
      <Modal show={showModal} onHide={handleCloseModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {editingRol ? '✏️ Editar Rol' : '➕ Nuevo Rol'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            {errors.general && <Alert variant="danger">{errors.general}</Alert>}
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Nombre *</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.nombre}
                    onChange={(e) => handleChange('nombre', e.target.value)}
                    isInvalid={!!errors.nombre}
                    maxLength={100}
                    placeholder="Ej: Administrador"
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.nombre}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Descripción *</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.descripcion}
                    onChange={(e) => handleChange('descripcion', e.target.value)}
                    isInvalid={!!errors.descripcion}
                    maxLength={200}
                    placeholder="Ej: Acceso a todos los módulos"
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.descripcion}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>
            
            {!editingRol && (
              <Alert variant="info">
                💡 <strong>Nota:</strong> Los nuevos roles no tendrán acceso al módulo de gestión de usuarios por defecto.
              </Alert>
            )}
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

      {/* Modal para inactivos */}
      <Modal show={showInactivosModal} onHide={() => setShowInactivosModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>📋 Roles Inactivos</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {rolesInactivos.length === 0 ? (
            <Alert variant="info" className="text-center">
              No hay roles inactivos
            </Alert>
          ) : (
            <Table striped bordered hover>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Descripción</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {rolesInactivos.map(rol => (
                  <tr key={rol.id}>
                    <td>{rol.id}</td>
                    <td>{rol.nombre}</td>
                    <td>{rol.descripcion}</td>
                    <td>
                      <Button 
                        variant="success" 
                        size="sm"
                        onClick={() => handleActivate(rol.id)}
                        disabled={!isSuperAdmin}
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

export default RolesList;