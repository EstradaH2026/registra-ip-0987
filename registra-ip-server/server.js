import express from 'express'
import cors from 'cors'
import multer from 'multer'
import fs from 'fs'
import path from 'path'

const app = express()
const PORT = 4000

const UPLOAD_DIR = path.join(process.cwd(), 'uploads')
const DATA_DIR = path.join(process.cwd(), 'data', 'obras')

fs.mkdirSync(UPLOAD_DIR, { recursive: true })
fs.mkdirSync(DATA_DIR, { recursive: true })

app.use(cors())
app.use(express.json())
app.use('/uploads', express.static(UPLOAD_DIR))

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const limpio = file.originalname.replace(/\s+/g, '-')
    cb(null, `${Date.now()}-${limpio}`)
  },
})

const upload = multer({ storage })

app.post('/obras', upload.single('archivo'), (req, res) => {
  try {
    const { folio, titulo, categoria, descripcion, autor } = req.body

    if (!req.file) {
      return res.status(400).json({ error: 'Debes adjuntar el archivo de la obra.' })
    }

    const obra = {
      folio: folio || '',
      titulo: titulo || '',
      categoria: categoria || '',
      descripcion: descripcion || '',
      autor: autor || '',
      archivo: {
        nombreOriginal: req.file.originalname,
        nombreGuardado: req.file.filename,
        mimeType: req.file.mimetype,
        tamanoBytes: req.file.size,
        url: `/uploads/${req.file.filename}`,
      },
      fechaRegistro: new Date().toISOString(),
    }

    const archivoJson = `${obra.folio.replace(/[^a-zA-Z0-9-_]/g, '_') || Date.now()}.json`
    fs.writeFileSync(path.join(DATA_DIR, archivoJson), JSON.stringify(obra, null, 2), 'utf8')

    return res.status(201).json({ mensaje: 'Obra registrada correctamente', obra })
  } catch (error) {
    return res.status(500).json({ error: 'Error interno al guardar la obra', detalle: error.message })
  }
})

app.get('/obras', (_req, res) => {
  try {
    const archivos = fs.readdirSync(DATA_DIR).filter((nombre) => nombre.endsWith('.json'))
    const obras = archivos.map((nombre) => {
      const raw = fs.readFileSync(path.join(DATA_DIR, nombre), 'utf8')
      return JSON.parse(raw)
    })
    return res.json(obras)
  } catch (error) {
    return res.status(500).json({ error: 'Error al consultar las obras', detalle: error.message })
  }
})

app.listen(PORT, () => {
  console.log(`Servidor registra-ip activo en http://localhost:${PORT}`)
})