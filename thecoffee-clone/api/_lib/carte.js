import { list } from '@vercel/blob';

/**
 * Chaque version de la carte est rangée dans son propre dossier du Blob store :
 *   carte/<id>/fichier.<pdf|jpg|png|webp|avif>   la carte elle-même
 *   carte/<id>/apercu.jpg                        image légère affichée sur la page d'accueil
 *                                                (générée dans le navigateur par l'admin)
 * <id> = <horodatage en ms>-<6 caractères aléatoires>. La version la plus récente est celle en ligne.
 */
export const CARTE_PREFIX = 'carte/';

/** Carte intégrée au site, utilisée tant qu'aucune carte n'a été mise en ligne. */
export const FALLBACK_FILE = '/carte-origine.pdf';

export const MAX_CARTE_SIZE = 25 * 1024 * 1024;
export const MAX_APERCU_SIZE = 5 * 1024 * 1024;

const FILE_TYPES = {
    pdf: { kind: 'pdf', contentType: 'application/pdf' },
    jpg: { kind: 'image', contentType: 'image/jpeg' },
    jpeg: { kind: 'image', contentType: 'image/jpeg' },
    png: { kind: 'image', contentType: 'image/png' },
    webp: { kind: 'image', contentType: 'image/webp' },
    avif: { kind: 'image', contentType: 'image/avif' },
};

const ID = '\\d{13}-[a-z0-9]{6}';
export const VERSION_ID_RE = new RegExp(`^${ID}$`);
const FILE_RE = new RegExp(`^${CARTE_PREFIX}(${ID})/fichier\\.(${Object.keys(FILE_TYPES).join('|')})$`);
const APERCU_RE = new RegExp(`^${CARTE_PREFIX}(${ID})/apercu\\.jpg$`);

/** Ce qu'un chemin d'upload désigne, ou null s'il n'est pas autorisé. */
export function parseUploadPathname(pathname) {
    const file = FILE_RE.exec(pathname);
    if (file) {
        const type = FILE_TYPES[file[2]];
        return { role: 'fichier', id: file[1], kind: type.kind, contentTypes: [type.contentType], maxSize: MAX_CARTE_SIZE };
    }
    const apercu = APERCU_RE.exec(pathname);
    if (apercu) {
        return { role: 'apercu', id: apercu[1], contentTypes: ['image/jpeg'], maxSize: MAX_APERCU_SIZE };
    }
    return null;
}

export function isBlobConfigured() {
    return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export async function listAllBlobs(prefix = CARTE_PREFIX) {
    const blobs = [];
    let cursor;
    do {
        const page = await list({ prefix, cursor, limit: 1000 });
        blobs.push(...page.blobs);
        cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);
    return blobs;
}

/**
 * Toutes les versions complètes (celles qui ont un fichier), de la plus récente à la plus ancienne.
 * Chaque version garde la liste de ses blobs (`blobUrls`) pour la suppression.
 */
export async function listVersions() {
    const groups = new Map();
    for (const blob of await listAllBlobs()) {
        const id = blob.pathname.split('/')[1];
        if (!groups.has(id)) groups.set(id, { id, blobUrls: [] });
        const group = groups.get(id);
        group.blobUrls.push(blob.url);

        const file = FILE_RE.exec(blob.pathname);
        if (file) {
            group.file = { blob, ext: file[2], kind: FILE_TYPES[file[2]].kind };
        } else if (APERCU_RE.test(blob.pathname)) {
            group.apercu = blob;
        }
    }

    return [...groups.values()]
        .filter((group) => group.file)
        .map(({ id, blobUrls, file, apercu }) => ({
            id,
            url: file.blob.url,
            kind: file.kind,
            ext: file.ext,
            size: file.blob.size,
            uploadedAt: new Date(file.blob.uploadedAt).toISOString(),
            previewUrl: apercu?.url ?? (file.kind === 'image' ? file.blob.url : null),
            apercuUrl: apercu?.url ?? null,
            blobUrls,
        }))
        .sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));
}

/** Ce que le site public a besoin de savoir d'une version. */
export function publicVersion(version) {
    if (!version) return null;
    const { url, kind, previewUrl, uploadedAt } = version;
    return { url, kind, previewUrl, uploadedAt };
}

/** Ce que l'admin a besoin de savoir d'une version. */
export function adminVersion(version) {
    if (!version) return null;
    const { id, url, kind, size, previewUrl, uploadedAt } = version;
    return { id, url, kind, size, previewUrl, uploadedAt };
}

export function newVersionId() {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 8).padEnd(6, '0')}`;
}

export function json(data, init = {}) {
    const headers = new Headers(init.headers);
    headers.set('Content-Type', 'application/json; charset=utf-8');
    if (!headers.has('Cache-Control')) headers.set('Cache-Control', 'no-store');
    return new Response(JSON.stringify(data), { ...init, headers });
}

/** Cache de 60 s sur le CDN de Vercel pour les routes publiques. */
export const PUBLIC_CACHE = 'public, s-maxage=60, stale-while-revalidate=300';
