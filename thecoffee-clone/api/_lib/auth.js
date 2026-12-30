import { createClerkClient, verifyToken } from '@clerk/backend';
import { json } from './carte.js';

/** Adresses autorisées, séparées par des virgules dans ADMIN_EMAILS. */
function adminEmails() {
    return (process.env.ADMIN_EMAILS ?? '')
        .split(',')
        .map((email) => email.trim().toLowerCase())
        .filter(Boolean);
}

/** Origine vue par le navigateur (domaine du site, URL de preview ou localhost). */
function requestOrigin(request) {
    const url = new URL(request.url, 'http://localhost');
    const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host') ?? url.host;
    const proto = request.headers.get('x-forwarded-proto') ?? url.protocol.replace(':', '');
    return `${proto}://${host}`;
}

/**
 * Vérifie le jeton de session Clerk envoyé en `Authorization: Bearer …`
 * et que l'utilisateur fait partie de ADMIN_EMAILS (adresses vérifiées uniquement).
 * Renvoie `{ userId, email }`, ou une Response d'erreur à retourner telle quelle.
 * Sans CLERK_SECRET_KEY ou sans ADMIN_EMAILS, personne n'a accès.
 */
export async function requireAdmin(request) {
    const secretKey = process.env.CLERK_SECRET_KEY;
    const allowed = adminEmails();
    if (!secretKey || allowed.length === 0) {
        return json(
            { error: 'auth_not_configured', message: "L'authentification n'est pas configurée sur le serveur." },
            { status: 503 },
        );
    }

    const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
    if (!token) {
        return json({ error: 'unauthenticated', message: 'Connexion requise.' }, { status: 401 });
    }

    let userId;
    try {
        const payload = await verifyToken(token, {
            secretKey,
            authorizedParties: [requestOrigin(request)],
        });
        userId = payload.sub;
    } catch {
        return json({ error: 'unauthenticated', message: 'Session invalide ou expirée.' }, { status: 401 });
    }

    const clerk = createClerkClient({ secretKey });
    const user = await clerk.users.getUser(userId);
    const email = user.emailAddresses
        .filter((address) => address.verification?.status === 'verified')
        .map((address) => address.emailAddress.toLowerCase())
        .find((address) => allowed.includes(address));

    if (!email) {
        return json({ error: 'forbidden', message: "Ce compte n'a pas accès à l'espace admin." }, { status: 403 });
    }

    return { userId, email };
}
