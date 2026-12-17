const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'data', 'obras');
fs.mkdirSync(dir, { recursive: true });

const obras = [
  { folio: 'OBRA-0987-002', titulo: 'Cartel Neon UPIICSA', autor: 'Valeria Mendoza', categoria: 'Diseño', descripcion: 'Afiche promocional de alto contraste.', archivoUrl: '', nombreArchivoOriginal: 'cartel.png', fechaRegistro: '2026-09-05T10:00:00.000Z' },
  { folio: 'OBRA-0987-003', titulo: 'Luz en Circuito 50MHz', autor: 'Carlos Herrera', categoria: 'Fotografía', descripcion: 'Captura macro de laboratorio.', archivoUrl: '', nombreArchivoOriginal: 'circuito.jpg', fechaRegistro: '2026-09-08T12:00:00.000Z' },
  { folio: 'OBRA-0987-004', titulo: 'Crónica de un Compilador', autor: 'Elena Ruiz', categoria: 'Escritura', descripcion: 'Ensayo técnico sobre análisis léxico.', archivoUrl: '', nombreArchivoOriginal: 'cronica.pdf', fechaRegistro: '2026-09-10T15:30:00.000Z' },
  { folio: 'OBRA-0987-005', titulo: 'Corto: Eco en el Pasillo', autor: 'Diego Morales', categoria: 'Cine', descripcion: 'Secuencia experimental de 2 minutos.', archivoUrl: '', nombreArchivoOriginal: 'eco.mp4', fechaRegistro: '2026-09-12T18:00:00.000Z' },
  { folio: 'OBRA-0987-006', titulo: 'Sistema de Iconos Morados', autor: 'Sofía Navarro', categoria: 'Diseño', descripcion: 'Set de glifos para interfaces.', archivoUrl: '', nombreArchivoOriginal: 'iconos.png', fechaRegistro: '2026-09-15T09:00:00.000Z' },
  { folio: 'OBRA-0987-007', titulo: 'Sombra en Iztacalco', autor: 'Marco Silva', categoria: 'Fotografía', descripcion: 'Retrato urbano al atardecer.', archivoUrl: '', nombreArchivoOriginal: 'sombra.jpg', fechaRegistro: '2026-09-18T17:45:00.000Z' },
  { folio: 'OBRA-0987-008', titulo: 'Notas sobre Autómatas', autor: 'Lucía Cortés', categoria: 'Escritura', descripcion: 'Apuntes ilustrados de teoría.', archivoUrl: '', nombreArchivoOriginal: 'automatas.pdf', fechaRegistro: '2026-09-20T11:20:00.000Z' },
  { folio: 'OBRA-0987-009', titulo: 'Teaser: Archivo Cero', autor: 'Andrés Vega', categoria: 'Cine', descripcion: 'Avance de cortometraje documental.', archivoUrl: '', nombreArchivoOriginal: 'teaser.mp4', fechaRegistro: '2026-09-22T19:10:00.000Z' },
  { folio: 'OBRA-0987-010', titulo: 'Portada Editorial WCAG', autor: 'Paola Domínguez', categoria: 'Diseño', descripcion: 'Propuesta tipográfica accesible.', archivoUrl: '', nombreArchivoOriginal: 'portada.pdf', fechaRegistro: '2026-09-25T14:00:00.000Z' },
  { folio: 'OBRA-0987-011', titulo: 'Lluvia sobre Vidrio', autor: 'Gabriel Estrada', categoria: 'Fotografía', descripcion: 'Estudio de reflejos nocturnos.', archivoUrl: '', nombreArchivoOriginal: 'lluvia.jpg', fechaRegistro: '2026-09-28T21:15:00.000Z' },
];

for (const obra of obras) {
  fs.writeFileSync(path.join(dir, `${obra.folio}.json`), JSON.stringify(obra, null, 2));
}
console.log('Listo: 10 obras guardadas en data/obras/');