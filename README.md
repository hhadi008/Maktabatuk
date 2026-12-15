# مكتبتك — Maktabatuk

Bibliothèque numérique (lecture, écoute, mudarasa) servie par un Cloudflare Worker en « static assets ».
Site : https://maktabatuk.app-etude.workers.dev

## Structure

- `public/` : le site (HTML, JS, CSS, polices, icônes, `_headers`, `sw.js`).
- `wrangler.json` : configuration du déploiement (`assets.directory = ./public`).

Les dossiers volumineux ne sont **pas** dans Git (voir `.gitignore`) :
`public/pages/`, `public/audio/`, `public/books/`, `public/search/`.
Avant un déploiement, copie-les depuis ta dernière version locale du site dans `public/`.

## Déployer

```
npx wrangler deploy
```

## Règle de cache

Les fichiers JS/CSS sont servis avec un cache long (`immutable`).
À chaque modification d'un fichier JS/CSS, change son `?v=` dans les pages qui l'appellent (et dans `sw.js`).
