// Webhook Stripe : paiement confirmé (fabrication) ou session expirée (suppression des photos).
import { waitUntil } from '@vercel/functions';
import { cheminPhoto, depot, json, lire, maj, signatureValide, traiter } from './_lib.js';

export async function POST(request) {
  const brut = await request.text();
  if (!process.env.STRIPE_WEBHOOK_SECRET || !signatureValide(brut, request.headers.get('stripe-signature'))) return json({ message: 'signature refusée' }, 400);
  const ev = JSON.parse(brut), s = ev.data?.object || {}, id = s.client_reference_id || s.metadata?.commande;
  if (!id || !/^[0-9a-f-]{36}$/.test(id)) return json({ recu: true });

  if ((ev.type === 'checkout.session.completed' || ev.type === 'checkout.session.async_payment_succeeded') && s.payment_status === 'paid') {
    const liv = s.collected_information?.shipping_details || s.shipping_details || null;
    // la transition attente -> payee ne réussit qu'une fois : un webhook rejoué ne refabrique rien
    const lignes = await maj(id, { statut: 'payee', payee_le: new Date().toISOString(), email: s.customer_details?.email || null, stripe_paiement: s.payment_intent || null, livraison: liv ? { ...liv, phone: s.customer_details?.phone || null } : null }, '&statut=eq.attente');
    if (lignes.length) waitUntil(traiter(id).catch(e => console.error('fabrication', id, e.message)));
  } else if (ev.type === 'checkout.session.expired') {
    const c = await lire(id);
    if (c && c.statut === 'attente') {
      await depot.oter(c.photos.map(k => cheminPhoto(id, k)));
      await maj(id, { statut: 'annulee', photos: [], photos_supprimees_le: new Date().toISOString() }, '&statut=eq.attente');
    }
  }
  return json({ recu: true });
}
