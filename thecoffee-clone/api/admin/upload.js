import { handleUpload } from '@vercel/blob/client';
import { requireAdmin } from '../_lib/auth.js';
import { isBlobConfigured, json, parseUploadPathname } from '../_lib/carte.js';

/**
 * POST /api/admin/upload
 * Délivre au navigateur un jeton d'upload temporaire vers Vercel Blob, uniquement pour un admin
 * connecté et uniquement pour un chemin de la forme carte/<id>/fichier.<ext> ou carte/<id>/apercu.jpg.
 * Le fichier part ensuite directement du navigateur vers le Blob store (pas de limite de 4,5 Mo).
 */
export async function POST(request) {
    if (!isBlobConfigured()) {
        return json(
            { error: 'blob_not_configured', message: "Le stockage des fichiers (Vercel Blob) n'est pas configuré." },
            { status: 503 },
        );
    }

    let body;
    try {
        body = await request.json();
    } catch {
        return json({ error: 'bad_request' }, { status: 400 });
    }

    if (body?.type === 'blob.generate-client-token') {
        const admin = await requireAdmin(request);
        if (admin instanceof Response) return admin;
    }

    try {
        const result = await handleUpload({
            body,
            request,
            onBeforeGenerateToken: async (pathname) => {
                const target = parseUploadPathname(pathname);
                if (!target) throw new Error('Nom de fichier non autorisé.');
                return {
                    allowedContentTypes: target.contentTypes,
                    maximumSizeInBytes: target.maxSize,
                    addRandomSuffix: false,
                    allowOverwrite: false,
                };
            },
        });
        return json(result);
    } catch (error) {
        return json({ error: 'upload_refused', message: error.message }, { status: 400 });
    }
}
