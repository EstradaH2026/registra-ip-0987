const express = require('express');
const cors = require('cors');
const multer = require('multer');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 4000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const uploadsDir = path.join(__dirname, 'uploads');
const obrasDir = path.join(__dirname, 'data', 'obras');
const casosDir = path.join(__dirname, 'data', 'casos');

app.use('/uploads', express.static(uploadsDir));

if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
if (!fs.existsSync(obrasDir)) fs.mkdirSync(obrasDir, { recursive: true });
if (!fs.existsSync(casosDir)) fs.mkdirSync(casosDir, { recursive: true });

function obtenerSiguienteFolio() {
  const archivos = fs.readdirSync(obrasDir).filter((f) => f.endsWith('.json'));
  let maxNum = 0;
  for (const file of archivos) {
    const match = file.match(/^OBRA-0987-(\d+)\.json$/);
    if (match) {
      const n = Number(match[1]);
      if (n > maxNum) maxNum = n;
    }
  }
  return maxNum + 1;
}

let contadorFolio = obtenerSiguienteFolio();

function obtenerSiguienteFolioCaso() {
  const archivos = fs.readdirSync(casosDir).filter((f) => f.endsWith('.json'));
  let maxNum = 0;
  for (const file of archivos) {
    const match = file.match(/^CASO-0987-(\d+)\.json$/);
    if (match) {
      const n = Number(match[1]);
      if (n > maxNum) maxNum = n;
    }
  }
  return maxNum + 1;
}

let contadorCaso = obtenerSiguienteFolioCaso();

function leerTodasLasObras() {
  const archivos = fs.readdirSync(obrasDir);
  return archivos
    .filter((file) => file.endsWith('.json'))
    .map((file) => {
      const contenido = fs.readFileSync(path.join(obrasDir, file), 'utf8');
      return JSON.parse(contenido);
    });
}

function leerTodosLosCasos() {
  const archivos = fs.readdirSync(casosDir);
  return archivos
    .filter((file) => file.endsWith('.json'))
    .map((file) => {
      const contenido = fs.readFileSync(path.join(casosDir, file), 'utf8');
      return JSON.parse(contenido);
    })
    .sort((a, b) => new Date(b.fechaReporte || 0) - new Date(a.fechaReporte || 0));
}

const ESTADOS_VALIDOS = ['Reportado', 'En revisión', 'Resuelto'];

function esTransicionValida(estadoActual, nuevoEstado) {
  if (!ESTADOS_VALIDOS.includes(estadoActual) || !ESTADOS_VALIDOS.includes(nuevoEstado)) {
    return false;
  }
  if (estadoActual === nuevoEstado) return true;
  if (estadoActual === 'Reportado' && nuevoEstado === 'En revisión') return true;
  if (estadoActual === 'En revisión' && nuevoEstado === 'Resuelto') return true;
  return false;
}

function normalizarPalabras(texto = '') {
  const limpias = String(texto)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .map((p) => p.trim())
    .filter((p) => p.length >= 2);

  return new Set(limpias);
}

