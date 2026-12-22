import re, pathlib
B = pathlib.Path(__file__).resolve().parent
ATELIER = '/atelier/'
built = (B/'out'/'index.html').read_text()
css = re.search(r'<style>(.*?)</style>', built, re.S).group(1)
css = re.sub(r'@page\{[^}]*\}\s*@media print\{.*?\}\}', '', css, flags=re.S)
defs = re.search(r'<svg width="0" height="0".*?</defs></svg>', built, re.S).group(0)
engine = (B/'app.js').read_text().split('// ===================== interface')[0]
QRLIB = (B/'node_modules'/'qrcode-generator'/'dist'/'qrcode.js').read_text().split('(function (factory)')[0]  # bibliothèque QR, sans son enrobage de module
U = lambda i: f'<svg viewBox="0 0 100 100" class="y76"><use href="#{i}"/></svg>'
html = f'''<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>La Belle Année : l'almanach de ton année de naissance</title>
<meta name="description" content="La Belle Année : l'almanach illustré de ton année de naissance, à ton prénom, avec ta famille et tes photos. Une planche recto verso à garder, et une édition à lire chaque jour.">
<meta property="og:title" content="La Belle Année">
<meta property="og:description" content="L'almanach illustré de ton année de naissance, avec toi dedans.">
<meta name="robots" content="noindex">
<meta name="claude:search" content="Page d'accueil de La Belle Année, un cadeau personnalisé : l'almanach illustré de l'année de naissance, en planche recto verso ou à accrocher. On saisit un prénom et une année pour voir la planche se composer, puis on découvre les trois planches, le fonctionnement, les formats et les prix. Affiche année de naissance, cadeau d'anniversaire 50 ans, poster personnalisé enfant.">
<style>{css}
{(B/'app.css').read_text()}
{(B/'landing.css').read_text()}</style>
</head>
<body class="lp">
{defs}
<header class="nav"><div class="in">
  <a class="logo" href="#haut"><svg class="lgs" viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="lbea"><rect width="100" height="100" rx="13"/></clipPath></defs><g clip-path="url(#lbea)"><rect width="100" height="100" fill="#F5ECD9"/><g fill="none" stroke="#1E4F5C" stroke-width="6.2"><circle cx="50" cy="56" r="24"/><circle cx="50" cy="56" r="35"/><circle cx="50" cy="56" r="46"/><circle cx="50" cy="56" r="57"/><circle cx="50" cy="56" r="68"/></g><g fill="none" stroke-width="1.7"><circle cx="50" cy="56" r="29.5" stroke="#C9573A"/><circle cx="50" cy="56" r="40.5" stroke="#E2A93A"/><circle cx="50" cy="56" r="51.5" stroke="#C9573A"/></g><circle cx="50" cy="56" r="17" fill="#E2A93A"/><circle cx="50" cy="56" r="9.5" fill="#C9573A"/><circle cx="0" cy="100" r="50" fill="#F5ECD9"/><circle cx="100" cy="100" r="50" fill="#F5ECD9"/><g fill="none" stroke="#1E4F5C" stroke-width="6.2"><circle cx="0" cy="100" r="13"/><circle cx="0" cy="100" r="24"/><circle cx="0" cy="100" r="35"/><circle cx="0" cy="100" r="46"/></g><g fill="none" stroke="#1E4F5C" stroke-width="6.2"><circle cx="100" cy="100" r="13"/><circle cx="100" cy="100" r="24"/><circle cx="100" cy="100" r="35"/><circle cx="100" cy="100" r="46"/></g><g fill="none" stroke-width="1.7"><circle cx="0" cy="100" r="18.5" stroke="#C9573A"/><circle cx="0" cy="100" r="29.5" stroke="#E2A93A"/><circle cx="0" cy="100" r="40.5" stroke="#C9573A"/></g><g fill="none" stroke-width="1.7"><circle cx="100" cy="100" r="18.5" stroke="#C9573A"/><circle cx="100" cy="100" r="29.5" stroke="#E2A93A"/><circle cx="100" cy="100" r="40.5" stroke="#C9573A"/></g></g></svg>La Belle Année<i>.</i></a>
  <nav><a href="#planches">Les planches</a><a href="#comment">Comment ça marche</a><a href="#formats">Formats et prix</a><a href="#questions">Questions</a></nav>
  <a class="cta sm" href="{ATELIER}">Composer le mien</a>
</div></header>

<section class="hero" id="haut"><div class="in">
  <div>
    <p class="kick">L'almanach illustré de ton année de naissance</p>
    <h1>La belle année, c'est <span>la tienne.</span></h1>
    <p class="sub">Le monde tel qu'il tournait l'année où tu es arrivé, raconté par les objets de l'époque : la une du journal, le ticket de caisse, le billet de cinéma. Avec ton prénom, ta famille et tes photos au milieu.</p>
    <div class="try">
      <div class="f">
        <div><label for="h-prenom">Pour qui ?</label><input id="h-prenom" value="Camille" autocomplete="off"></div>
        <div><label for="h-annee">Né en</label><select id="h-annee"><option>2017</option><option>1976</option></select></div>
        <a class="cta" href="{ATELIER}">Composer</a>
      </div>
      <small>Tape un prénom : la planche à droite se compose aussitôt. Deux années ouvertes pour l'instant, 1976 et 2017.</small>
    </div>
    <span class="hand2">Un exemplaire unique, à chaque fois.</span>
  </div>
  <div class="pvbox"><div class="pv" id="pv-hero"></div></div>
</div></section>

<section class="blk tint2" id="contenu"><div class="in">
  <h2>Chaque fait a son objet.</h2>
  <p class="lead">Une planche se lit en trois temps : l'année et le prénom de loin, une dizaine d'objets de près, puis les détails cachés que l'on découvre au fil des jours.</p>
  <div class="mods">
    <div class="modc">{U('i-sun')}<div><b>La une réinventée</b><span>Le grand titre de l'année, écrit pour être lu à voix haute.</span></div></div>
    <div class="modc">{U('i-coin')}<div><b>Le ticket de caisse</b><span>La baguette, le timbre, la place de cinéma, aux prix de l'époque.</span></div></div>
    <div class="modc">{U('i-clap')}<div><b>Le billet de cinéma</b><span>Le film de l'année. Le rang porte ton initiale, la place ton âge.</span></div></div>
    <div class="modc">{U('i-sail')}<div><b>Les exploits en timbres</b><span>Les records et les victoires qui ont fait la une du sport.</span></div></div>
    <div class="modc">{U('i-loto')}<div><b>Tes jumeaux</b><span>Les inventions et les objets nés la même année que toi.</span></div></div>
    <div class="modc">{U('i-light')}<div><b>Ta petite histoire</b><span>Tes photos, ta tribu, tes lieux, les mots de tes proches.</span></div></div>
  </div>
</div></section>

<section class="blk" id="planches"><div class="in">
  <h2>Un recto, un verso, et une édition à accrocher.</h2>
  <p class="lead">Le monde au recto, la petite histoire au verso : une seule planche que l'on retourne. L'édition petit coin, elle, se lit au mur. Exemple fictif, composé pour Camille, née en 2017.</p>
  <div class="gal">
    <figure><div class="pv" id="pv-1"></div><figcaption><span class="tagx">Recto</span><b>Le monde</b><span>L'année en douze mois, les prix, les films, les chansons, les exploits.</span></figcaption></figure>
    <figure><div class="pv" id="pv-2"></div><figcaption><span class="tagx">Verso</span><b>La petite histoire</b><span>La fiche d'arrivée, l'album, la frise de vie, la tribu, le courrier.</span></figcaption></figure>
    <figure><div class="pv" id="pv-3"></div><figcaption><span class="tagx">40 × 30 cm · à lire chaque jour</span><b>L'édition petit coin</b><span>Plus dense, avec un quiz, des conversions et un cherche-et-trouve. Pensée pour le mur où l'on a le temps de lire.</span></figcaption></figure>
  </div>
</div></section>

<section class="blk tint2" id="comment"><div class="in">
  <h2>Composé en quelques minutes.</h2>
  <p class="lead">Tu vois ta planche avant de payer, et tu la relis avant qu'elle parte à l'impression.</p>
  <div class="steps2">
    <div><b>Un prénom, une année</b><span>La planche du monde s'affiche aussitôt, à ton nom.</span></div>
    <div><b>Ta petite histoire</b><span>Date, lieu, tribu, photos, jalons. Chaque réponse apparaît en direct.</span></div>
    <div><b>Les mots des proches</b><span>Chacun écrit son message. Ils sont imprimés tels quels.</span></div>
    <div><b>Tu relis, on imprime</b><span>Tu valides le bon à tirer. La planche est expédiée directement chez toi.</span></div>
  </div>
</div></section>

<section class="blk" id="formats"><div class="in">
  <h2>Formats et prix.</h2>
  <p class="lead">Un même almanach, trois façons de l'offrir. Prix de lancement indicatifs : les commandes ouvrent bientôt, et tu peux déjà composer ta planche.</p>
  <div class="prices">
    <div class="pr"><h3>Le fichier</h3><div class="p">12,90 €</div><ul><li>Le recto verso (A4 ou A3) ou le petit coin, à imprimer soi-même</li><li>Disponible tout de suite</li><li>Le cadeau de dernière minute</li></ul><a class="cta alt" href="{ATELIER}">Composer</a></div>
    <div class="pr best"><h3>La planche recto verso</h3><div class="p">29,90 €</div><ul><li>Le monde au recto</li><li>La petite histoire au verso</li><li>Format A4 ou A3, au choix</li></ul><a class="cta" href="{ATELIER}">Composer</a></div>
    <div class="pr"><h3>Le petit coin</h3><div class="p">29,90 €</div><ul><li>Planche dense 40 × 30 cm</li><li>Quiz, conversions, cherche-et-trouve</li><li>Pour le mur où l'on lit chaque jour</li></ul><a class="cta alt" href="{ATELIER}">Composer</a></div>
  </div>
</div></section>

<section class="blk tint2"><div class="in">
  <h2>Des faits vérifiés, des souvenirs vrais.</h2>
  <p class="lead">Un cadeau que l'on garde vingt ans mérite d'être juste.</p>
  <div class="trust">
    <div><b>Chaque fait a sa source</b><span>Dates, prix et records sont rattachés à leur source, et la relecture complète s'achève avant l'ouverture des commandes. Les ordres de grandeur portent le signe ≈.</span></div>
    <div><b>Ta famille, telle que tu la racontes</b><span>Seuls tes mots et tes photos figurent sur la planche. Un champ laissé vide reste vide.</span></div>
    <div><b>Tes photos t'appartiennent</b><span>Pendant la composition, elles restent dans ton navigateur. À la commande, elles servent à fabriquer ta planche, puis elles sont supprimées.</span></div>
  </div>
</div></section>

<section class="blk faq" id="questions"><div class="in">
  <h2>Questions fréquentes.</h2>
  <details><summary>Quelles années sont disponibles ?</summary><p>1976 et 2017 pour commencer. Chaque année demande sa fiche de faits vérifiés : les suivantes ouvrent une à une.</p></details>
  <details><summary>Je n'ai ni l'heure ni le lieu de naissance. Est-ce gênant ?</summary><p>Un prénom et une année suffisent pour la planche du monde. Chaque détail ajouté enrichit la planche : le mois pose la pastille « toi » sur la frise, le jour donne le jour de la semaine et le compteur de jours.</p></details>
  <details><summary>Puis-je commander plusieurs exemplaires ?</summary><p>Oui. Les grands-parents, les parrains et les marraines reçoivent le même almanach, et chaque frère ou sœur peut avoir le sien : les planches se répondent d'une année à l'autre.</p></details>
  <details><summary>Et pour un cadeau de dernière minute ?</summary><p>Le fichier à imprimer est disponible dès la fin de la composition.</p></details>
  <details><summary>Où l'accrocher ?</summary><p>La planche recto verso se garde à portée de main : on la retourne, on la relit, on la fait passer. L'édition petit coin est faite pour les endroits où l'on revient chaque jour, avec assez de détails pour y apprendre quelque chose à chaque passage.</p></details>
</div></section>

<section class="end tint2"><div class="in">
  <h2 style="font:900 clamp(32px,5vw,54px)/1 Fraunces,serif;letter-spacing:-.02em">Quelle est ta belle année ?</h2>
  <a class="cta" href="{ATELIER}">Composer mon almanach</a>
</div></section>
<footer class="ft"><div class="in"><span>La Belle Année · almanachs personnalisés</span><span>Ouverture prochaine des commandes</span></div></footer>

<script>
{QRLIB}
</script>
<script>
{engine}
const PHOTOS = {{}};
const $ = s => document.querySelector(s);
const clone = o => JSON.parse(JSON.stringify(o));
let H = {{ prenom: 'Camille', annee: 2017 }};
function put(id, html) {{
  const box = $(id); box.innerHTML = ''; const w = box.clientWidth;
  box.innerHTML = '<div class="zz">' + html + '</div>';
  const sh = box.querySelector('.sheet'), z = w / (+sh.dataset.w * 3.7795);
  box.querySelector('.zz').style.zoom = z.toFixed(4);
  fitCoin(box);
}}
function hero() {{
  const P = H.prenom === 'Camille' && H.annee === 2017 ? clone(PRESETS.camille) : Object.assign(clone(PRESETS.vide), H);
  put('#pv-hero', world(P));
}}
function gallery() {{
  const R = clone(PRESETS.camille);
  put('#pv-1', world(R)); put('#pv-2', family(R)); put('#pv-3', coin(R, true));
}}
function all() {{ hero(); gallery(); }}
let t; const soon = f => {{ clearTimeout(t); t = setTimeout(f, 120); }};
$('#h-prenom').addEventListener('input', e => {{ H.prenom = e.target.value; soon(hero); }});
$('#h-annee').addEventListener('input', e => {{ H.annee = +e.target.value; soon(hero); }});
addEventListener('resize', () => soon(all));
function start(d) {{
  if (d && d.annee && DATA[d.annee]) {{ H = {{ prenom: String(d.prenom || ''), annee: d.annee }}; $('#h-prenom').value = H.prenom; $('#h-annee').value = H.annee; }}
  all(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(all);
  chargerAnnees().then(ok => {{ if (!ok) return; const Y = Object.keys(DATA).reverse(); if (!DATA[H.annee]) H.annee = +Y[0]; $('#h-annee').innerHTML = Y.map(y => `<option${{+y === H.annee ? ' selected' : ''}}>${{y}}</option>`).join(''); all(); }});
}}
window.claude?.hot?.snapshot?.(() => H);
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {{}});
</script>
</body>
</html>
'''
(B/'public').mkdir(exist_ok=True)
(B/'public'/'index.html').write_text(html)

