import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import RegistrarObra from './pages/RegistrarObra';
import Dashboard from './pages/dashboard';
import Galeria from './pages/Galeria';
import ComparadorSimilitud from './pages/ComparadorSimilitud';
import Casos from './pages/Casos';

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
            <Link to="/casos" style={{ color: '#F2D9FC', textDecoration: 'none', fontWeight: 'bold' }}>
              Casos (Práctica 7)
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
            <Route path="/casos" element={<Casos />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;