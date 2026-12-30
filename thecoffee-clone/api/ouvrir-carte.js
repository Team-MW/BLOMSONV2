import { FALLBACK_FILE, PUBLIC_CACHE, isBlobConfigured, listVersions } from './_lib/carte.js';

function redirect(location, cacheControl) {
    return new Response(null, { status: 302, headers: { Location: location, 'Cache-Control': cacheControl } });
}

/**
 * GET /api/ouvrir-carte, servie aussi sous /carte, /menu et /carte.pdf (voir vercel.json).
 * Redirige vers le fichier de la carte en ligne : c'est l'adresse du QR code imprimé.
 * Sans carte mise en ligne, ou si le stockage ne répond pas, renvoie vers la carte intégrée au site.
 */
export async function GET() {
    if (!isBlobConfigured()) return redirect(FALLBACK_FILE, PUBLIC_CACHE);

    try {
        const [current] = await listVersions();
        return redirect(current?.url ?? FALLBACK_FILE, PUBLIC_CACHE);
    } catch {
        return redirect(FALLBACK_FILE, 'no-store');
    }
}
