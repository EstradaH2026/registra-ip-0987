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

app.use('/uploads', express.static(uploadsDir));

if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
if (!fs.existsSync(obrasDir)) fs.mkdirSync(obrasDir, { recursive: true });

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
    const archivos = fs.readdirSync(obrasDir);
    const obras = archivos
      .filter((file) => file.endsWith('.json'))
      .map((file) => {
        const contenido = fs.readFileSync(path.join(obrasDir, file), 'utf8');
        return JSON.parse(contenido);
      });

    res.json(obras);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al obtener la lista de obras.' });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor backend corriendo en http://localhost:${PORT}`);
});