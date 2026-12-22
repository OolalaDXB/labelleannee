import re, pathlib
B = pathlib.Path(__file__).resolve().parent
built = (B/'out'/'index.html').read_text()          # contient déjà polices + CSS des planches
css = re.search(r'<style>(.*?)</style>', built, re.S).group(1)
css = re.sub(r'@page\{[^}]*\}\s*@media print\{.*?\}\}', '', css, flags=re.S)
defs = re.search(r'<svg width="0" height="0".*?</defs></svg>', built, re.S).group(0).replace('<svg width="0"', '<svg id="defs" width="0"', 1)
import os
FAM = os.environ.get('FAMILLE') == '1'
JS = (B/'app.js').read_text()
QRLIB = (B/'node_modules'/'qrcode-generator'/'dist'/'qrcode.js').read_text().split('(function (factory)')[0]  # bibliothèque QR, sans son enrobage de module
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
    <h1><a href="/" style="color:inherit;text-decoration:none"><svg class="lgs" viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="lbea"><rect width="100" height="100" rx="13"/></clipPath></defs><g clip-path="url(#lbea)"><rect width="100" height="100" fill="#F5ECD9"/><g fill="none" stroke="#1E4F5C" stroke-width="6.2"><circle cx="50" cy="56" r="24"/><circle cx="50" cy="56" r="35"/><circle cx="50" cy="56" r="46"/><circle cx="50" cy="56" r="57"/><circle cx="50" cy="56" r="68"/></g><g fill="none" stroke-width="1.7"><circle cx="50" cy="56" r="29.5" stroke="#C9573A"/><circle cx="50" cy="56" r="40.5" stroke="#E2A93A"/><circle cx="50" cy="56" r="51.5" stroke="#C9573A"/></g><circle cx="50" cy="56" r="17" fill="#E2A93A"/><circle cx="50" cy="56" r="9.5" fill="#C9573A"/><circle cx="0" cy="100" r="50" fill="#F5ECD9"/><circle cx="100" cy="100" r="50" fill="#F5ECD9"/><g fill="none" stroke="#1E4F5C" stroke-width="6.2"><circle cx="0" cy="100" r="13"/><circle cx="0" cy="100" r="24"/><circle cx="0" cy="100" r="35"/><circle cx="0" cy="100" r="46"/></g><g fill="none" stroke="#1E4F5C" stroke-width="6.2"><circle cx="100" cy="100" r="13"/><circle cx="100" cy="100" r="24"/><circle cx="100" cy="100" r="35"/><circle cx="100" cy="100" r="46"/></g><g fill="none" stroke-width="1.7"><circle cx="0" cy="100" r="18.5" stroke="#C9573A"/><circle cx="0" cy="100" r="29.5" stroke="#E2A93A"/><circle cx="0" cy="100" r="40.5" stroke="#C9573A"/></g><g fill="none" stroke-width="1.7"><circle cx="100" cy="100" r="18.5" stroke="#C9573A"/><circle cx="100" cy="100" r="29.5" stroke="#E2A93A"/><circle cx="100" cy="100" r="40.5" stroke="#C9573A"/></g></g></svg>La Belle Année</a></h1>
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
{QRLIB}
</script>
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
