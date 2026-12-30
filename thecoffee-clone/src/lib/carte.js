import { useEffect, useState } from 'react'

/** Adresse stable de la carte en ligne (redirige vers le fichier actuel ; c'est aussi celle du QR code). */
export const CARTE_URL = '/carte'

/** Carte intégrée au site, utilisée tant qu'aucune carte n'a été mise en ligne depuis l'espace admin. */
export const CARTE_ORIGINE = { kind: 'pdf', previewUrl: '/carte-blossom.jpeg' }

/**
 * Carte en ligne : `undefined` pendant le chargement, puis { kind, previewUrl }.
 * En cas d'erreur ou de lenteur (5 s), la carte intégrée au site est utilisée.
 */
export function useCarte() {
  const [carte, setCarte] = useState()

  useEffect(() => {
    let active = true
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 5000)

    fetch('/api/carte', { signal: controller.signal })
      .then((response) =>
        response.ok && response.headers.get('content-type')?.includes('application/json') ? response.json() : null,
      )
      .then((data) => active && setCarte(data?.carte ?? CARTE_ORIGINE))
      .catch(() => active && setCarte(CARTE_ORIGINE))
      .finally(() => clearTimeout(timer))

    return () => {
      active = false
      clearTimeout(timer)
      controller.abort()
    }
  }, [])

  return carte
}
