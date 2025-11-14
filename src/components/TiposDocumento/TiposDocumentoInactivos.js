import React, { useState, useEffect } from 'react';
import { Container, Table, Button, Alert, Card, Row, Col, Badge } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { tiposDocumentoAPI } from '../../services/api';

const TiposDocumentoInactivos = () => {
  const [tiposDocumento, setTiposDocumento] = useState([]);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    loadTiposDocumentoInactivos();
  }, []);

  const loadTiposDocumentoInactivos = async () => {
    try {
      const response = await tiposDocumentoAPI.getInactivos();
      setTiposDocumento(response.data);
    } catch (error) {
      console.error('Error loading tipos documento inactivos:', error);
    }
  };

  const handleActivate = async (id) => {
    if (window.confirm('¿Está seguro de que desea reactivar este tipo de documento?')) {
      setLoading(true);
      try {
        await tiposDocumentoAPI.activate(id);
        loadTiposDocumentoInactivos();
      } catch (error) {
        console.error('Error activating tipo documento:', error);
        alert('Error al reactivar el tipo de documento');
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <Container fluid>
      <Row className="mb-3">
        <Col>
          <h2>Tipos de Documento Inactivos</h2>
          <p className="text-muted">Tipos de documento que han sido desactivados</p>
        </Col>
        <Col xs="auto">
          <Button 
            variant="outline-primary"
            onClick={() => navigate('/dashboard/tipos-documento')}
          >
            ↩️ Volver a Activos
          </Button>
        </Col>
      </Row>

      <Card>
        <Card.Header>
          <h5 className="mb-0">
            Tipos de Documento Inactivos
            <Badge bg="danger" className="ms-2">
              {tiposDocumento.length}
            </Badge>
          </h5>
        </Card.Header>
        <Card.Body>
          {tiposDocumento.length === 0 ? (
            <Alert variant="info" className="text-center">
              No hay tipos de documento inactivos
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
                {tiposDocumento.map(tipo => (
                  <tr key={tipo.id}>
                    <td>{tipo.id}</td>
                    <td>
                      <strong>{tipo.nombre}</strong>
                    </td>
                    <td>{tipo.descripcion}</td>
                    <td>{new Date(tipo.fechaCreacion).toLocaleDateString()}</td>
                    <td>
                      <Badge bg="secondary">{tipo.usuarioCreacion}</Badge>
                    </td>
                    <td>
                      <Button 
                        variant="success" 
                        size="sm"
                        onClick={() => handleActivate(tipo.id)}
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

export default TiposDocumentoInactivos;