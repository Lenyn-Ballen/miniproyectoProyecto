import React, { useState, useEffect } from 'react';
import { Container, Table, Button, Alert, Card, Row, Col, Badge } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { usuariosAPI, tiposDocumentoAPI, rolesAPI } from '../../services/api';

const UsuariosInactivos = () => {
  const [usuarios, setUsuarios] = useState([]);
  const [tiposDocumento, setTiposDocumento] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    loadUsuariosInactivos();
    loadTiposDocumento();
    loadRoles();
  }, []);

  const loadUsuariosInactivos = async () => {
    try {
      const response = await usuariosAPI.getInactivos();
      setUsuarios(response.data);
    } catch (error) {
      console.error('Error loading usuarios inactivos:', error);
    }
  };

  const loadTiposDocumento = async () => {
    try {
      const response = await tiposDocumentoAPI.getAll();
      setTiposDocumento(response.data);
    } catch (error) {
      console.error('Error loading tipos documento:', error);
    }
  };

  const loadRoles = async () => {
    try {
      const response = await rolesAPI.getAll();
      setRoles(response.data);
    } catch (error) {
      console.error('Error loading roles:', error);
    }
  };

  const handleActivate = async (id, nombres, apellidos) => {
    if (window.confirm(`¿Está seguro de que desea reactivar al usuario ${nombres} ${apellidos}?`)) {
      setLoading(true);
      try {
        await usuariosAPI.activate(id);
        loadUsuariosInactivos();
      } catch (error) {
        console.error('Error activating usuario:', error);
        alert('Error al reactivar el usuario');
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <Container fluid>
      <Row className="mb-3">
        <Col>
          <h2>Usuarios Inactivos</h2>
          <p className="text-muted">Usuarios que han sido desactivados</p>
        </Col>
        <Col xs="auto">
          <Button 
            variant="outline-primary"
            onClick={() => navigate('/dashboard/usuarios')}
          >
            ↩️ Volver a Activos
          </Button>
        </Col>
      </Row>

      <Card>
        <Card.Header>
          <h5 className="mb-0">
            Usuarios Inactivos
            <Badge bg="danger" className="ms-2">
              {usuarios.length}
            </Badge>
          </h5>
        </Card.Header>
        <Card.Body>
          {usuarios.length === 0 ? (
            <Alert variant="info" className="text-center">
              No hay usuarios inactivos
            </Alert>
          ) : (
            <Table striped bordered hover responsive>
              <thead className="table-danger">
                <tr>
                  <th>ID</th>
                  <th>Login</th>
                  <th>Nombres</th>
                  <th>Apellidos</th>
                  <th>Documento</th>
                  <th>Email</th>
                  <th>Rol</th>
                  <th>Fecha Desactivación</th>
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
                      <Badge bg="secondary">
                        {roles.find(r => r.id === usuario.rol)?.nombre}
                      </Badge>
                    </td>
                    <td>
                      {usuario.fechaModificacion ? 
                        new Date(usuario.fechaModificacion).toLocaleDateString() : 
                        'No disponible'
                      }
                    </td>
                    <td>
                      <Button 
                        variant="success" 
                        size="sm"
                        onClick={() => handleActivate(usuario.id, usuario.nombres, usuario.apellidos)}
                        disabled={loading}
                      >
                        🔄 Reactivar
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default UsuariosInactivos;