import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

const API_URL = 'http://localhost:4000';

function obtenerEstiloSimilitud(porcentaje) {
  if (porcentaje > 70) {
    return {
      nivel: 'Alta similitud (> 70%)',
      colorPrincipal: '#c62828',
      fondoBadge: '#fdecea',
      bordeCard: '#ef9a9a',
      requiereReporte: true,
    };
  }
  if (porcentaje >= 40) {
    return {
      nivel: 'Similitud moderada (40% - 70%)',
      colorPrincipal: '#b26a00',
      fondoBadge: '#fff8e1',
      bordeCard: '#ffe082',
      requiereReporte: false,
    };
  }
  return {
    nivel: 'Baja similitud (< 40%)',
    colorPrincipal: '#2e7d32',
    fondoBadge: '#e8f5e9',
    bordeCard: '#a5d6a7',
    requiereReporte: false,
  };
}

function TarjetaObra({ obra, etiqueta }) {
  if (!obra) return null;

  const imagenSrc = obra.archivoUrl
    ? obra.archivoUrl.startsWith('http')
      ? obra.archivoUrl
      : `${API_URL}${obra.archivoUrl}`
    : null;

  return (
    <div
      style={{
        background: '#fff',
        border: '1px solid #e0d4e7',
        borderRadius: '10px',
        padding: '1rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5rem',
      }}
    >
      <span
        style={{
          alignSelf: 'flex-start',
          background: '#F2D9FC',
          color: '#4A066A',
          fontWeight: 'bold',
          fontSize: '0.78rem',
          padding: '0.2rem 0.6rem',
          borderRadius: '999px',
        }}
      >
        {etiqueta}
      </span>

      {imagenSrc && (
        <img
          src={imagenSrc}
          alt={obra.titulo}
          style={{
            width: '100%',
            height: '160px',
            objectFit: 'cover',
            borderRadius: '8px',
            background: '#f3eef6',
          }}
        />
      )}

      <p style={{ margin: 0, fontSize: '0.85rem', color: '#4A066A', fontWeight: 'bold' }}>
        {obra.folio}
      </p>
      <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#1f1626' }}>{obra.titulo}</h3>
      <p style={{ margin: 0, fontSize: '0.9rem' }}>
        <strong>Autor:</strong> {obra.autor || 'Anónimo'}
      </p>
      <p style={{ margin: 0, fontSize: '0.9rem' }}>
        <strong>Categoría:</strong> {obra.categoria}
      </p>
      <p style={{ margin: 0, fontSize: '0.9rem', color: '#333' }}>
        <strong>Descripción:</strong> {obra.descripcion || 'Sin descripción'}
      </p>
      {obra.fechaRegistro && (
        <p style={{ margin: 0, fontSize: '0.82rem', color: '#666' }}>
          <strong>Fecha:</strong> {new Date(obra.fechaRegistro).toLocaleDateString()}
        </p>
      )}
    </div>
  );
}

