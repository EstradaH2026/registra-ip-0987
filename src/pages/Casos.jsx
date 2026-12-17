import { useEffect, useState } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Link, useLocation } from 'react-router-dom';

const API_URL = 'http://localhost:4000';
const COLUMNAS = ['Reportado', 'En revisión', 'Resuelto'];

function formatearTiempoEnEstado(fechaIso) {
  if (!fechaIso) return 'Recién actualizado';
  const inicio = new Date(fechaIso).getTime();
  if (Number.isNaN(inicio)) return 'Recién actualizado';

  const diffSeg = Math.max(0, Math.floor((Date.now() - inicio) / 1000));
  if (diffSeg < 60) return `${diffSeg}s en este estado`;

  const diffMin = Math.floor(diffSeg / 60);
  if (diffMin < 60) return `${diffMin}m en este estado`;

  const diffHoras = Math.floor(diffMin / 60);
  if (diffHoras < 24) return `${diffHoras}h ${diffMin % 60}m en este estado`;

  const diffDias = Math.floor(diffHoras / 24);
  return `${diffDias}d ${diffHoras % 24}h en este estado`;
}

export default function Casos() {
  const { state } = useLocation();
  const [casos, setCasos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [alerta, setAlerta] = useState(
    state?.casoCreado
      ? {
          tipo: 'exito',
          texto: `Caso ${state.casoCreado.folio} creado en "Reportado" (${state.casoCreado.porcentajeSimilitud}% similitud).`,
        }
      : null
  );

  async function cargarCasos() {
    setCargando(true);
    try {
      const res = await fetch(`${API_URL}/casos`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'No se pudieron cargar los casos.');
      }
      setCasos(Array.isArray(data) ? data : []);
    } catch (err) {
      setAlerta({
        tipo: 'error',
        texto: err.message || 'Error al consultar /casos.',
      });
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargarCasos();
  }, []);

  async function handleDragEnd(result) {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId) return;

    const nuevoEstado = destination.droppableId;
    const casoPrevio = casos.find((c) => c.folio === draggableId);
    if (!casoPrevio) return;

    setAlerta(null);

    try {
      const res = await fetch(`${API_URL}/casos/${encodeURIComponent(draggableId)}/estado`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: nuevoEstado }),
      });

      const data = await res.json();
      if (!res.ok) {
        setAlerta({
          tipo: 'error',
          texto: data.error || 'Transición de estado rechazada por el servidor.',
        });
        return;
      }

      setCasos((prev) =>
        prev.map((item) => (item.folio === draggableId ? data.caso : item))
      );
      setAlerta({
        tipo: 'exito',
        texto: `Caso ${draggableId} movido a "${nuevoEstado}".`,
      });
    } catch (err) {
      setAlerta({
        tipo: 'error',
        texto: err.message || 'Error de conexión al actualizar estado.',
      });
    }
  }

  return (
    <section style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1.25rem',
        }}
      >
        <div>
          <h2 style={{ margin: 0, color: '#4A066A' }}>
            Tablero de Expedientes de Plagio (Práctica 7)
          </h2>
          <p style={{ margin: '0.25rem 0 0', fontSize: '0.9rem', color: '#555' }}>
            Arrastra cada tarjeta en orden secuencial: Reportado → En revisión → Resuelto.
          </p>
        </div>

        <Link
          to="/galeria"
          style={{
            background: '#4A066A',
            color: '#fff',
            padding: '0.6rem 1rem',
            borderRadius: '6px',
            textDecoration: 'none',
            fontWeight: 'bold',
            minHeight: '44px',
            display: 'inline-flex',
            alignItems: 'center',
          }}
        >
          ← Ir a Galería
        </Link>
      </div>

      {alerta && (
        <div
          role="alert"
          style={{
            marginBottom: '1rem',
            padding: '0.9rem 1rem',
            borderRadius: '8px',
            background: alerta.tipo === 'error' ? '#fdecea' : '#e8f5e9',
            color: alerta.tipo === 'error' ? '#b71c1c' : '#1b5e20',
            border: `1px solid ${alerta.tipo === 'error' ? '#f5c6cb' : '#a5d6a7'}`,
            fontWeight: 'bold',
          }}
        >
          {alerta.texto}
        </div>
      )}

      {cargando ? (
        <p>Cargando expedientes...</p>
      ) : (
        <DragDropContext onDragEnd={handleDragEnd}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '1.25rem',
              alignItems: 'start',
            }}
          >
            {COLUMNAS.map((columna) => {
              const tarjetasColumna = casos.filter(
                (c) => (c.estado || 'Reportado') === columna
              );

              return (
                <Droppable key={columna} droppableId={columna}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      style={{
                        background: snapshot.isDraggingOver ? '#F2D9FC' : '#fff',
                        border: '1px solid #d8c7e3',
                        borderRadius: '10px',
                        padding: '1rem',
                        minHeight: '360px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.75rem',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          borderBottom: '2px solid #4A066A',
                          paddingBottom: '0.5rem',
                        }}
                      >
                        <h3 style={{ margin: 0, fontSize: '1.05rem', color: '#4A066A' }}>
                          {columna}
                        </h3>
                        <span
                          style={{
                            background: '#F2D9FC',
                            color: '#4A066A',
                            fontWeight: 'bold',
                            borderRadius: '999px',
                            padding: '0.15rem 0.65rem',
                            fontSize: '0.85rem',
                          }}
                        >
                          {tarjetasColumna.length}
                        </span>
                      </div>

                      {tarjetasColumna.map((caso, index) => (
                        <Draggable key={caso.folio} draggableId={caso.folio} index={index}>
                          {(dragProvided, dragSnapshot) => (
                            <article
                              ref={dragProvided.innerRef}
                              {...dragProvided.draggableProps}
                              {...dragProvided.dragHandleProps}
                              style={{
                                ...dragProvided.draggableProps.style,
                                background: '#faf7fc',
                                border: dragSnapshot.isDragging
                                  ? '2px solid #4A066A'
                                  : '1px solid #e0d4e7',
                                borderRadius: '8px',
                                padding: '0.85rem',
                                boxShadow: dragSnapshot.isDragging
                                  ? '0 8px 20px rgba(74, 6, 106, 0.2)'
                                  : 'none',
                              }}
                            >
                              <div
                                style={{
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                  gap: '0.5rem',
                                  marginBottom: '0.4rem',
                                }}
                              >
                                <strong style={{ color: '#4A066A', fontSize: '0.92rem' }}>
                                  {caso.folio}
                                </strong>
                                <span
                                  style={{
                                    background: '#fdecea',
                                    color: '#c62828',
                                    fontWeight: 'bold',
                                    fontSize: '0.82rem',
                                    padding: '0.15rem 0.5rem',
                                    borderRadius: '6px',
                                  }}
                                >
                                  {caso.porcentajeSimilitud}% similitud
                                </span>
                              </div>

                              <p style={{ margin: '0.25rem 0', fontSize: '0.86rem' }}>
                                <strong>Original:</strong> {caso.folioObraOriginal}
                              </p>
                              <p style={{ margin: '0.25rem 0', fontSize: '0.86rem' }}>
                                <strong>Sospechosa:</strong> {caso.folioObraSospechosa}
                              </p>
                              <p style={{ margin: '0.4rem 0 0', fontSize: '0.78rem', color: '#555' }}>
                                <strong>Tiempo:</strong>{' '}
                                {formatearTiempoEnEstado(caso.fechaCambioEstado || caso.fechaReporte)}
                              </p>
                            </article>
                          )}
                        </Draggable>
                      ))}

                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              );
            })}
          </div>
        </DragDropContext>
      )}
    </section>
  );
}