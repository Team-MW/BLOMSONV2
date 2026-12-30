import { upload } from '@vercel/blob/client'

const EXTENSIONS = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
  'application/pdf': 'pdf',
}

export const ACCEPTED_EXTENSIONS = '.pdf,.jpg,.jpeg,.png,.webp,.avif'
export const MAX_SIZE = 25 * 1024 * 1024

export class ApiError extends Error {
  constructor(status, code, message) {
    super(message)
    this.status = status
    this.code = code
  }
}

async function authHeader(getToken) {
  const token = await getToken()
  if (!token) throw new ApiError(401, 'unauthenticated', 'Connexion requise.')
  return `Bearer ${token}`
}

async function request(getToken, method, body) {
  const authorization = await authHeader(getToken)

  let response
  try {
    response = await fetch('/api/admin/carte', {
      method,
      headers: {
        Authorization: authorization,
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(0, 'network', 'Impossible de joindre le serveur. Vérifie ta connexion.')
  }

  const isJson = response.headers.get('content-type')?.includes('application/json')
  const data = isJson ? await response.json().catch(() => null) : null
  if (!response.ok || !data) {
    throw new ApiError(
      response.status,
      data?.error ?? 'unknown',
      data?.message ?? `Erreur inattendue du serveur (${response.status}).`,
    )
  }
  return data
}

/** { current, history, admin: { email } } */
export const fetchCartes = (getToken) => request(getToken, 'GET')
export const restoreCarte = (getToken, id) => request(getToken, 'POST', { id })
export const deleteCarte = (getToken, id) => request(getToken, 'DELETE', { id })

/** Problème bloquant avec le fichier choisi, ou null s'il est valide. */
export function validateFile(file) {
  if (!EXTENSIONS[file.type]) {
    return 'Format non accepté : choisis un PDF ou une image JPG, PNG, WebP ou AVIF.'
  }
  if (file.size > MAX_SIZE) {
    return `Fichier trop lourd (${formatSize(file.size)}). Maximum : ${formatSize(MAX_SIZE)}.`
  }
  return null
}

function newVersionId() {
  const random = Array.from(crypto.getRandomValues(new Uint8Array(6)), (byte) => (byte % 36).toString(36)).join('')
  return `${Date.now()}-${random}`
}

async function sendBlob(getToken, pathname, body, contentType, onProgress) {
  return upload(pathname, body, {
    access: 'public',
    handleUploadUrl: '/api/admin/upload',
    headers: { Authorization: await authHeader(getToken) },
    contentType,
    multipart: body.size > 5 * 1024 * 1024,
    onUploadProgress: ({ loaded }) => onProgress(loaded),
  })
}

/**
 * Envoie la carte (et son aperçu) directement du navigateur vers Vercel Blob.
 * L'aperçu part en premier : la nouvelle version n'apparaît sur le site qu'une fois le fichier principal envoyé.
 */
export async function uploadCarte(getToken, file, apercu, onProgress) {
  const id = newVersionId()
  const total = file.size + (apercu?.size ?? 0)
  let apercuSent = 0

  try {
    if (apercu) {
      await sendBlob(getToken, `carte/${id}/apercu.jpg`, apercu, 'image/jpeg', (loaded) => {
        apercuSent = loaded
        onProgress((loaded / total) * 100)
      })
      apercuSent = apercu.size
    }
    await sendBlob(getToken, `carte/${id}/fichier.${EXTENSIONS[file.type]}`, file, file.type, (loaded) =>
      onProgress(((apercuSent + loaded) / total) * 100),
    )
  } catch (error) {
    // Ne pas laisser un aperçu orphelin dans le stockage (sans effet si rien n'a été envoyé).
    if (apercuSent > 0) deleteCarte(getToken, id).catch(() => {})
    if (error instanceof ApiError) throw error
    throw new ApiError(0, 'upload_failed', `L'envoi a échoué : ${error.message}`)
  }
}

export function formatSize(bytes) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} Ko`
  return `${(bytes / 1024 / 1024).toFixed(1).replace('.', ',')} Mo`
}

const dateFormatter = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeStyle: 'short' })

export function formatDate(iso) {
  return dateFormatter.format(new Date(iso))
}
