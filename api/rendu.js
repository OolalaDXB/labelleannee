// PDF de démonstration (exemples fictifs uniquement), pour juger un fichier d'impression : /api/rendu?demo=camille&tpl=recto-verso&fmt=a4&fp=3
import { DEMOS, FP, TPLS, fiche, rendre } from './_lib.js';

export async function GET(request) {
  const q = new URL(request.url).searchParams, demo = q.get('demo') || 'camille', tpl = q.get('tpl') || 'monde', fp = q.get('fp') === '0' ? 0 : FP;
  if (!DEMOS[demo] || !(TPLS.includes(tpl) || tpl === 'recto-verso')) return new Response('Exemple inconnu.', { status: 404 });
  try {
    const donnees = await fiche(DEMOS[demo]).catch(() => null) || undefined; // base injoignable : fiches de secours
    const rv = tpl === 'recto-verso', fmt = q.get('fmt') === 'a3' ? 'a3' : 'a4';
    const [pdf] = await rendre([{ demo, tpl: rv ? ['monde', 'histoire'] : tpl, fmt, fp, donnees }]);
    return new Response(pdf, { headers: { 'content-type': 'application/pdf', 'content-disposition': `inline; filename="la-belle-annee-${demo}-${tpl}.pdf"`, 'cache-control': 'public, s-maxage=604800, max-age=3600' } });
  } catch (e) {
    console.error('rendu', e.message);
    return new Response('Le rendu a échoué.', { status: 500 });
  }
}
