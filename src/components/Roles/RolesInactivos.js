import React, { useState, useEffect } from 'react';
import { Container, Table, Button, Alert, Card, Row, Col, Badge } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { rolesAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

const RolesInactivos = () => {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadRolesInactivos();
  }, []);

  const loadRolesInactivos = async () => {
    try {
      const response = await rolesAPI.getInactivos();
      setRoles(response.data);
    } catch (error) {
      console.error('Error loading roles inactivos:', error);
    }
  };

  const handleActivate = async (id) => {
    if (window.confirm('¿Está seguro de que desea reactivar este rol?')) {
      setLoading(true);
      try {
        await rolesAPI.activate(id);
        loadRolesInactivos();
      } catch (error) {
        console.error('Error activating rol:', error);
        alert('Error al reactivar el rol');
      } finally {
        setLoading(false);
      }
    }
  };

  const isSuperAdmin = user?.rol === 1;

  return (
    <Container fluid>
      <Row className="mb-3">
        <Col>
          <h2>Roles Inactivos</h2>
          <p className="text-muted">Roles que han sido desactivados</p>
        </Col>
        <Col xs="auto">
          <Button 
            variant="outline-primary"
            onClick={() => navigate('/dashboard/roles')}
          >
            ↩️ Volver a Activos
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
            Roles Inactivos
            <Badge bg="danger" className="ms-2">
              {roles.length}
            </Badge>
          </h5>
        </Card.Header>
        <Card.Body>
          {roles.length === 0 ? (
            <Alert variant="info" className="text-center">
              No hay roles inactivos
            </Alert>
          ) : (
            <Table striped bordered hover responsive>
              <thead className="table-danger">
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
                    </td>
                    <td>{rol.descripcion}</td>
                    <td>{new Date(rol.fechaCreacion).toLocaleDateString()}</td>
                    <td>
                      <Badge bg="secondary">{rol.usuarioCreacion}</Badge>
                    </td>
                    <td>
                      <Button 
                        variant="success" 
                        size="sm"
                        onClick={() => handleActivate(rol.id)}
                        disabled={loading || !isSuperAdmin}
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

export default RolesInactivos;