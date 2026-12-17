import { useState } from 'react';
import { generarCertificado } from '../utils/generarCertificado';

export default function DetalleObra({ obra, onCerrar }) {
  const [descargando, setDescargando] = useState(false);

  if (!obra) return null;

  const usuarioGuardado = (() => {
    try {
      return JSON.parse(localStorage.getItem('registraInUsuario') || '{}');
    } catch {
      return {};
    }
  })();

  const autorObra = obra.autor || 'No especificado';
  const registradoPor =
    obra.registradoPor ||
    obra.autor ||
    usuarioGuardado?.nombre ||
    'Creador';

  async function handleDescargar() {
    setDescargando(true);
    try {
      await generarCertificado(obra, registradoPor);
    } finally {
      setDescargando(false);
    }
  }

  return (
    <article className="detalle-obra-card">
      <h3>Detalle de la obra registrada</h3>
      <p><strong>Folio:</strong> {obra.folio}</p>
      <p><strong>Título:</strong> {obra.titulo}</p>
      <p><strong>Categoría:</strong> {obra.categoria}</p>
      <p><strong>Autor:</strong> {autorObra}</p>
      <p><strong>Descripción:</strong> {obra.descripcion || 'Sin descripción'}</p>
      <p><strong>Registrado por:</strong> {registradoPor}</p>

      <div className="detalle-obra-actions" style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '1rem' }}>
        <button
          type="button"
          className="btn-primary"
          onClick={handleDescargar}
          disabled={descargando}
          style={{ minHeight: '44px' }}
        >
          {descargando ? 'Generando PDF...' : 'Descargar certificado'}
        </button>

        {onCerrar && (
          <button
            type="button"
            className="btn-secondary"
            onClick={onCerrar}
            style={{ minHeight: '44px' }}
          >
            Cerrar detalle
          </button>
        )}
      </div>
    </article>
  );
}