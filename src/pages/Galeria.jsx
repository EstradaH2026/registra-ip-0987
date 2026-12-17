import { useEffect, useMemo, useState } from 'react';
import DetalleObra from '../components/DetalleObra';
import './Galeria.css';

const API_URL = 'http://localhost:4000';
const STORAGE_KEY_OBRAS = 'registraIpObras';
const CATEGORIAS = ['Todas', 'Diseño', 'Fotografía', 'Escritura', 'Cine'];

function leerObrasLocales() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY_OBRAS) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function iconoPorArchivo(obra) {
  const nombre = (obra?.nombreArchivoOriginal || obra?.archivoUrl || '').toLowerCase();
  if (nombre.endsWith('.pdf')) return '📄';
  if (/\.(png|jpe?g|webp|gif)$/.test(nombre)) return '🖼️';
  if (/\.(mp4|mov|webm)$/.test(nombre)) return '🎬';
  return '📁';
}

export default function Galeria() {
  const [obras, setObras] = useState([]);
  // ISO 9241-110 / 9241-210: Retroalimentación visual de carga (estado perceptible del sistema).
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const [busqueda, setBusqueda] = useState('');
  const [categoria, setCategoria] = useState('Todas');
  const [orden, setOrden] = useState('recientes');
  const [obraSeleccionada, setObraSeleccionada] = useState(null);

  useEffect(() => {
    let activa = true;

    async function cargarObras() {
      setCargando(true);
      setError('');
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

          if (activa) setObras(combinadas);
          return;
        }
        throw new Error('No se pudo obtener la lista de obras.');
      } catch {
        if (activa) {
          setObras(locales);
          if (locales.length === 0) {
            setError('No se pudo conectar al servidor (http://localhost:4000) ni hay obras locales.');
          }
        }
      } finally {
        if (activa) setCargando(false);
      }
    }

    cargarObras();
    return () => {
      activa = false;
    };
  }, []);

  useEffect(() => {
    if (!obraSeleccionada) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setObraSeleccionada(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [obraSeleccionada]);

  const obrasFiltradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();

    return obras
      .filter((obra) => {
        const coincideTexto =
          !q ||
          (obra.titulo || '').toLowerCase().includes(q) ||
          (obra.autor || '').toLowerCase().includes(q) ||
          (obra.folio || '').toLowerCase().includes(q);

        const coincideCategoria =
          categoria === 'Todas' ||
          (obra.categoria || '').toLowerCase() === categoria.toLowerCase();

        return coincideTexto && coincideCategoria;
      })
      .sort((a, b) => {
        const fechaA = new Date(a.fechaRegistro || 0).getTime();
        const fechaB = new Date(b.fechaRegistro || 0).getTime();
        return orden === 'recientes' ? fechaB - fechaA : fechaA - fechaB;
      });
  }, [obras, busqueda, categoria, orden]);

  return (
    <section className="galeria-wrapper" aria-label="Galería de obras">
      <div className="galeria-top">
        <div>
          <h1>Galería de Obras</h1>
          <p className="galeria-sub">
            Mostrando <strong>{obrasFiltradas.length}</strong> de {obras.length} obras
          </p>
        </div>
      </div>

      <div className="galeria-controles">
        <input
          type="search"
          className="galeria-input"
          placeholder="Buscar por título, autor o folio..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          aria-label="Buscar por título o autor"
        />

        <div className="galeria-categorias" role="group" aria-label="Filtrar por categoría">
          {CATEGORIAS.map((cat) => {
            const activa = categoria === cat;
            return (
              <button
                key={cat}
                type="button"
                className={`galeria-filtro-btn ${activa ? 'activo' : ''}`}
                aria-pressed={activa}
                onClick={() => setCategoria(cat)}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <select
          className="galeria-select"
          value={orden}
          onChange={(e) => setOrden(e.target.value)}
          aria-label="Ordenar por fecha de registro"
        >
          <option value="recientes">Más recientes primero</option>
          <option value="antiguas">Más antiguas primero</option>
        </select>
      </div>

      {cargando && (
        <div className="galeria-estado" role="status" aria-live="polite">
          <span className="galeria-spinner" aria-hidden="true" />
          <span>Cargando obras desde el servidor...</span>
        </div>
      )}

      {!cargando && error && (
        <div className="galeria-estado error" role="alert">
          {error}
        </div>
      )}

      {!cargando && !error && obrasFiltradas.length === 0 && (
        <div className="galeria-estado">
          No hay obras que coincidan con la búsqueda o categoría seleccionada.
        </div>
      )}

      {!cargando && obrasFiltradas.length > 0 && (
        <div className="galeria-grid">
          {obrasFiltradas.map((obra, i) => {
            const urlImg = obra.archivoUrl ? `${API_URL}${obra.archivoUrl}` : '';
            const esImagen = /\.(png|jpe?g|webp|gif)$/i.test(
              obra.nombreArchivoOriginal || obra.archivoUrl || ''
            );

            return (
              <article
                key={obra.folio || i}
                className="galeria-card"
                onClick={() => setObraSeleccionada(obra)}
              >
                <div className="galeria-thumb">
                  {esImagen && urlImg ? (
                    <img src={urlImg} alt={obra.titulo} />
                  ) : (
                    <span className="galeria-icono" aria-hidden="true">
                      {iconoPorArchivo(obra)}
                    </span>
                  )}
                </div>
                <div className="galeria-body">
                  <span className="galeria-folio">{obra.folio}</span>
                  <h3 className="galeria-titulo">{obra.titulo}</h3>
                  <p className="galeria-meta">{obra.autor || 'Autor no especificado'}</p>
                  <span className="galeria-badge">{obra.categoria}</span>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {obraSeleccionada && (
        <div
          className="galeria-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setObraSeleccionada(null)}
        >
          <div className="galeria-modal-panel" onClick={(e) => e.stopPropagation()}>
            <DetalleObra
              obra={obraSeleccionada}
              onCerrar={() => setObraSeleccionada(null)}
            />
          </div>
        </div>
      )}
    </section>
  );
}