import { copy, del } from '@vercel/blob';
import { requireAdmin } from '../_lib/auth.js';
import {
    CARTE_PREFIX,
    VERSION_ID_RE,
    adminVersion,
    isBlobConfigured,
    json,
    listAllBlobs,
    listVersions,
    newVersionId,
} from '../_lib/carte.js';

function blobNotConfigured() {
    return json(
        { error: 'blob_not_configured', message: "Le stockage des fichiers (Vercel Blob) n'est pas configuré." },
        { status: 503 },
    );
}

const notFound = () => json({ error: 'not_found', message: 'Version introuvable.' }, { status: 404 });

async function readId(request) {
    try {
        const body = await request.json();
        return typeof body?.id === 'string' && VERSION_ID_RE.test(body.id) ? body.id : null;
    } catch {
        return null;
    }
}

/** Vérifie l'admin et le stockage : renvoie { admin } ou { error: Response }. */
async function guard(request) {
    const admin = await requireAdmin(request);
    if (admin instanceof Response) return { error: admin };
    if (!isBlobConfigured()) return { error: blobNotConfigured() };
    return { admin };
}

/** GET /api/admin/carte : carte en ligne + anciennes versions. */
export async function GET(request) {
    const { admin, error } = await guard(request);
    if (error) return error;

    const [current = null, ...history] = await listVersions();
    return json({
        current: adminVersion(current),
        history: history.map(adminVersion),
        admin: { email: admin.email },
    });
}

/**
 * POST /api/admin/carte { id } : remet en ligne une ancienne version.
 * Ses fichiers sont copiés dans une nouvelle version, qui devient la plus récente.
 */
export async function POST(request) {
    const { error } = await guard(request);
    if (error) return error;

    const id = await readId(request);
    const versions = await listVersions();
    const source = versions.find((version) => version.id === id);
    if (!source) return notFound();
    if (source === versions[0]) return json({ current: adminVersion(source) });

    const newId = newVersionId();
    // L'aperçu d'abord : la version n'existe pour le site qu'une fois son fichier copié.
    if (source.apercuUrl) {
        await copy(source.apercuUrl, `${CARTE_PREFIX}${newId}/apercu.jpg`, { access: 'public' });
    }
    await copy(source.url, `${CARTE_PREFIX}${newId}/fichier.${source.ext}`, { access: 'public' });

    const [current] = await listVersions();
    return json({ current: adminVersion(current) });
}

/**
 * DELETE /api/admin/carte { id } : supprime une version (tous ses fichiers).
 * Si c'était celle en ligne, la précédente reprend sa place.
 * Sert aussi à nettoyer un envoi resté incomplet.
 */
export async function DELETE(request) {
    const { error } = await guard(request);
    if (error) return error;

    const id = await readId(request);
    if (!id) return notFound();

    const blobs = await listAllBlobs(`${CARTE_PREFIX}${id}/`);
    if (blobs.length === 0) return notFound();

    await del(blobs.map((blob) => blob.url));
    return json({ deleted: id });
}
