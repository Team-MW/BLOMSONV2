# Blossom Coffee & Brunch : site

Site de [blossomandbrunch.com](https://www.blossomandbrunch.com) (React + Vite, hébergé sur Vercel, projet `blomsonv-2`, dossier racine `thecoffee-clone`).

## Espace admin : changer la carte

L'adresse **/admin** (par exemple `https://www.blossomandbrunch.com/admin`) permet à la personne qui gère la carte de la remplacer sans toucher au code :

1. se connecter (compte Clerk autorisé) ;
2. déposer le nouveau fichier (PDF, ou image JPG, PNG, WebP, AVIF ; 25 Mo maximum) ;
3. cliquer sur **Publier cette carte**.

La nouvelle carte est visible en une minute environ :

- dans la section « La Carte » de l'accueil, sous forme d'aperçu (première page pour un PDF) ;
- par le menu « La Carte » et les boutons « Voir la carte » ;
- par **/carte** (et `/menu`, `/carte.pdf`), qui est l'adresse du **QR code imprimé** : il ouvre toujours la carte en ligne, inutile de le réimprimer.

Les anciennes versions restent dans l'admin : on peut en remettre une en ligne, ou les supprimer. Si l'on retire toutes les cartes, ou si le stockage ne répond pas, le site affiche la carte d'origine (`public/carte-origine.pdf` et son aperçu `public/carte-blossom.jpeg`).

### Mise en place (une seule fois)

1. **Clerk** ([dashboard.clerk.com](https://dashboard.clerk.com)) : créer une application, avec la connexion par e-mail.
   - *Configure > Restrictions* : activer le mode **Restricted** pour que personne ne puisse créer de compte seul.
   - *Users* : créer le compte de la personne qui gère la carte.
   - Pour la production, créer l'instance de production sur le domaine `blossomandbrunch.com` (enregistrements DNS chez Infomaniak, indiqués par Clerk).
2. **Vercel Blob** : dans le projet Vercel *Storage > Create > Blob*, puis relier le store au projet. La variable `BLOB_READ_WRITE_TOKEN` est ajoutée automatiquement.
3. **Variables d'environnement** du projet Vercel (voir `.env.example`) :

   | Variable | Rôle |
   | --- | --- |
   | `VITE_CLERK_PUBLISHABLE_KEY` | clé publique Clerk (`pk_…`) |
   | `CLERK_SECRET_KEY` | clé secrète Clerk (`sk_…`) |
   | `ADMIN_EMAILS` | e-mails autorisés, séparés par des virgules (adresse vérifiée dans Clerk) |
   | `BLOB_READ_WRITE_TOKEN` | ajoutée par Vercel Blob |

4. **Redéployer** : la clé publique Clerk est lue au moment du build.

Tant que ces réglages manquent, le site public fonctionne comme avant (carte d'origine) et `/admin` indique ce qui n'est pas configuré.

### Comment c'est construit

- `api/` : fonctions Vercel.
  - `api/carte.js` : carte en ligne pour l'accueil (JSON, cache CDN 60 s).
  - `api/ouvrir-carte.js` : redirige `/carte`, `/menu`, `/carte.pdf` vers le fichier en ligne.
  - `api/admin/carte.js` : liste, remise en ligne et suppression des versions (admin uniquement).
  - `api/admin/upload.js` : jeton d'envoi direct navigateur vers Vercel Blob (admin uniquement).
  - `api/_lib/` : accès au stockage et vérification Clerk + `ADMIN_EMAILS`.
- `admin/index.html` et `src/admin/` : l'espace admin, une page Vite séparée (Clerk n'alourdit pas le site public). L'aperçu JPEG est créé dans le navigateur (pdf.js pour les PDF).
- `src/lib/carte.js` : chargement de la carte en ligne sur l'accueil, avec repli sur la carte d'origine.
- Stockage : chaque version est un dossier `carte/<id>/` du Blob store (`fichier.<ext>` + `apercu.jpg`). La plus récente est celle en ligne.

## Développement

```bash
npm install
npm run dev       # site seul (sans les fonctions /api)
vercel dev        # site + fonctions /api, avec les variables de .env.local
npm run build
```
