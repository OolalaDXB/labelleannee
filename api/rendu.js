// PDF de démonstration (exemples fictifs uniquement), pour juger un fichier d'impression : /api/rendu?demo=camille&tpl=monde&fp=3
import { DEMOS, FP, TPLS, rendre } from './_lib.js';

export async function GET(request) {
  const q = new URL(request.url).searchParams, demo = q.get('demo') || 'camille', tpl = q.get('tpl') || 'monde', fp = q.get('fp') === '0' ? 0 : FP;
  if (!DEMOS.includes(demo) || !TPLS.includes(tpl)) return new Response('Exemple inconnu.', { status: 404 });
  try {
    const [pdf] = await rendre([{ demo, tpl, fp }]);
    return new Response(pdf, { headers: { 'content-type': 'application/pdf', 'content-disposition': `inline; filename="la-belle-annee-${demo}-${tpl}.pdf"`, 'cache-control': 'public, s-maxage=604800, max-age=3600' } });
  } catch (e) {
    console.error('rendu', e.message);
    return new Response('Le rendu a échoué.', { status: 500 });
  }
}
