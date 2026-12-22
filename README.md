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
| `build2.py` | Assemble `site/index.html` (l'atelier) |
| `build3.py` | Assemble `landing/index.html` (page d'accueil) |

## Construire

```
npm install          # polices libres (Fraunces, Outfit, Caveat, DM Mono)
python3 build.py && python3 build2.py && python3 build3.py
```

Les trois pages produites sont autonomes (polices et illustrations incluses).

## À savoir

- Les exemples préchargés contiennent des prénoms réels de la famille : garder ce dépôt privé.
- Le lien « Composer » de la page d'accueil pointe vers une adresse provisoire (`ATELIER` dans `build3.py`) : à remplacer par l'adresse du site.
- Statut des faits : une partie reste à recouper sur source primaire avant toute vente (voir l'étude produit).
- À faire : export PDF avec fonds perdus, paiement, envoi à l'imprimeur, nouvelles années.