function compararTextos(a, b) {
  const textoA = `${a?.titulo || ''} ${a?.descripcion || ''}`.trim();
  const textoB = `${b?.titulo || ''} ${b?.descripcion || ''}`.trim();

  const palabrasA = normalizarPalabras(textoA);
  const palabrasB = normalizarPalabras(textoB);

  const union = new Set([...palabrasA, ...palabrasB]);
  if (union.size === 0) {
    return {
      porcentaje: 0,
      coincidencias: [],
      palabrasEnComun: 0,
      totalPalabrasUnicas: 0,
    };
  }

  const coincidencias = [...palabrasA].filter((palabra) => palabrasB.has(palabra));
  const porcentaje = Math.round((coincidencias.length / union.size) * 100);

  return {
    porcentaje,
    coincidencias,
    palabrasEnComun: coincidencias.length,
    totalPalabrasUnicas: union.size,
  };
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${uniqueSuffix}-${file.originalname}`);
  },
});
const upload = multer({ storage });

app.post('/obras', upload.single('archivo'), (req, res) => {
  try {
    const { titulo, categoria, descripcion, autor } = req.body;
    const archivo = req.file;

    if (!archivo) {
      return res.status(400).json({ error: 'El archivo de la obra es obligatorio.' });
    }

    if (!titulo || titulo.length < 5 || !categoria) {
      return res.status(400).json({
        error: 'Validación fallida: El título debe tener al menos 5 caracteres y la categoría es obligatoria.',
      });
    }

    const numeroSecuencial = String(contadorFolio++).padStart(3, '0');
    const folio = `OBRA-0987-${numeroSecuencial}`;

    const nuevaObra = {
      folio,
      titulo,
      autor: autor || 'Anónimo',
      categoria,
      descripcion: descripcion || '',
      archivoUrl: `/uploads/${archivo.filename}`,
      nombreArchivoOriginal: archivo.originalname,
      fechaRegistro: new Date().toISOString(),
    };

    const rutaJson = path.join(obrasDir, `${folio}.json`);
    fs.writeFileSync(rutaJson, JSON.stringify(nuevaObra, null, 2));

    res.status(201).json({
      mensaje: 'Obra registrada exitosamente',
      obra: nuevaObra,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error interno en el servidor al registrar la obra.' });
  }
});

app.get('/obras', (req, res) => {
  try {
    const obras = leerTodasLasObras();
    res.json(obras);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al obtener la lista de obras.' });
  }
});

app.get('/obras/:folio/similares', (req, res) => {
  try {
    const { folio } = req.params;
    const obras = leerTodasLasObras();

    const obraBase = obras.find((o) => String(o.folio).toLowerCase() === String(folio).toLowerCase());
    if (!obraBase) {
      return res.status(404).json({ error: `No se encontró la obra con folio ${folio}.` });
    }

    const similares = obras
      .filter((o) => String(o.folio).toLowerCase() !== String(folio).toLowerCase())
      .map((candidata) => {
        const resultado = compararTextos(obraBase, candidata);
        return {
          obra: candidata,
          porcentajeSimilitud: resultado.porcentaje,
          coincidencias: resultado.coincidencias,
          palabrasEnComun: resultado.palabrasEnComun,
          totalPalabrasUnicas: resultado.totalPalabrasUnicas,
        };
      })
      .sort((a, b) => b.porcentajeSimilitud - a.porcentajeSimilitud)
      .slice(0, 3);

    res.json({
      obraBase,
      similares,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al calcular las obras similares.' });
  }
});

// --- PRÁCTICA 7: EXPEDIENTE DE CASOS DE PLAGIO ---
app.get('/casos', (req, res) => {
  try {
    const casos = leerTodosLosCasos();
    res.json(casos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al obtener los casos de plagio.' });
  }
});

app.post('/casos', (req, res) => {
  try {
    const { folioObraOriginal, folioObraSospechosa, porcentajeSimilitud } = req.body;

    if (!folioObraOriginal || !folioObraSospechosa || porcentajeSimilitud === undefined) {
      return res.status(400).json({
        error: 'Faltan datos obligatorios: folioObraOriginal, folioObraSospechosa y porcentajeSimilitud.',
      });
    }

    const porcentajeNum = Number(porcentajeSimilitud);
    if (Number.isNaN(porcentajeNum) || porcentajeNum < 0 || porcentajeNum > 100) {
      return res.status(400).json({
        error: 'El porcentajeSimilitud debe ser un número válido entre 0 y 100.',
      });
    }

    const numeroSecuencial = String(contadorCaso++).padStart(4, '0');
    const folio = `CASO-0987-${numeroSecuencial}`;
    const ahora = new Date().toISOString();

    const nuevoCaso = {
      folio,
      folioObraOriginal: String(folioObraOriginal).trim(),
      folioObraSospechosa: String(folioObraSospechosa).trim(),
      porcentajeSimilitud: porcentajeNum,
      estado: 'Reportado',
      fechaReporte: ahora,
      fechaCambioEstado: ahora,
    };

    const rutaJson = path.join(casosDir, `${folio}.json`);
    fs.writeFileSync(rutaJson, JSON.stringify(nuevoCaso, null, 2));

    res.status(201).json({
      mensaje: 'Caso de plagio registrado exitosamente',
      caso: nuevoCaso,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al crear el caso de plagio.' });
  }
});

app.patch('/casos/:folio/estado', (req, res) => {
  try {
    const { folio } = req.params;
    const { estado: nuevoEstado } = req.body;

    if (!ESTADOS_VALIDOS.includes(nuevoEstado)) {
      return res.status(400).json({
        error: `Estado inválido. Estados permitidos: ${ESTADOS_VALIDOS.join(', ')}.`,
      });
    }

    const rutaJson = path.join(casosDir, `${folio}.json`);
    if (!fs.existsSync(rutaJson)) {
      return res.status(404).json({ error: `No se encontró el caso ${folio}.` });
    }

    const casoActual = JSON.parse(fs.readFileSync(rutaJson, 'utf8'));
    const estadoActual = casoActual.estado || 'Reportado';

    if (!esTransicionValida(estadoActual, nuevoEstado)) {
      return res.status(400).json({
        error: `Transición inválida: no se puede pasar de "${estadoActual}" a "${nuevoEstado}". Debe seguir el orden Reportado -> En revisión -> Resuelto.`,
      });
    }

    const casoActualizado = {
      ...casoActual,
      estado: nuevoEstado,
      fechaCambioEstado:
        estadoActual !== nuevoEstado ? new Date().toISOString() : casoActual.fechaCambioEstado || casoActual.fechaReporte,
    };

    fs.writeFileSync(rutaJson, JSON.stringify(casoActualizado, null, 2));

    res.json({
      mensaje: 'Estado del caso actualizado',
      caso: casoActualizado,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al actualizar el estado del caso.' });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor backend corriendo en http://localhost:${PORT}`);
});