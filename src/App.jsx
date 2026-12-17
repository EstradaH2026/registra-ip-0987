import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import RegistrarObra from './pages/RegistrarObra';
import Dashboard from './pages/dashboard';
import Galeria from './pages/Galeria';
import ComparadorSimilitud from './pages/ComparadorSimilitud';

function VistaReporteCasoPlaceholder() {
  const { state } = useLocation();

  return (
    <section
      style={{
        maxWidth: '720px',
        margin: '0 auto',
        background: '#fff',
        padding: '1.5rem',
        borderRadius: '10px',
        border: '1px solid #e0d4e7',
      }}
    >
      <h2 style={{ marginTop: 0, color: '#4A066A' }}>
        Flujo de Reporte de Caso (Práctica 7)
      </h2>
      {state?.obraOriginal && state?.obraCoincidente ? (
        <>
          <p>
            <strong>Similitud detectada:</strong> {state.porcentajeSimilitud}%
          </p>
          <p>
            <strong>Obra original:</strong> {state.obraOriginal.folio} — {state.obraOriginal.titulo}
          </p>
          <p>
            <strong>Posible plagio:</strong> {state.obraCoincidente.folio} — {state.obraCoincidente.titulo}
          </p>
          <p style={{ color: '#555', fontSize: '0.9rem' }}>
            Datos recibidos desde el comparador para continuar con el formulario de reporte de caso.
          </p>
        </>
      ) : (
        <p>
          Accede desde el botón <strong>&ldquo;Reportar como plagio&rdquo;</strong> en una coincidencia
          con similitud mayor al 70% para precargar los datos del caso.
        </p>
      )}
      <Link
        to="/galeria"
        style={{
          display: 'inline-block',
          marginTop: '0.75rem',
          color: '#4A066A',
          fontWeight: 'bold',
        }}
      >
        ← Volver a la Galería
      </Link>
    </section>
  );
}

function App() {
  return (
    <Router>
      <div style={{ fontFamily: 'Arial, sans-serif', minHeight: '100vh', background: '#f8f9fa' }}>
        <nav
          style={{
            background: '#4A066A',
            padding: '15px',
            color: '#fff',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <h2 style={{ margin: 0, fontSize: '1.2rem' }}>Sistema de Registro IP</h2>
          <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <Link to="/galeria" style={{ color: '#fff', textDecoration: 'none', fontWeight: 'bold' }}>
              Galería (Práctica 5)
            </Link>
            <Link to="/registrar-obra" style={{ color: '#fff', textDecoration: 'none', fontWeight: 'bold' }}>
              Registrar Obra
            </Link>
            <Link to="/dashboard" style={{ color: '#fff', textDecoration: 'none', fontWeight: 'bold' }}>
              Dashboard
            </Link>
          </div>
        </nav>

        <div style={{ padding: '20px' }}>
          <Routes>
            <Route path="/" element={<Galeria />} />
            <Route path="/galeria" element={<Galeria />} />
            <Route path="/registrar-obra" element={<RegistrarObra />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/comparador/:folio" element={<ComparadorSimilitud />} />
            <Route path="/comparador" element={<ComparadorSimilitud />} />
            <Route path="/reportar-plagio" element={<VistaReporteCasoPlaceholder />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;