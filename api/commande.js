// GET : l'offre (prix, port, commandes ouvertes ou non). POST : crée la commande et la session de paiement.
import crypto from 'node:crypto';
import { FORMATS, PAYS, PORT, PRODUITS, cheminPhoto, depot, fiche, json, maj, origine, ouvert, planches, prixDe, stripe, table } from './_lib.js';

export function GET() {
  return json({ ouvert: ouvert(), port: PORT, pays: PAYS, prix: { ...Object.fromEntries(Object.entries(PRODUITS).map(([k, p]) => [k, p.prix])), plancheA3: PRODUITS.planche.prixA3 } });
}

const refus = (message, status = 400) => json({ message }, status);
const tableau = (x, n) => Array.isArray(x) && x.length === n && x.every(e => e && typeof e === 'object');

export async function POST(request) {
  if (!ouvert()) return json({ ouvert: false, message: 'Les commandes ouvrent bientôt.' }, 503);
  const brut = await request.text();
  if (brut.length > 4_300_000) return refus('Tes photos sont trop lourdes. Retire-en une ou choisis-en de plus légères.', 413);
  let d; try { d = JSON.parse(brut); } catch { return refus('Commande illisible.'); }
  const P = d.composition, pr = PRODUITS[d.produit], format = FORMATS.includes(d.format) ? d.format : 'a4', pl = pr && planches(d.produit, d.tpl, format), prix = pr && prixDe(d.produit, format);
  if (!pl) return refus('Ce format ne correspond pas à la planche affichée.');
  if (!P || typeof P !== 'object' || !Number.isInteger(P.annee) || !tableau(P.tribu, 4) || !tableau(P.messages, 3) || !Array.isArray(P.caps) || P.caps.length !== 3 || JSON.stringify(P).length > 40_000) return refus('Cette planche ne peut pas être commandée en l\'état.');
  if (!String(P.prenom || '').trim()) return refus('Il manque le prénom.');
  try { if (!await fiche(P.annee)) return refus('Cette année n\'est pas encore ouverte.'); } catch { return refus('La commande n\'a pas pu être créée. Réessaie dans un instant.', 502); }
  const photos = Object.entries(d.photos || {});
  if (photos.length > 7 || photos.some(([k, v]) => !/^t?[0-3]$/.test(k) || typeof v !== 'string' || !v.startsWith('data:image/jpeg;base64,'))) return refus('Une photo n\'a pas pu être lue.');

  const id = crypto.randomUUID(), jeton = crypto.randomBytes(24).toString('hex'), port = pr.imprime ? PORT : 0;
  const chemins = photos.map(([k]) => cheminPhoto(id, k));
  try {
    for (const [k, v] of photos) await depot.mettre(cheminPhoto(id, k), Buffer.from(v.slice(23), 'base64'), 'image/jpeg');
    await table('lba_commandes', { method: 'POST', retour: false, body: { id, jeton, produit: d.produit, planches: pl, montant: prix, port, composition: P, photos: photos.map(([k]) => k) } });
    const base = origine(request);
    const s = await stripe('checkout/sessions', {
      mode: 'payment', locale: 'fr', client_reference_id: id, metadata: { commande: id },
      expires_at: Math.floor(Date.now() / 1000) + 2 * 3600, // panier abandonné : photos supprimées au bout de 2 h
      line_items: [{ quantity: 1, price_data: { currency: 'eur', unit_amount: prix, product_data: { name: pl[0].includes('@') ? `${pr.nom} ${format.toUpperCase()}` : pr.nom, description: `Pour ${String(P.prenom).slice(0, 60)}, ${P.annee}` } } }],
      ...(pr.imprime ? {
        shipping_address_collection: { allowed_countries: PAYS }, phone_number_collection: { enabled: true },
        shipping_options: [{ shipping_rate_data: { type: 'fixed_amount', display_name: 'Livraison', fixed_amount: { amount: port, currency: 'eur' } } }],
      } : {}),
      success_url: `${base}/merci/?c=${id}&k=${jeton}`, cancel_url: `${base}/atelier/`,
    });
    await maj(id, { stripe_session: s.id });
    return json({ url: s.url });
  } catch (e) {
    console.error('commande', id, e.message);
    await depot.oter(chemins).catch(() => {});
    await maj(id, { statut: 'annulee', erreur: String(e.message).slice(0, 500), photos: [] }).catch(() => {});
    return refus('La commande n\'a pas pu être créée. Réessaie dans un instant.', 502);
  }
}