export default function ComparadorSimilitud() {
  const { folio } = useParams();
  const navigate = useNavigate();

  const [obraBase, setObraBase] = useState(null);
  const [similares, setSimilares] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [reportandoFolio, setReportandoFolio] = useState('');
  const [avisoReporte, setAvisoReporte] = useState(null);

  useEffect(() => {
    let activo = true;

    async function cargarSimilitudes() {
      setCargando(true);
      setError('');
      setAvisoReporte(null);
      try {
        const res = await fetch(`${API_URL}/obras/${encodeURIComponent(folio)}/similares`);
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || 'No se pudo consultar la similitud de la obra.');
        }

        if (activo) {
          setObraBase(data.obraBase || null);
          setSimilares(Array.isArray(data.similares) ? data.similares : []);
        }
      } catch (err) {
        if (activo) {
          setError(err.message || 'Error al cargar la comparación.');
        }
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    }

    if (folio) {
      cargarSimilitudes();
    } else {
      setCargando(false);
      setError('Selecciona una obra desde la Galería o su detalle para comparar similitud.');
    }

    return () => {
      activo = false;
    };
  }, [folio]);

  async function handleReportarPlagio(candidata, porcentajeSimilitud) {
    if (!obraBase || !candidata) return;
    setReportandoFolio(candidata.folio);
    setAvisoReporte(null);

    try {
      const res = await fetch(`${API_URL}/casos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          folioObraOriginal: obraBase.folio,
          folioObraSospechosa: candidata.folio,
          porcentajeSimilitud,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'No se pudo registrar el caso de plagio.');
      }

      navigate('/casos', {
        state: {
          casoCreado: data.caso,
        },
      });
    } catch (err) {
      setAvisoReporte({
        tipo: 'error',
        texto: err.message || 'Error al reportar el caso.',
      });
    } finally {
      setReportandoFolio('');
    }
  }

  return (
    <section style={{ maxWidth: '1100px', margin: '0 auto' }}>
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
            Comparador de Similitud entre Obras
          </h2>
          <p style={{ margin: '0.25rem 0 0', fontSize: '0.9rem', color: '#555' }}>
            Simulación educativa basada en coincidencia léxica de título y descripción.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <Link
            to="/casos"
            style={{
              background: '#F2D9FC',
              color: '#4A066A',
              padding: '0.6rem 1rem',
              borderRadius: '6px',
              textDecoration: 'none',
              fontWeight: 'bold',
              minHeight: '44px',
              display: 'inline-flex',
              alignItems: 'center',
              border: '1px solid #4A066A',
            }}
          >
            Ver Tablero de Casos
          </Link>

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
            ← Volver a la Galería
          </Link>
        </div>
      </div>

      {avisoReporte?.tipo === 'error' && (
        <div
          role="alert"
          style={{
            background: '#fdecea',
            color: '#b71c1c',
            padding: '0.9rem 1rem',
            borderRadius: '8px',
            border: '1px solid #f5c6cb',
            marginBottom: '1rem',
          }}
        >
          {avisoReporte.texto}
        </div>
      )}

      {cargando && <p>Calculando similitud con otras obras...</p>}

      {!cargando && error && (
        <div
          role="alert"
          style={{
            background: '#fdecea',
            color: '#b71c1c',
            padding: '1rem',
            borderRadius: '8px',
            border: '1px solid #f5c6cb',
          }}
        >
          {error}
        </div>
      )}

      {!cargando && !error && obraBase && similares.length === 0 && (
        <div
          style={{
            background: '#fff',
            padding: '1.25rem',
            borderRadius: '8px',
            border: '1px solid #e0d4e7',
          }}
        >
          No hay otras obras registradas para comparar con <strong>{obraBase.folio}</strong>.
        </div>
      )}

      {!cargando && !error && obraBase && similares.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {similares.map(({ obra: candidata, porcentajeSimilitud, coincidencias }) => {
            const estilo = obtenerEstiloSimilitud(porcentajeSimilitud);
            const estaReportando = reportandoFolio === candidata.folio;

            return (
              <article
                key={candidata.folio}
                style={{
                  background: '#fff',
                  border: `2px solid ${estilo.bordeCard}`,
                  borderRadius: '12px',
                  padding: '1.25rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1rem',
                }}
              >
                <div
                  style={{
                    background: estilo.fondoBadge,
                    borderRadius: '8px',
                    padding: '0.9rem 1rem',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '0.5rem',
                      marginBottom: '0.5rem',
                    }}
                  >
                    <span style={{ fontWeight: 'bold', color: estilo.colorPrincipal }}>
                      Similitud detectada: {porcentajeSimilitud}% — {estilo.nivel}
                    </span>

                    {estilo.requiereReporte && (
                      <button
                        type="button"
                        disabled={estaReportando}
                        onClick={() => handleReportarPlagio(candidata, porcentajeSimilitud)}
                        style={{
                          background: '#c62828',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '6px',
                          padding: '0.55rem 1rem',
                          fontWeight: 'bold',
                          cursor: estaReportando ? 'not-allowed' : 'pointer',
                          minHeight: '44px',
                        }}
                      >
                        {estaReportando ? 'Reportando...' : 'Reportar como plagio'}
                      </button>
                    )}
                  </div>

                  <div
                    style={{
                      width: '100%',
                      height: '14px',
                      background: '#e5e7eb',
                      borderRadius: '999px',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${Math.min(100, Math.max(0, porcentajeSimilitud))}%`,
                        height: '100%',
                        background: estilo.colorPrincipal,
                        transition: 'width 0.3s ease',
                      }}
                    />
                  </div>

                  {Array.isArray(coincidencias) && coincidencias.length > 0 && (
                    <p style={{ margin: '0.5rem 0 0', fontSize: '0.85rem', color: '#333' }}>
                      <strong>Palabras coincidentes:</strong> {coincidencias.join(', ')}
                    </p>
                  )}
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                    gap: '1rem',
                  }}
                >
                  <TarjetaObra obra={obraBase} etiqueta="Obra original" />
                  <TarjetaObra obra={candidata} etiqueta="Posible coincidencia" />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}