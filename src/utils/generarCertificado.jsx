import { jsPDF } from 'jspdf'
import QRCode from 'qrcode'

export async function generarCertificado(obra, registradoPor = 'Creador no especificado') {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  })

  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()

  const folio = obra?.folio || 'OBRA-0987-000'
  const tituloObra = obra?.titulo || 'Obra sin título'
  const autor = obra?.autor || registradoPor || 'No especificado'
  const categoria = obra?.categoria || 'No especificada'
  const fechaRegistro =
    obra?.fechaRegistro ||
    new Date().toLocaleDateString('es-MX', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })

  // Código QR generado a partir del folio de la obra
  const qrDataUrl = await QRCode.toDataURL(folio, {
    errorCorrectionLevel: 'M',
    margin: 1,
    width: 300,
    color: {
      dark: '#1A1A1A',
      light: '#FFFFFF',
    },
  })

  // Marcos con contraste suficiente para impresión en B/N
  doc.setDrawColor(74, 6, 106)
  doc.setLineWidth(2.2)
  doc.rect(10, 10, pageWidth - 20, pageHeight - 20)

  doc.setDrawColor(110, 110, 110)
  doc.setLineWidth(0.6)
  doc.rect(15, 15, pageWidth - 30, pageHeight - 30)

  // Encabezado
  doc.setTextColor(74, 6, 106)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.text('REGISTRA-IP · INSTITUTO POLITÉCNICO NACIONAL · UPIICSA', pageWidth / 2, 27, {
    align: 'center',
  })

  // Título principal (jerarquía 1)
  doc.setTextColor(26, 26, 26)
  doc.setFont('times', 'bold')
  doc.setFontSize(28)
  doc.text('Certificado de Registro de Autoría', pageWidth / 2, 45, { align: 'center' })

  doc.setDrawColor(74, 6, 106)
  doc.setLineWidth(0.8)
  doc.line(60, 52, pageWidth - 60, 52)

  // Texto introductorio
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(12)
  doc.setTextColor(55, 55, 55)
  doc.text(
    'Se otorga la presente constancia oficial que acredita el registro de la obra:',
    pageWidth / 2,
    65,
    { align: 'center' }
  )

  // Nombre de la obra (jerarquía 2)
  doc.setFont('times', 'bolditalic')
  doc.setFontSize(22)
  doc.setTextColor(26, 26, 26)
  doc.text(tituloObra, pageWidth / 2, 81, {
    align: 'center',
    maxWidth: pageWidth - 70,
  })

  // Metadatos alineados a la izquierda
  const leftX = 32
  let currentY = 105

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.setTextColor(74, 6, 106)
  doc.text('Folio oficial:', leftX, currentY)
  doc.setTextColor(26, 26, 26)
  doc.text(folio, leftX + 40, currentY)

  currentY += 10
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(74, 6, 106)
  doc.text('Autor:', leftX, currentY)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(26, 26, 26)
  doc.text(autor, leftX + 40, currentY)

  currentY += 10
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(74, 6, 106)
  doc.text('Categoría:', leftX, currentY)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(26, 26, 26)
  doc.text(categoria, leftX + 40, currentY)

  currentY += 10
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(74, 6, 106)
  doc.text('Fecha de registro:', leftX, currentY)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(26, 26, 26)
  doc.text(fechaRegistro, leftX + 40, currentY)

  // Personalización obligatoria
  currentY += 18
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.setTextColor(26, 26, 26)
  doc.text(`Registrado por: ${registradoPor}`, leftX, currentY)

  // Código QR a la derecha
  const qrSize = 46
  const qrX = pageWidth - leftX - qrSize
  const qrY = 101

  doc.setDrawColor(160, 160, 160)
  doc.setLineWidth(0.4)
  doc.rect(qrX - 3, qrY - 3, qrSize + 6, qrSize + 14)

  doc.addImage(qrDataUrl, 'PNG', qrX, qrY, qrSize, qrSize)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8.5)
  doc.setTextColor(50, 50, 50)
  doc.text(folio, qrX + qrSize / 2, qrY + qrSize + 6, { align: 'center' })

  // Pie de página
  doc.setFont('helvetica', 'italic')
  doc.setFontSize(9.5)
  doc.setTextColor(80, 80, 80)
  doc.text(
    'Verifica la autenticidad escaneando el código QR con la cámara de tu dispositivo.',
    pageWidth / 2,
    pageHeight - 22,
    { align: 'center' }
  )

  doc.save(`certificado-${folio}.pdf`)
}