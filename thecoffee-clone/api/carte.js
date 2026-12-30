import { PUBLIC_CACHE, isBlobConfigured, json, listVersions, publicVersion } from './_lib/carte.js';

/**
 * GET /api/carte
 * Carte en ligne pour la page d'accueil : { carte: { url, kind, previewUrl, uploadedAt } | null }.
 * `null` = aucune carte mise en ligne, le site affiche la carte intégrée.
 */
export async function GET() {
    if (!isBlobConfigured()) {
        return json({ carte: null }, { headers: { 'Cache-Control': PUBLIC_CACHE } });
    }

    try {
        const [current] = await listVersions();
        return json({ carte: publicVersion(current) }, { headers: { 'Cache-Control': PUBLIC_CACHE } });
    } catch {
        return json({ error: 'storage_error' }, { status: 502 });
    }
}
