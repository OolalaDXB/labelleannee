// État d'une commande pour la page de remerciement ; avec f=1, redirige vers le PDF (lien valable 10 minutes).
import { depot, json, lire, ouvert } from './_lib.js';

export async function GET(request) {
  const q = new URL(request.url).searchParams, id = q.get('c') || '', k = q.get('k') || '';
  if (!ouvert() || !/^[0-9a-f-]{36}$/.test(id)) return json({ statut: 'inconnue' }, 404);
  const c = await lire(id);
  if (!c || c.jeton !== k) return json({ statut: 'inconnue' }, 404);
  const f = Number(q.get('f'));
  if (f) {
    if (c.produit !== 'fichier' || c.statut !== 'prete' || !c.fichiers[f - 1]) return json({ statut: c.statut }, 404);
    return new Response(null, { status: 302, headers: { location: await depot.signer(c.fichiers[f - 1], 600), 'cache-control': 'no-store' } });
  }
  return json({ statut: c.statut, ref: id.slice(0, 8), fichiers: c.produit === 'fichier' ? c.fichiers.length : 0 });
}
