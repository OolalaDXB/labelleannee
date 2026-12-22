import re, pathlib
B = pathlib.Path(__file__).resolve().parent
built = (B/'out'/'index.html').read_text()          # contient déjà polices + CSS des planches
css = re.search(r'<style>(.*?)</style>', built, re.S).group(1)
css = re.sub(r'@page\{[^}]*\}\s*@media print\{.*?\}\}', '', css, flags=re.S)
defs = re.search(r'<svg width="0" height="0".*?</defs></svg>', built, re.S).group(0).replace('<svg width="0"', '<svg id="defs" width="0"', 1)
html = f'''<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>La Belle Année : l'atelier</title>
<meta name="claude:search" content="Atelier de création d'un almanach personnalisé autour de l'année de naissance. On saisit un prénom, une date, la famille, des photos et des messages, et la planche illustrée se compose en direct, prête à imprimer. Quatre gabarits : le monde, la petite histoire, et une édition petit coin en paysage ou en portrait. Générateur d'affiche année de naissance, configurateur de cadeau personnalisé.">
<style>{css}
{(B/'app.css').read_text()}</style>
<style id="pg"></style>
</head>
<body>
{defs}
<div class="app">
  <aside class="side">
    <h1>La Belle Année</h1>
    <p class="hint" style="margin:0 0 6px;text-transform:uppercase;letter-spacing:.14em;font-family:'DM Mono',monospace">L'atelier</p>
    <p class="lead">Remplis, la planche se compose en direct. Rien n'est inventé : un champ vide laisse un emplacement visible.</p>
    <div class="btns"><button class="btn" data-preset="raphael">Exemple Raphaël 2017</button><button class="btn" data-preset="mickael">Exemple Mickaël 1976</button><button class="btn" data-preset="vide">Tout vider</button></div>
    <form id="form" onsubmit="return false"></form>
  </aside>
  <main class="main">
    <div class="steps"><b>1 · Composer</b><span>→ 2 · Relire (bon à tirer)</span><span>→ 3 · Payer : à brancher sur Stripe</span><span>→ 4 · Imprimer : à brancher sur l'imprimeur</span></div>
    <div class="top"><div id="tabs" class="btns" style="margin:0"></div><span class="sp"></span><button class="btn go" id="save" hidden>Enregistrer le fichier imprimable</button><button class="btn go" id="print" hidden>Imprimer ou enregistrer en PDF</button></div>
    <div class="status" id="status" style="margin-bottom:10px"></div>
    <div class="wrap"><div id="out"></div></div>
  </main>
</div>
<script>
{(B/'app.js').read_text()}
</script>
</body>
</html>
'''
(B/'site').mkdir(exist_ok=True)
(B/'site'/'index.html').write_text(html)
print(len(html)//1024, 'KB')
