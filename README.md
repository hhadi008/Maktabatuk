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

## Écrans

- `today.html` est l'accueil : `/` y mène. `library.html` est la bibliothèque, `book.html?id=<livre>` la fiche d'un livre, avec ses wirds ou ses chapitres.
- `index.html`, `shelf.html`, `waraqat.html`, `iksir.html` et `nukhbah.html` ouvrent tous le même lecteur (`reader.js`) : lecture, écoute, recherche, fin du wird. Leurs adresses n'ont pas changé, par exemple `/#zad-listen-3`, `/#badriyun-listen-3` ou `shelf?book=badriyun#page-62`.
- `ideas.html` montre les résumés par sujet, `study.html` la liste des wirds de la mudarasa. `madarij.html` et `taqrib.html` renvoient à des contenus extérieurs.
- Styles : `home.css` partout (palette en haut du fichier), `reader.css` en plus pour le lecteur, la fiche et les pages de texte.

## Données

- `books.js` réunit ce que l'on sait de chaque livre : pages, chapitres, enregistrements, adresses, noms des positions enregistrées sur l'appareil. Ne change pas ces noms : les lecteurs perdraient leur position.
- `wirds.js` donne les pages de chaque wird. Les enregistrements viennent de `zad-recordings.js`, `badriyun-audio-data.js`, `zad2-audio-data.js` et `mutammima-audio-data.js` : pour ajouter celui d'un wird, il suffit de l'y ajouter et de changer le `?v=` du fichier dans toutes les pages et dans `sw.js`.
- `page-images.js`, `book-data.js` et `ideas-*.js` sont générés par `node outils/donnees-livres.js` à partir de `outils/donnees/`. À relancer quand un livre est ajouté ou modifié.
- `reading-log.js` note sur l'appareil la dernière page lue, le dernier enregistrement écouté et les wirds terminés.
- `covers/` contient les vraies couvertures. Pour en ajouter une, dépose `covers/<livre>.webp` (420 px de large) et ajoute son nom à la liste `covers` de `home.js` et à `sw.js`. Sans image, le titre est composé.

## المعاجم

- `maajim.html` cherche un mot ou une racine dans المفردات, النهاية, مقاييس اللغة et العين à la fois. Tout le calcul est dans `maajim-worker.js` : du mot à sa racine, puis aux entrées ; le texte entier seulement à la demande.
- `python3 outils/maajim.py <sources> <sortie> --pages` prépare les images (`pages/`), l'index et les textes (`search/`), à copier dans `public/`. Ces fichiers ne sont pas dans Git. Les sources sont indiquées en tête du script. Lance ensuite `node outils/donnees-livres.js`.
- Si les données changent, change `VERSION` dans `maajim-worker.js`.
- Textes : corpus OpenITI, licence CC BY-NC-SA 4.0 (usage non commercial, source citée sur la page).

## Essayer sans mettre en ligne

`node outils/essai-local.js "<un autre dossier public qui contient les médias>"`, puis ouvre http://localhost:8780/.
