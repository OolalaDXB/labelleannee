# La Belle Année

Almanach illustré personnalisé autour de l'année de naissance. Prototype statique : aucune dépendance serveur, aucune IA à la génération.

## Contenu

| Fichier | Rôle |
| --- | --- |
| `src_head.html` | Styles des planches et bibliothèque d'illustrations SVG (symboles réutilisables) |
| `src_body.html` | Les quatre maquettes statiques d'origine (1976 et 2017) |
| `app.js` | Base documentaire (1976, 2017), moteur de personnalisation, gabarits (monde, petite histoire, petit coin), interface de l'atelier |
| `app.css` | Styles de l'atelier et de l'édition petit coin |
| `landing.css`, `build3.py` | Page d'accueil |
| `build.py` | Assemble `out/index.html` (maquettes) et intègre les polices |
| `build2.py` | Assemble `public/atelier/index.html` (l'atelier) |
| `build3.py` | Assemble `public/index.html` (page d'accueil) |
| `presets-famille.js` | Exemples réels de la famille, jamais inclus dans le site public |
| `public/` | Le site déployé par Vercel à chaque envoi sur `main` |

## Construire

```
npm install          # polices libres (Fraunces, Outfit, Caveat, DM Mono)
python3 build.py && python3 build2.py && python3 build3.py
```

Les trois pages produites sont autonomes (polices et illustrations incluses).

## À savoir

- Le site public n'utilise que des exemples fictifs (Camille 2017, Hélène 1976).
- `presets-famille.js` et `out/` (maquettes d'origine) contiennent des prénoms réels : garder ce dépôt privé. Pour un atelier local avec ces exemples : `FAMILLE=1 python3 build2.py`, sortie dans `prive/` (ignoré par git).
- Les pages portent `noindex` tant que les commandes ne sont pas ouvertes.
- Statut des faits : une partie reste à recouper sur source primaire avant toute vente (voir l'étude produit).
- À faire : export PDF avec fonds perdus, paiement, envoi à l'imprimeur, nouvelles années.

## Base de données (Supabase)

- `supabase/migrations/0001_base_documentaire.sql` : tables `annees` et `faits`, lecture publique limitée aux années publiées.
- `supabase/seed.sql` : les années 1976 et 2017, extraites de `app.js`.
- Pas encore appliqué : le connecteur n'a pas accès au projet `ffmvwzkvkzgdgejdtfyu`. À coller dans l'éditeur SQL du projet, ou à appliquer dès que l'accès est ouvert.
- Aucune donnée personnelle (prénoms, photos, commandes) n'est prévue dans ces tables.
