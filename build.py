import base64, re, random, pathlib, sys
B = pathlib.Path(__file__).resolve().parent
def face(family, path, weight, extra=''):
    d = base64.b64encode((B/'node_modules'/path).read_bytes()).decode()
    return f"@font-face{{font-family:'{family}';font-style:normal;font-weight:{weight};font-display:swap;{extra}src:url(data:font/woff2;base64,{d}) format('woff2')}}"
fonts = '\n'.join([
    face('Fraunces', '@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2', '100 900'),
    face('Outfit', '@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2', '100 900'),
    face('Caveat', '@fontsource-variable/caveat/files/caveat-latin-wght-normal.woff2', '400 700'),
    face('DM Mono', '@fontsource/dm-mono/files/dm-mono-latin-400-normal.woff2', '400'),
    face('DM Mono', '@fontsource/dm-mono/files/dm-mono-latin-500-normal.woff2', '500'),
])
html = (B/'src_head.html').read_text() + (B/'src_body.html').read_text()
html = html.replace('/*FONTS*/', fonts)
html = re.sub(r'\{\{u:([\w-]+)\}\}', r'<svg viewBox="0 0 100 100"><use href="#\1"/></svg>', html)
def dots(m):
    a, n = int(m.group(1)), int(m.group(2))
    return '<i></i>'*a + '<i class="n"></i>'*n
html = re.sub(r'\{\{DOTS (\d+) (\d+)\}\}', dots, html)
def bag(m):
    n = int(m.group(1))
    return ''.join(f'<rect x="{2+i*19.6:.1f}" y="2" width="16" height="10" rx="5"/><path d="M{6+i*19.6:.1f} 5 l2 4 M{10+i*19.6:.1f} 5 l2 4" fill="none"/>' for i in range(n))
html = re.sub(r'\{\{BAG (\d+)\}\}', bag, html)
def qr(m):
    rnd = random.Random(1976); n = 21; out = []
    def finder(x, y): return 0 <= x < 7 and 0 <= y < 7
    for y in range(n):
        for x in range(n):
            f = None
            for ox, oy in ((0,0),(n-7,0),(0,n-7)):
                if finder(x-ox, y-oy):
                    dx, dy = x-ox, y-oy
                    f = (dx in (0,6) or dy in (0,6)) or (2 <= dx <= 4 and 2 <= dy <= 4)
            on = f if f is not None else rnd.random() < .48
            if on: out.append(f'<rect x="{x}" y="{y}" width="1.02" height="1.02"/>')
    return f'<svg viewBox="0 0 {n} {n}" width="100%" height="100%" fill="currentColor">' + ''.join(out) + '</svg>'
html = re.sub(r'\{\{QR\}\}', qr, html)
(B/'out').mkdir(exist_ok=True)
(B/'out'/'index.html').write_text(html)
print(len(html)//1024, 'KB', 'left macros:', re.findall(r'\{\{[^}]*\}\}', html)[:5])
