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

## Écrans Aujourd'hui et Bibliothèque

- `today.html` est l'accueil : `/` y mène. `library.html` est la bibliothèque. Ils partagent `home.css` (palette en haut du fichier), `home.js` et `catalogue.js`.
- `reading-log.js`, chargé aussi par les lecteurs, note sur l'appareil la dernière page lue et le dernier wird écouté de chaque livre.
- `page-images.js` dit où trouver l'image de chaque page, pour montrer sur l'accueil celle où l'on s'est arrêté. Il est généré : `node outils/page-images.js` quand un livre est ajouté ou que ses pages changent.
- `covers/` contient les vraies couvertures. Pour en ajouter une, dépose `covers/<livre>.webp` (420 px de large) et ajoute son nom à la liste `covers` de `home.js` et à `sw.js`. Sans image, le titre est composé.
- `wirds.js` donne les pages de chaque wird. Les durées viennent des fichiers audio existants : quand le `?v=` de `badriyun-audio-data.js`, `zad2-audio-data.js` ou `zad-recordings.js` change, change-le aussi dans `today.html` et `library.html`.
