import React, { useState, useEffect } from 'react';
import { Container, Table, Button, Modal, Form, Alert, Card, Row, Col, Badge } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { tiposDocumentoAPI } from '../../services/api';
import { validations } from '../../utils/validations';
import { useAuth } from '../../contexts/AuthContext';

const TiposDocumentoList = () => {
  const [tiposDocumento, setTiposDocumento] = useState([]);
  const [tiposDocumentoInactivos, setTiposDocumentoInactivos] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showInactivosModal, setShowInactivosModal] = useState(false);
  const [editingTipo, setEditingTipo] = useState(null);
  const [formData, setFormData] = useState({ nombre: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadTiposDocumento();
    loadTiposDocumentoInactivos();
  }, []);

  const loadTiposDocumento = async () => {
    try {
      const response = await tiposDocumentoAPI.getAll();
      const activos = response.data.filter(item => item.estado !== false);
      setTiposDocumento(activos);
    } catch (error) {
      console.error('Error loading tipos documento:', error);
      // Datos de ejemplo para desarrollo con auditoría
      setTiposDocumento([
        { 
          id: 1, 
          nombre: 'Cédula de Ciudadanía', 
          estado: true, 
          fechaCreacion: '2024-01-01T10:00:00Z', 
          usuarioCreacion: 'system',
          fechaModificacion: '2024-01-01T10:00:00Z',
          usuarioModificacion: 'system'
        },
        { 
          id: 2, 
          nombre: 'Cédula de Extranjería', 
          estado: true, 
          fechaCreacion: '2024-01-01T10:05:00Z', 
          usuarioCreacion: 'system',
          fechaModificacion: '2024-01-01T10:05:00Z',
          usuarioModificacion: 'system'
        },
        { 
          id: 3, 
          nombre: 'Tarjeta de Identidad', 
          estado: true, 
          fechaCreacion: '2024-01-01T10:10:00Z', 
          usuarioCreacion: 'system',
          fechaModificacion: '2024-01-01T10:10:00Z',
          usuarioModificacion: 'system'
        }
      ]);
    }
  };

  const loadTiposDocumentoInactivos = async () => {
    try {
      const response = await tiposDocumentoAPI.getInactivos();
      setTiposDocumentoInactivos(response.data);
    } catch (error) {
      console.error('Error loading tipos documento inactivos:', error);
      setTiposDocumentoInactivos([]);
    }
  };

  const handleShowModal = (tipo = null) => {
    setEditingTipo(tipo);
    setFormData(tipo ? { nombre: tipo.nombre } : { nombre: '' });
    setErrors({});
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingTipo(null);
    setFormData({ nombre: '' });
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
    
    setErrors(newErrors);
    return !newErrors.nombre;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    try {
      // Verificar si ya existe un tipo inactivo con el mismo nombre
      const existeInactivo = tiposDocumentoInactivos.find(
        item => item.nombre.toLowerCase() === formData.nombre.toLowerCase() && item.id !== editingTipo?.id
      );

      if (existeInactivo && !editingTipo) {
        if (window.confirm(`Ya existe un tipo de documento inactivo con el nombre "${formData.nombre}". ¿Desea reactivarlo?`)) {
          // Reactivar el elemento inactivo
          const tipoReactivated = {
            ...existeInactivo,
            estado: true,
            fechaModificacion: new Date().toISOString(),
            usuarioModificacion: user?.login
          };
          
          setTiposDocumento(prev => [...prev, tipoReactivated]);
          setTiposDocumentoInactivos(prev => prev.filter(item => item.id !== existeInactivo.id));
          
          handleCloseModal();
          return;
        } else {
          return; // No hacer nada si el usuario cancela
        }
      }

      // Verificar si ya existe un tipo activo con el mismo nombre
      const existeActivo = tiposDocumento.find(
        item => item.nombre.toLowerCase() === formData.nombre.toLowerCase() && item.id !== editingTipo?.id
      );

      if (existeActivo) {
        setErrors({ general: `Ya existe un tipo de documento activo con el nombre "${formData.nombre}"` });
        return;
      }

      const tipoData = {
        nombre: formData.nombre,
        estado: true,
        fechaCreacion: editingTipo ? editingTipo.fechaCreacion : new Date().toISOString(),
        fechaModificacion: new Date().toISOString(),
        usuarioCreacion: editingTipo ? editingTipo.usuarioCreacion : user?.login,
        usuarioModificacion: user?.login
      };

      if (editingTipo) {
        // Simular actualización con auditoría
        setTiposDocumento(prev => 
          prev.map(item => 
            item.id === editingTipo.id ? { 
              ...item, 
              ...tipoData,
              fechaModificacion: new Date().toISOString(),
              usuarioModificacion: user?.login
            } : item
          )
        );
      } else {
        // Simular creación con auditoría
        const newTipo = {
          id: Math.max(...tiposDocumento.map(t => t.id), 0) + 1,
          ...tipoData
        };
        setTiposDocumento(prev => [...prev, newTipo]);
      }

      handleCloseModal();
    } catch (error) {
      console.error('Error saving tipo documento:', error);
      setErrors({ general: 'Error al guardar el tipo de documento' });
    } finally {
      setLoading(false);
    }
  };

  const handleDisable = async (id, nombre) => {
    if (window.confirm(`¿Está seguro de que desea desactivar el tipo de documento "${nombre}"?`)) {
      try {
        // Simular desactivación con auditoría
        const tipoDesactivado = tiposDocumento.find(item => item.id === id);
        if (tipoDesactivado) {
          const tipoConAuditoria = {
            ...tipoDesactivado,
            estado: false,
            fechaModificacion: new Date().toISOString(),
            usuarioModificacion: user?.login
          };
          
          setTiposDocumento(prev => prev.filter(item => item.id !== id));
          setTiposDocumentoInactivos(prev => [...prev, tipoConAuditoria]);
        }
        
        alert('Tipo de documento desactivado correctamente');
      } catch (error) {
        console.error('Error disabling tipo documento:', error);
        alert('Error al desactivar el tipo de documento');
      }
    }
  };

  const handleActivate = async (tipo) => {
    if (window.confirm(`¿Está seguro de que desea reactivar el tipo de documento "${tipo.nombre}"?`)) {
      try {
        // Simular reactivación con auditoría
        const tipoReactivado = {
          ...tipo,
          estado: true,
          fechaModificacion: new Date().toISOString(),
          usuarioModificacion: user?.login
        };
        
        setTiposDocumentoInactivos(prev => prev.filter(item => item.id !== tipo.id));
        setTiposDocumento(prev => [...prev, tipoReactivado]);
        setShowInactivosModal(false);
        
        alert('Tipo de documento reactivado correctamente');
      } catch (error) {
        console.error('Error activating tipo documento:', error);
        alert('Error al reactivar el tipo de documento');
      }
    }
  };

  const formatFecha = (fechaISO) => {
    return new Date(fechaISO).toLocaleString('es-ES', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  return (
    <Container fluid>
      <Row className="mb-3">
        <Col>
          <h2>📄 Gestión de Tipos de Documento</h2>
          <p className="text-muted">Administre los tipos de documento de identidad del sistema</p>
        </Col>
        <Col xs="auto">
          <Button 
            variant="primary" 
            onClick={() => handleShowModal()}
            className="me-2"
          >
            ➕ Nuevo Tipo Documento
          </Button>
          <Button 
            variant="outline-secondary"
            onClick={() => setShowInactivosModal(true)}
          >
            📋 Ver Inactivos ({tiposDocumentoInactivos.length})
          </Button>
        </Col>
      </Row>

      <Card>
        <Card.Header>
          <h5 className="mb-0">
            Tipos de Documento Activos 
            <Badge bg="success" className="ms-2">
              {tiposDocumento.length}
            </Badge>
          </h5>
        </Card.Header>
        <Card.Body>
          {tiposDocumento.length === 0 ? (
            <div className="text-center py-4">
              <p className="text-muted">No hay tipos de documento activos</p>
              <Button variant="primary" onClick={() => handleShowModal()}>
                Crear Primer Tipo de Documento
              </Button>
            </div>
          ) : (
            <Table striped bordered hover responsive>
              <thead className="table-dark">
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Fecha Creación</th>
                  <th>Usuario Creación</th>
                  <th>Última Modificación</th>
                  <th>Usuario Modificación</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {tiposDocumento.map(tipo => (
                  <tr key={tipo.id}>
                    <td>
                      <Badge bg="secondary">#{tipo.id}</Badge>
                    </td>
                    <td>
                      <strong>{tipo.nombre}</strong>
                    </td>
                    <td>
                      <small>{formatFecha(tipo.fechaCreacion)}</small>
                    </td>
                    <td>
                      <Badge bg="info">{tipo.usuarioCreacion}</Badge>
                    </td>
                    <td>
                      <small>{formatFecha(tipo.fechaModificacion)}</small>
                    </td>
                    <td>
                      <Badge bg="warning">{tipo.usuarioModificacion}</Badge>
                    </td>
                    <td>
                      <Button 
                        variant="outline-warning" 
                        size="sm" 
                        className="me-2"
                        onClick={() => handleShowModal(tipo)}
                      >
                        ✏️ Editar
                      </Button>
                      <Button 
                        variant="outline-danger" 
                        size="sm"
                        onClick={() => handleDisable(tipo.id, tipo.nombre)}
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
            {editingTipo ? '✏️ Editar Tipo Documento' : '➕ Nuevo Tipo Documento'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            {errors.general && <Alert variant="danger">{errors.general}</Alert>}
            
            <Row>
              <Col md={12}>
                <Form.Group className="mb-3">
                  <Form.Label>Nombre del Tipo de Documento *</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.nombre}
                    onChange={(e) => handleChange('nombre', e.target.value)}
                    isInvalid={!!errors.nombre}
                    maxLength={100}
                    placeholder="Ej: Cédula de Ciudadanía, Pasaporte, etc."
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.nombre}
                  </Form.Control.Feedback>
                  <Form.Text className="text-muted">
                    Este será el nombre único que identifique el tipo de documento
                  </Form.Text>
                </Form.Group>
              </Col>
            </Row>

            {/* Información de auditoría para edición */}
            {editingTipo && (
              <Card className="bg-light">
                <Card.Body>
                  <h6 className="mb-3">📊 Información de Auditoría</h6>
                  <Row>
                    <Col md={6}>
                      <strong>Fecha Creación:</strong><br />
                      <small>{formatFecha(editingTipo.fechaCreacion)}</small>
                    </Col>
                    <Col md={6}>
                      <strong>Usuario Creación:</strong><br />
                      <Badge bg="info">{editingTipo.usuarioCreacion}</Badge>
                    </Col>
                    <Col md={6} className="mt-2">
                      <strong>Última Modificación:</strong><br />
                      <small>{formatFecha(editingTipo.fechaModificacion)}</small>
                    </Col>
                    <Col md={6} className="mt-2">
                      <strong>Usuario Modificación:</strong><br />
                      <Badge bg="warning">{editingTipo.usuarioModificacion}</Badge>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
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
          <Modal.Title>📋 Tipos de Documento Inactivos</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {tiposDocumentoInactivos.length === 0 ? (
            <Alert variant="info" className="text-center">
              No hay tipos de documento inactivos
            </Alert>
          ) : (
            <Table striped bordered hover>
              <thead className="table-danger">
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Fecha Desactivación</th>
                  <th>Usuario Desactivación</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {tiposDocumentoInactivos.map(tipo => (
                  <tr key={tipo.id}>
                    <td>
                      <Badge bg="secondary">#{tipo.id}</Badge>
                    </td>
                    <td>
                      <strong>{tipo.nombre}</strong>
                    </td>
                    <td>
                      <small>{formatFecha(tipo.fechaModificacion)}</small>
                    </td>
                    <td>
                      <Badge bg="danger">{tipo.usuarioModificacion}</Badge>
                    </td>
                    <td>
                      <Button 
                        variant="success" 
                        size="sm"
                        onClick={() => handleActivate(tipo)}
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

export default TiposDocumentoList;