# page de retour après paiement
FONTS = '\n'.join(x for x in css.splitlines() if x.startswith('@font-face'))
merci = f"""<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>La Belle Année : merci</title><meta name="robots" content="noindex">
<style>{FONTS}
{(B/'landing.css').read_text()}
.mc{{max-width:640px;margin:0 auto;padding:70px 22px}}.mc h1{{font:900 clamp(40px,7vw,64px)/1 Fraunces,serif;letter-spacing:-.02em;margin:0 0 16px}}.mc h1 i{{color:#D9622B;font-style:normal}}
.mc p{{font-size:18px;color:#5a4a3c}}.mc .box{{background:#fff;border:1.5px solid #3B2A1C;border-radius:16px;padding:20px 22px;margin:26px 0;box-shadow:5px 5px 0 #E8A82A}}.mc .box a{{margin:10px 10px 0 0}}.mc small{{color:#7a6a5a}}</style></head>
<body class="lp"><header class="nav"><div class="in"><a class="logo" href="/"><svg class="lgs" viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="lbea"><rect width="100" height="100" rx="13"/></clipPath></defs><g clip-path="url(#lbea)"><rect width="100" height="100" fill="#F5ECD9"/><g fill="none" stroke="#1E4F5C" stroke-width="6.2"><circle cx="50" cy="56" r="24"/><circle cx="50" cy="56" r="35"/><circle cx="50" cy="56" r="46"/><circle cx="50" cy="56" r="57"/><circle cx="50" cy="56" r="68"/></g><g fill="none" stroke-width="1.7"><circle cx="50" cy="56" r="29.5" stroke="#C9573A"/><circle cx="50" cy="56" r="40.5" stroke="#E2A93A"/><circle cx="50" cy="56" r="51.5" stroke="#C9573A"/></g><circle cx="50" cy="56" r="17" fill="#E2A93A"/><circle cx="50" cy="56" r="9.5" fill="#C9573A"/><circle cx="0" cy="100" r="50" fill="#F5ECD9"/><circle cx="100" cy="100" r="50" fill="#F5ECD9"/><g fill="none" stroke="#1E4F5C" stroke-width="6.2"><circle cx="0" cy="100" r="13"/><circle cx="0" cy="100" r="24"/><circle cx="0" cy="100" r="35"/><circle cx="0" cy="100" r="46"/></g><g fill="none" stroke="#1E4F5C" stroke-width="6.2"><circle cx="100" cy="100" r="13"/><circle cx="100" cy="100" r="24"/><circle cx="100" cy="100" r="35"/><circle cx="100" cy="100" r="46"/></g><g fill="none" stroke-width="1.7"><circle cx="0" cy="100" r="18.5" stroke="#C9573A"/><circle cx="0" cy="100" r="29.5" stroke="#E2A93A"/><circle cx="0" cy="100" r="40.5" stroke="#C9573A"/></g><g fill="none" stroke-width="1.7"><circle cx="100" cy="100" r="18.5" stroke="#C9573A"/><circle cx="100" cy="100" r="29.5" stroke="#E2A93A"/><circle cx="100" cy="100" r="40.5" stroke="#C9573A"/></g></g></svg>La Belle Année<i>.</i></a></div></header>
<main class="mc"><h1>Merci<i>.</i></h1><p id="l1">Ton paiement est en cours de confirmation.</p><div class="box" id="box" aria-live="polite">Un instant, ta planche se fabrique…</div><small id="ref"></small></main>
<script>
const q = new URLSearchParams(location.search), c = q.get('c'), k = q.get('k'), $ = s => document.querySelector(s);
let n = 0;
async function voir() {{
  n++;
  try {{
    const d = await (await fetch(`/api/etat?c=${{encodeURIComponent(c)}}&k=${{encodeURIComponent(k)}}`)).json();
    $('#ref').textContent = d.ref ? 'Référence de commande : ' + d.ref + '. Garde cette page en favori pour retrouver ta commande.' : '';
    if (d.statut === 'prete') {{ $('#l1').textContent = 'Ton fichier est prêt.'; $('#box').innerHTML = 'À imprimer à 100 %, sans mise à l’échelle.<br>' + Array.from({{ length: d.fichiers }}, (_, i) => `<a class="cta" href="/api/etat?c=${{encodeURIComponent(c)}}&k=${{encodeURIComponent(k)}}&f=${{i + 1}}">Télécharger le PDF${{d.fichiers > 1 ? ' ' + (i + 1) : ''}}</a>`).join(''); return; }}
    if (d.statut === 'a_imprimer' || d.statut === 'chez_imprimeur') {{ $('#l1').textContent = 'Ta commande est enregistrée.'; $('#box').textContent = 'Ta planche part à l’impression. Elle est expédiée directement à l’adresse indiquée.'; return; }}
    if (d.statut === 'erreur') {{ $('#l1').textContent = 'Ton paiement est bien reçu.'; $('#box').textContent = 'La fabrication de ta planche a rencontré un souci. Nous la relançons à la main et revenons vers toi par courriel.'; return; }}
    if (d.statut === 'inconnue') {{ $('#l1').textContent = 'Commande introuvable.'; $('#box').textContent = 'Vérifie le lien reçu après le paiement.'; return; }}
  }} catch (e) {{}}
  if (n < 60) setTimeout(voir, 3000); else $('#box').textContent = 'C’est plus long que prévu. Recharge cette page dans quelques minutes.';
}}
c && k ? voir() : ($('#l1').textContent = 'Commande introuvable.', $('#box').textContent = 'Vérifie le lien reçu après le paiement.');
</script></body></html>
"""
(B/'public'/'merci').mkdir(exist_ok=True)
(B/'public'/'merci'/'index.html').write_text(merci)
print(len(html)//1024, 'KB')

# page où les proches écrivent leur mot (lien d'invitation)
(B/'public'/'mot').mkdir(exist_ok=True)
(B/'public'/'mot'/'index.html').write_text((B/'mot.html').read_text().replace('/*FONTS*/', FONTS).replace('/*CSS*/', (B/'landing.css').read_text() + '.logo .lgs{width:30px;height:30px;vertical-align:-8px;margin-right:10px}'))
