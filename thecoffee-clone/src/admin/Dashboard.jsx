import { useAuth, useClerk } from '@clerk/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ACCEPTED_EXTENSIONS,
  ApiError,
  deleteCarte,
  fetchCartes,
  formatDate,
  formatSize,
  restoreCarte,
  uploadCarte,
  validateFile,
} from './api'
import { createApercu } from './apercu'
import { FileIcon, Spinner, UploadIcon } from './icons'
import SetupNotice from './SetupNotice'

/** Carte intégrée au site, affichée tant qu'aucune carte n'a été mise en ligne. */
const CARTE_ORIGINE = { url: '/carte-origine.pdf', previewUrl: '/carte-blossom.jpeg' }

function Preview({ src, alt }) {
  if (!src) {
    return (
      <div className="adm-preview adm-preview--empty">
        <FileIcon />
        <span>PDF sans aperçu</span>
      </div>
    )
  }
  return <img src={src} alt={alt} className="adm-preview" />
}

export default function Dashboard() {
  const { getToken } = useAuth()
  const { signOut } = useClerk()

  const [data, setData] = useState()
  const [loadError, setLoadError] = useState()
  const [file, setFile] = useState()
  const [fileError, setFileError] = useState()
  // Aperçu du fichier choisi : { status: 'loading' | 'ready' | 'failed', blob?, url?, pages? }
  const [apercu, setApercu] = useState()
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  // Le SDK peut encore émettre un « 100 % » après la fin de l'envoi : la progression est séparée de `uploading`.
  const [progress, setProgress] = useState(0)
  const [busyId, setBusyId] = useState()
  const [notice, setNotice] = useState()
  const inputRef = useRef(null)

  const load = useCallback(async () => {
    try {
      setData(await fetchCartes(getToken))
      setLoadError(undefined)
    } catch (error) {
      setLoadError(error instanceof ApiError ? error : new ApiError(0, 'unknown', String(error)))
    }
  }, [getToken])

  useEffect(() => {
    load()
  }, [load])

  // Prépare l'aperçu (celui qui sera affiché sur la page d'accueil) dès qu'un fichier est choisi.
  useEffect(() => {
    if (!file) {
      setApercu(undefined)
      return
    }
    let active = true
    let objectUrl
    setApercu({ status: 'loading' })
    createApercu(file)
      .then(({ blob, pages }) => {
        if (!active) return
        objectUrl = URL.createObjectURL(blob)
        setApercu({ status: 'ready', blob, pages, url: objectUrl })
      })
      .catch((error) => {
        console.warn('Aperçu impossible :', error)
        if (active) setApercu({ status: 'failed' })
      })
    return () => {
      active = false
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [file])

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(undefined), 7000)
    return () => clearTimeout(timer)
  }, [notice])

  const pickFile = (picked) => {
    if (!picked) return
    const problem = validateFile(picked)
    setFileError(problem ?? undefined)
    setFile(problem ? undefined : picked)
  }

  const resetFile = () => {
    setFile(undefined)
    setFileError(undefined)
    if (inputRef.current) inputRef.current.value = ''
  }

  const publish = async () => {
    if (!file || apercu?.status === 'loading') return
    setProgress(0)
    setUploading(true)
    try {
      await uploadCarte(getToken, file, apercu?.blob, setProgress)
      resetFile()
      await load()
      setNotice({ type: 'success', text: 'Nouvelle carte en ligne ! Elle apparaît sur le site d’ici une minute environ.' })
    } catch (error) {
      setNotice({ type: 'error', text: error.message })
    } finally {
      setUploading(false)
    }
  }

  const restore = async (carte) => {
    setBusyId(carte.id)
    try {
      await restoreCarte(getToken, carte.id)
      await load()
      setNotice({ type: 'success', text: 'Cette version est de nouveau en ligne (visible sur le site d’ici une minute).' })
    } catch (error) {
      setNotice({ type: 'error', text: error.message })
    } finally {
      setBusyId(undefined)
    }
  }

  const remove = async (carte, isCurrent) => {
    const hasPrevious = (data?.history.length ?? 0) > 0
    const message = isCurrent
      ? hasPrevious
        ? 'Retirer la carte en ligne ? La version précédente reprendra sa place.'
        : 'Retirer la carte en ligne ? Le site affichera de nouveau la carte d’origine.'
      : 'Supprimer définitivement cette ancienne version ?'
    if (!window.confirm(message)) return

    setBusyId(carte.id)
    try {
      await deleteCarte(getToken, carte.id)
      await load()
      setNotice({ type: 'success', text: isCurrent ? 'Carte retirée.' : 'Version supprimée.' })
    } catch (error) {
      setNotice({ type: 'error', text: error.message })
    } finally {
      setBusyId(undefined)
    }
  }

  if (loadError?.status === 403) {
    return (
      <main className="adm-main adm-main--center">
        <SetupNotice title="Accès refusé" message="Ce compte n’a pas accès à l’espace admin de Blossom. Connecte-toi avec l’adresse autorisée.">
          <button type="button" className="adm-btn adm-btn--ghost" onClick={() => signOut()}>
            Changer de compte
          </button>
        </SetupNotice>
      </main>
    )
  }

  if (loadError && !data) {
    const setup = loadError.code === 'auth_not_configured' || loadError.code === 'blob_not_configured'
    return (
      <main className="adm-main adm-main--center">
        <SetupNotice title={setup ? 'Configuration incomplète' : 'Impossible de charger la carte'} message={loadError.message}>
          <button type="button" className="adm-btn adm-btn--ghost" onClick={load}>
            Réessayer
          </button>
        </SetupNotice>
      </main>
    )
  }

  if (!data) {
    return (
      <main className="adm-main adm-main--center">
        <Spinner size={32} label="Chargement" />
      </main>
    )
  }

  const current = data.current
  const busy = busyId !== undefined || uploading

  return (
    <main className="adm-main">
      <div className="adm-intro">
        <span className="adm-eyebrow">Espace admin</span>
        <h1 className="adm-title">La Carte</h1>
        <p className="adm-muted">
          Mets en ligne la nouvelle carte (PDF ou image). Elle remplace celle du site : section « La Carte » de l’accueil,
          menu « La Carte » et QR code imprimé.
        </p>
      </div>

      {/* Nouvelle carte */}
      <section className="adm-card">
        <h2 className="adm-title adm-title--md">Mettre en ligne une nouvelle carte</h2>

        {!file ? (
          <label
            className={`adm-drop ${dragging ? 'adm-drop--active' : ''}`}
            onDragOver={(event) => {
              event.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault()
              setDragging(false)
              pickFile(event.dataTransfer.files[0])
            }}
          >
            <span className="adm-drop__icon"><UploadIcon /></span>
            <strong>Glisse le fichier ici ou clique pour le choisir</strong>
            <span className="adm-muted adm-small">PDF, JPG, PNG, WebP ou AVIF · 25 Mo maximum</span>
            <input
              ref={inputRef}
              type="file"
              accept={ACCEPTED_EXTENSIONS}
              className="adm-sr-only"
              onChange={(event) => pickFile(event.target.files?.[0])}
            />
          </label>
        ) : (
          <div className="adm-stack">
            <div className="adm-frame">
              {apercu?.status === 'ready' && <img src={apercu.url} alt="Aperçu de la nouvelle carte" className="adm-preview" />}
              {apercu?.status === 'loading' && (
                <div className="adm-preview adm-preview--empty">
                  <Spinner size={28} />
                  <span>Préparation de l’aperçu…</span>
                </div>
              )}
              {apercu?.status === 'failed' && (
                <div className="adm-preview adm-preview--empty">
                  <FileIcon />
                  <span>Aperçu impossible pour ce fichier</span>
                </div>
              )}
            </div>
            <p className="adm-muted adm-small">
              <strong className="adm-strong">{file.name}</strong> · {formatSize(file.size)}
              {apercu?.pages > 1 && ` · ${apercu.pages} pages (la page d’accueil montre la première, le PDF complet s’ouvre au clic)`}
            </p>
            {apercu?.status === 'failed' && (
              <p className="adm-warning">
                La carte peut quand même être publiée : sur la page d’accueil, un bouton « Voir la carte » remplacera l’image.
              </p>
            )}
            {uploading && (
              <div className="adm-progress" role="progressbar" aria-label="Envoi de la carte" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100}>
                <div className="adm-progress__bar" style={{ width: `${progress}%` }} />
              </div>
            )}
            <div className="adm-actions">
              <button type="button" className="adm-btn adm-btn--primary" onClick={publish} disabled={busy || apercu?.status === 'loading'}>
                {uploading && <Spinner />}
                {uploading ? `Envoi… ${Math.round(progress)} %` : 'Publier cette carte'}
              </button>
              <button type="button" className="adm-btn adm-btn--ghost" onClick={resetFile} disabled={uploading}>
                Annuler
              </button>
            </div>
          </div>
        )}
        {fileError && <p className="adm-error">{fileError}</p>}
      </section>

      {/* Carte en ligne */}
      <section className="adm-card">
        <div className="adm-card__head">
          <div>
            <h2 className="adm-title adm-title--md">Carte en ligne</h2>
            <p className="adm-muted adm-small">
              {current
                ? `Mise en ligne le ${formatDate(current.uploadedAt)} · ${current.kind === 'pdf' ? 'PDF' : 'Image'} · ${formatSize(current.size)}`
                : 'Carte d’origine, intégrée au site. Aucune nouvelle carte n’a encore été publiée.'}
            </p>
          </div>
          <div className="adm-actions">
            <a href={(current ?? CARTE_ORIGINE).url} target="_blank" rel="noopener noreferrer" className="adm-btn adm-btn--ghost">
              Ouvrir ↗
            </a>
            {current && (
              <button type="button" className="adm-btn adm-btn--ghost" onClick={() => remove(current, true)} disabled={busy}>
                {busyId === current.id && <Spinner />}
                Retirer
              </button>
            )}
          </div>
        </div>
        <div className="adm-frame">
          <Preview src={(current ?? CARTE_ORIGINE).previewUrl} alt="Carte actuellement en ligne" />
        </div>
      </section>

      {/* Anciennes versions */}
      {data.history.length > 0 && (
        <section>
          <h2 className="adm-title adm-title--md">Anciennes versions</h2>
          <p className="adm-muted adm-small adm-mb">Tu peux remettre en ligne une ancienne carte à tout moment.</p>
          <ul className="adm-grid">
            {data.history.map((carte) => (
              <li key={carte.id} className="adm-card adm-version">
                <a href={carte.url} target="_blank" rel="noopener noreferrer" className="adm-version__thumb" title="Ouvrir cette version">
                  {carte.previewUrl ? (
                    <img src={carte.previewUrl} alt="Ancienne carte" loading="lazy" />
                  ) : (
                    <span className="adm-preview--empty"><FileIcon /> PDF</span>
                  )}
                </a>
                <div className="adm-version__body">
                  <p className="adm-small">
                    <strong className="adm-strong">{formatDate(carte.uploadedAt)}</strong>
                    <br />
                    <span className="adm-muted">{carte.kind === 'pdf' ? 'PDF' : 'Image'} · {formatSize(carte.size)}</span>
                  </p>
                  <div className="adm-actions">
                    <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => restore(carte)} disabled={busy}>
                      {busyId === carte.id && <Spinner />}
                      Remettre en ligne
                    </button>
                    <button
                      type="button"
                      className="adm-btn adm-btn--ghost adm-btn--sm adm-btn--danger"
                      onClick={() => remove(carte, false)}
                      disabled={busy}
                      aria-label="Supprimer cette version"
                      title="Supprimer cette version"
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="adm-footer">Compte connecté : {data.admin.email}</p>

      {notice && (
        <div role="status" className={`adm-toast adm-toast--${notice.type}`}>
          <span>{notice.text}</span>
          <button type="button" onClick={() => setNotice(undefined)} aria-label="Fermer">×</button>
        </div>
      )}
    </main>
  )
}
