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

Projet `ffmvwzkvkzgdgejdtfyu`, partagé avec d'autres tables (`bd_*`) : tout ce qui appartient à La Belle Année porte le préfixe `lba_`.

- `supabase/migrations/0001_lba_base.sql` (appliquée) : `lba_annees`, `lba_faits`, `lba_commandes`, et le dépôt de fichiers privé `lba`.
- `supabase/seed.sql` (chargé) : les fiches 1976 et 2017, exportées de `app.js` par `node supabase/seed.js`, qui affiche aussi leur empreinte pour comparer avec `select annee, md5(donnees::text) from lba_annees`.
- Le site et le serveur lisent les fiches publiées dans `lba_annees` ; celles de `app.js` ne servent que de secours si la base est injoignable. Ouvrir une année = insérer sa fiche (même structure JSON) puis passer `publiee` à vrai, sans redéploiement. Une fiche contient des fragments HTML : seule la clé secrète peut écrire dans cette table.
- `lba_commandes` n'a aucune règle d'accès public : seules les fonctions serveur y touchent, avec la clé secrète.

## Questionnaire

L'atelier guide la saisie en sept étapes (`ETAPES` dans `app.js`) : pour qui, la tribu, les photos, sa vie, lieux et voyages, les mots, les thèmes. « Tout afficher » rend le formulaire complet.

- `idees(P)` produit les phrases suggérées (étapes de vie avec une année probable, souvenir, anecdote, messages), adaptées à l'âge et à l'accord. Un clic remplit le champ, tout reste modifiable.
- `PAYS_COURANTS` : pays à cocher. `THEMES` : thèmes qui décident des blocs du recto A4 (`composition.themes`, vide = tous).
- `complet(P)` déduit les champs laissés vides (passagers, légendes, expéditeurs, distance, décalage horaire).
- Le logo (`logoLBA`) est l'anneau des douze mois ; sur chaque planche, le point de couleur est posé sur le mois de naissance.

## Brouillons et mots des proches

- `supabase/migrations/0002_lba_brouillons_contributions.sql` : tables `lba_brouillons` et `lba_contributions`, sans accès direct ; tout passe par cinq fonctions (`lba_brouillon_enregistrer`, `lba_brouillon_lire`, `lba_invitation_lire`, `lba_contribuer`, `lba_contribution_supprimer`) appelées par le navigateur avec la clé publique.
- Le brouillon se retrouve par son lien privé `/atelier/?b=<jeton>` (sans compte, sans photos). Le lien d'invitation `/mot/?i=<invite>` permet seulement d'écrire un mot (prénom + 160 caractères), jamais de voir la planche.
- Un brouillon non modifié depuis 90 jours est supprimé avec ses messages. Maximum 30 messages par brouillon.
- Tant que la migration n'est pas appliquée, l'atelier masque ces fonctions.

## Commande, paiement, impression

| Fichier | Rôle |
|---|---|
| `api/commande.js` | `GET` : l'offre et l'état d'ouverture. `POST` : vérifie la composition, dépose les photos, crée la commande et la session Stripe Checkout |
| `api/stripe.js` | Webhook Stripe : paiement confirmé (fabrication), session expirée (photos supprimées) |
| `api/etat.js` | État d'une commande pour `/merci/`, et lien de téléchargement du PDF (produit « fichier ») |
| `api/rendu.js` | PDF de démonstration : `/api/rendu?demo=camille&tpl=monde&fp=3` (`tpl` : monde, histoire, coinL, coinP) |
| `api/_lib.js` | Prix, Supabase, Stripe, Gelato, rendu PDF, fabrication |
| `test/local.js` | Essai de bout en bout, services externes simulés, rendu PDF réel : `npm test` |

Le PDF est rendu par la page de l'atelier elle-même (`window.rendu`), dans un Chromium sans accès réseau : même moteur à l'écran et à l'impression, aucune IA à la commande. Fichiers d'impression : format fini + 3 mm de fond perdu par côté (306 × 406 mm), sans traits de coupe. Le monde et La petite histoire sont le recto et le verso d'une même planche : un seul PDF de deux pages, au format choisi par le client. **A4** (210 × 297) : gabarits dédiés `mondeA4` / `histoireA4`, deux colonnes ajustées automatiquement. **A3** (297 × 420) : les planches 30 × 40 ramenées à l'échelle 0,99. Références imprimeur : `GELATO_UID_RV_A4`, `GELATO_UID_RV_A3`. Prix : A4 29,90 €, A3 39,90 € (provisoire, dans `api/_lib.js`). Démonstration : `/api/rendu?demo=camille&tpl=recto-verso&fmt=a4`.

Variables d'environnement à poser dans Vercel (les commandes restent fermées tant que les trois premières manquent) :

| Variable | Rôle |
|---|---|
| `SUPABASE_SECRET_KEY` | Clé secrète du projet Supabase (jamais dans le navigateur) |
| `STRIPE_SECRET_KEY` | Clé secrète Stripe (`sk_test_…` pour les essais) |
| `STRIPE_WEBHOOK_SECRET` | Secret du webhook `https://labelleannee.vercel.app/api/stripe`, événements `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.expired` |
| `GELATO_API_KEY` | Facultatif. Sans elle, les commandes imprimées restent au statut `a_imprimer`, PDF prêt |
| `GELATO_UID_PORTRAIT`, `GELATO_UID_PAYSAGE` | Références produit Gelato 30 × 40 (et `GELATO_UID_COIN_PORTRAIT` / `_PAYSAGE` pour un autre support) |
| `GELATO_MODE` | `draft` par défaut (validation à la main dans Gelato) ; `order` pour l'envoi direct en production |
| `PORT_CENTIMES`, `PAYS` | Frais de port (490 par défaut) et pays livrés (`FR,BE,LU,MC` par défaut) |

Reste à faire avant d'ouvrir : conditions de vente et mentions légales, courriel de confirmation avec le lien de la commande, purge périodique des PDF et des compositions, essai réel Stripe et Gelato.
