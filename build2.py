import re, pathlib
B = pathlib.Path(__file__).resolve().parent
built = (B/'out'/'index.html').read_text()          # contient déjà polices + CSS des planches
css = re.search(r'<style>(.*?)</style>', built, re.S).group(1)
css = re.sub(r'@page\{[^}]*\}\s*@media print\{.*?\}\}', '', css, flags=re.S)
defs = re.search(r'<svg width="0" height="0".*?</defs></svg>', built, re.S).group(0).replace('<svg width="0"', '<svg id="defs" width="0"', 1)
import os
FAM = os.environ.get('FAMILLE') == '1'
JS = (B/'app.js').read_text()
if FAM:
    JS = JS.replace('// ===================== interface', (B/'presets-famille.js').read_text() + '\n// ===================== interface')
FAMBTN = '<button class="btn" data-preset="raphael">Raphaël 2017</button><button class="btn" data-preset="mickael">Mickaël 1976</button>' if FAM else ''
html = f'''<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>La Belle Année : l'atelier</title>
<meta name="robots" content="noindex">
<meta name="claude:search" content="Atelier de création d'un almanach personnalisé autour de l'année de naissance. On saisit un prénom, une date, la famille, des photos et des messages, et la planche illustrée se compose en direct, prête à imprimer. Quatre gabarits : le monde, la petite histoire, et une édition petit coin en paysage ou en portrait. Générateur d'affiche année de naissance, configurateur de cadeau personnalisé.">
<style>{css}
{(B/'app.css').read_text()}</style>
<style id="pg"></style>
</head>
<body>
{defs}
<div class="app">
  <aside class="side">
    <h1><a href="/" style="color:inherit;text-decoration:none"><svg class="lgs" viewBox="0 0 48 48" aria-hidden="true"><defs><clipPath id="lbas"><rect x="2" y="2" width="44" height="44" rx="10"/></clipPath></defs><g clip-path="url(#lbas)"><rect width="48" height="48" fill="#3B2A1C"/><g fill="none" stroke-width="3.4"><circle cx="24" cy="41" r="32" stroke="#E8A82A"/><circle cx="24" cy="41" r="26" stroke="#FBF8F1"/><circle cx="24" cy="41" r="20" stroke="#3FA796"/><circle cx="24" cy="41" r="7.5" stroke="#FBF8F1"/></g><circle cx="25.52" cy="27.08" r="3.5" fill="#D9622B"/><rect y="41" width="48" height="7" fill="#3B2A1C"/></g></svg>La Belle Année</a></h1>
    <p class="hint" style="margin:0 0 6px;text-transform:uppercase;letter-spacing:.14em;font-family:'DM Mono',monospace">L'atelier</p>
    <p class="lead">Remplis, la planche se compose en direct. Rien n'est inventé : un champ vide laisse un emplacement visible.</p>
    <div class="btns"><button class="btn" data-preset="camille">Exemple 2017</button><button class="btn" data-preset="helene">Exemple 1976</button>{FAMBTN}<button class="btn" data-preset="vide">Tout vider</button></div>
    <form id="form" onsubmit="return false"></form>
  </aside>
  <main class="main">
    <div class="steps"><b>1 · Composer</b><span>→ 2 · Relire (bon à tirer)</span><span>→ 3 · Commander</span></div>
    <div class="top"><div id="tabs" class="btns" style="margin:0"></div><span class="sp"></span><button class="btn go" id="save" hidden>Enregistrer le fichier imprimable</button><button class="btn go" id="print" hidden>Imprimer ou enregistrer en PDF</button></div>
    <div class="status" id="status" style="margin-bottom:10px"></div>
    <div class="cmd" id="brouillon" hidden><button class="btn" id="b-sauver">Enregistrer mon brouillon</button><button class="btn" id="b-lien" hidden>Copier le lien de mon brouillon</button><span id="b-info" style="flex-basis:100%;color:#6b5a4a;font-size:13px"></span></div>
    <div class="cmd" id="cmd" hidden><select id="produit" aria-label="Format"></select><label><input type="checkbox" id="bat"> J'ai relu ma planche, c'est mon bon à tirer</label><button class="btn go" id="commander" disabled>Commander</button><span id="cmdinfo"></span></div>
    <div class="wrap"><div id="out"></div></div>
  </main>
</div>
<script>
{JS}
</script>
</body>
</html>
'''
dest = B/('prive' if FAM else 'public')/'atelier'
dest.mkdir(parents=True, exist_ok=True)
(dest/'index.html').write_text(html)
print(len(html)//1024, 'KB')
