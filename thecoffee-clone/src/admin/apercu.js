/**
 * Image d'aperçu de la carte (JPEG, 2000 px de large maximum), générée dans le navigateur.
 * C'est elle qui s'affiche sur la page d'accueil : légère même si la carte est un gros PDF ou une photo.
 * Pour un PDF, l'aperçu est la première page.
 */
const MAX_WIDTH = 2000
const QUALITY = 0.85

function toJpeg(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Impossible de créer l'aperçu."))),
      'image/jpeg',
      QUALITY,
    )
  })
}

function whiteCanvas(width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(width)
  canvas.height = Math.round(height)
  const context = canvas.getContext('2d')
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  return { canvas, context }
}

async function fromPdf(file) {
  // pdf.js n'est chargé que si un PDF est choisi (build « legacy » pour les navigateurs plus anciens).
  const [{ getDocument, GlobalWorkerOptions }, { default: workerUrl }] = await Promise.all([
    import('pdfjs-dist/legacy/build/pdf.min.mjs'),
    import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'),
  ])
  GlobalWorkerOptions.workerSrc = workerUrl

  const loadingTask = getDocument({ data: new Uint8Array(await file.arrayBuffer()) })
  try {
    const pdf = await loadingTask.promise
    const page = await pdf.getPage(1)
    const scale = Math.min(MAX_WIDTH / page.getViewport({ scale: 1 }).width, 4)
    const viewport = page.getViewport({ scale })
    const { canvas } = whiteCanvas(viewport.width, viewport.height)
    await page.render({ canvas, viewport, background: '#ffffff' }).promise
    return { blob: await toJpeg(canvas), pages: pdf.numPages }
  } finally {
    loadingTask.destroy()
  }
}

async function fromImage(file) {
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    const scale = Math.min(1, MAX_WIDTH / image.naturalWidth)
    const { canvas, context } = whiteCanvas(image.naturalWidth * scale, image.naturalHeight * scale)
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    return { blob: await toJpeg(canvas), pages: 1 }
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** { blob, pages } pour le fichier choisi. Lève une erreur si le fichier ne peut pas être lu. */
export function createApercu(file) {
  return file.type === 'application/pdf' ? fromPdf(file) : fromImage(file)
}
