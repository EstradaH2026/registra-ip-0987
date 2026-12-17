import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import RegistrarObra from '../pages/RegistrarObra';
import DetalleObra from '../components/DetalleObra';

const API_URL = 'http://localhost:4000';
const STORAGE_KEY_OBRAS = 'registraIpObras';

function leerObrasLocales() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY_OBRAS) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export default function Dashboard() {
  const [usuario, setUsuario] = useState({ nombre: '', correo: '', tipoCreador: '' });
  const [obras, setObras] = useState([]);
  const [obraSeleccionada, setObraSeleccionada] = useState(null);
  const navigate = useNavigate();

  const cargarObras = useCallback(async () => {
    const locales = leerObrasLocales();

    try {
      const resp = await fetch(`${API_URL}/obras`);
      if (resp.ok) {
        const data = await resp.json();
        const remotas = Array.isArray(data) ? data : [];
        const combinadas = [...remotas];

        for (const local of locales) {
          if (!combinadas.some((item) => item.folio === local.folio)) {
            combinadas.push(local);
          }
        }

        setObras(combinadas);
        return;
      }
    } catch {
      // Sin servidor en :4000: usar registros locales
    }

    setObras(locales);
  }, []);

  useEffect(() => {
    const datosGuardados = localStorage.getItem('registraInUsuario');
    if (datosGuardados) {
      try {
        setUsuario(JSON.parse(datosGuardados));
      } catch {
        setUsuario({ nombre: '', correo: '', tipoCreador: '' });
      }
    }
    cargarObras();
  }, [cargarObras]);

  const handleCerrarSesion = () => {
    localStorage.removeItem('registraInUsuario');
    navigate('/');
  };

  return (
    <div style={{ maxWidth: '850px', margin: '0 auto' }}>
      <div
        style={{
          padding: '2rem',
          background: '#fff',
          borderRadius: '8px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <h2>Panel Principal (Dashboard)</h2>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn-primary"
              onClick={() => navigate('/galeria')}
            >
              Ir a Galería
            </button>
            <button
              type="button"
              onClick={handleCerrarSesion}
              style={{
                backgroundColor: '#e53e3e',
                color: '#fff',
                padding: '0.6rem 1.2rem',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: 'bold',
              }}
            >
              Cerrar Sesión
            </button>
          </div>
        </div>

        <div
          style={{
            margin: '1.5rem 0 0',
            padding: '1rem',
            background: '#F9F5FC',
            borderRadius: '6px',
            borderLeft: '4px solid var(--primary, #4A066A)',
          }}
        >
          <p style={{ fontSize: '1.2rem', fontWeight: 'bold', margin: '0 0 0.5rem 0' }}>
            ¡Bienvenido de nuevo, {usuario.nombre || 'Creador'}!
          </p>
          <p style={{ margin: '0.2rem 0' }}>
            <strong>Correo:</strong> {usuario.correo}
          </p>
          <p style={{ margin: '0.2rem 0' }}>
            <strong>Tipo de Creador:</strong> {usuario.tipoCreador}
          </p>
        </div>
      </div>

      <RegistrarObra onObraRegistrada={() => cargarObras()} />

      <section
        style={{
          marginTop: '1.5rem',
          padding: '1.75rem',
          background: '#fff',
          borderRadius: '8px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.08)',
        }}
      >
        <h2 style={{ color: 'var(--primary, #4A066A)', marginBottom: '1rem' }}>
          Mis Obras Registradas ({obras.length})
        </h2>

        {obras.length === 0 ? (
          <p style={{ color: '#4a5568' }}>
            Aún no hay obras registradas. Completa el formulario de arriba para registrar la primera.
          </p>
        ) : (
          <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {obras.map((obra, idx) => (
              <li
                key={obra.folio || idx}
                style={{
                  padding: '0.9rem 1rem',
                  border: '1px solid #e2e8f0',
                  borderRadius: '6px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.75rem',
                }}
              >
                <div>
                  <strong>{obra.titulo}</strong>
                  <div style={{ fontSize: '0.88rem', color: '#4a5568' }}>
                    Folio: {obra.folio} · Categoría: {obra.categoria}
                  </div>
                </div>

                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => setObraSeleccionada(obra)}
                >
                  Ver detalle
                </button>
              </li>
            ))}
          </ul>
        )}

        {obraSeleccionada && (
          <DetalleObra
            obra={obraSeleccionada}
            onCerrar={() => setObraSeleccionada(null)}
          />
        )}
      </section>
    </div>
  );
}