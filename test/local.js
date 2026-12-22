// Essai local de bout en bout, services externes simulés (Supabase, Stripe, Gelato), rendu PDF réel.
// CHROME_PATH=/usr/bin/google-chrome node test/local.js
import crypto from 'node:crypto';
import fs from 'node:fs';
import assert from 'node:assert/strict';

Object.assign(process.env, { SUPABASE_URL: 'https://sb.test', SUPABASE_SECRET_KEY: 'sk', STRIPE_SECRET_KEY: 'sk_test_x', STRIPE_WEBHOOK_SECRET: 'whsec_x', GELATO_API_KEY: 'g', GELATO_UID_PORTRAIT: 'uid-portrait', GELATO_UID_PAYSAGE: 'uid-paysage', GELATO_UID_RV_A4: 'uid-rv-a4', GELATO_UID_RV_A3: 'uid-rv-a3', SITE_URL: 'https://site.test' });
process.env.CHROME_PATH ||= '/usr/bin/google-chrome';

// fiches d'année telles que la base les sert, avec une marque pour prouver que le PDF vient bien de la base
const moteur = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8').split('// ===================== interface')[0];
const FICHES = JSON.parse(JSON.stringify(new Function('window', 'location', moteur + ';return DATA')({}, { protocol: 'file:' })));
FICHES[2017].news.h = 'Titre venu de la base';
const lignes = new Map(), fichiers = new Map(), appels = [];
const rep = (o, status = 200) => new Response(typeof o === 'string' || o instanceof Uint8Array ? o : JSON.stringify(o), { status });
globalThis.fetch = async (url, o = {}) => {
  const u = new URL(url), m = o.method || 'GET'; appels.push(`${m} ${u.host}${u.pathname}`);
  if (u.host === 'sb.test' && u.pathname === '/rest/v1/lba_commandes') {
    if (m === 'POST') { const b = JSON.parse(o.body); lignes.set(b.id, { statut: 'attente', fichiers: [], ...b }); return rep('', 201); }
    const id = u.searchParams.get('id').slice(3), l = lignes.get(id), st = u.searchParams.get('statut');
    if (m === 'GET') return rep(l ? [l] : []);
    if (m === 'PATCH') { if (!l || (st && l.statut !== st.slice(3))) return rep([]); Object.assign(l, JSON.parse(o.body)); return rep([l]); }
  }
  if (u.host === 'sb.test' && u.pathname === '/rest/v1/lba_annees') { const y = u.searchParams.get('annee').slice(3); return rep(FICHES[y] ? [{ donnees: FICHES[y] }] : []); }
  if (u.host === 'sb.test' && u.pathname.startsWith('/storage/v1/object/sign/lba/')) return rep({ signedURL: '/object/sign/lba/' + u.pathname.slice(28) + '?token=t' });
  if (u.host === 'sb.test' && u.pathname.startsWith('/storage/v1/object/lba')) {
    const ch = u.pathname.slice(23);
    if (m === 'POST') { fichiers.set(ch, Buffer.from(o.body)); return rep({}); }
    if (m === 'GET') return fichiers.has(ch) ? rep(fichiers.get(ch)) : rep('', 404);
    if (m === 'DELETE') { for (const p of JSON.parse(o.body).prefixes) fichiers.delete(p); return rep([]); }
  }
  if (u.host === 'api.stripe.com') { const p = Object.fromEntries(new URLSearchParams(o.body)); globalThis.SESSION = p; return rep({ id: 'cs_test_1', url: 'https://checkout.stripe.test/c/1' }); }
  if (u.host === 'order.gelatoapis.com') { globalThis.GELATO = JSON.parse(o.body); return rep({ id: 'gelato-1' }); }
  throw new Error('appel inattendu : ' + url);
};

const { GET, POST } = await import('../api/commande.js');
const hook = await import('../api/stripe.js');
const etat = await import('../api/etat.js');
const { rendre } = await import('../api/_lib.js');

// 1. offre
const offre = await (await GET()).json(); assert.equal(offre.ouvert, true); assert.equal(offre.prix.planche, 2990); assert.equal(offre.prix.diptyque, undefined);

// 2. composition et photo d'essai, fabriquées dans le navigateur à partir de l'exemple fictif
const jpeg = 'data:image/jpeg;base64,' + fs.readFileSync(new URL('./photo.jpg', import.meta.url)).toString('base64');
const P = JSON.parse(fs.readFileSync(new URL('./camille.json', import.meta.url), 'utf8'));
const envoyer = body => POST(new Request('https://site.test/api/commande', { method: 'POST', body: JSON.stringify(body) }));
assert.equal((await envoyer({ produit: 'coin', tpl: 'monde', composition: P })).status, 400);
assert.equal((await envoyer({ produit: 'planche', tpl: 'monde', composition: { ...P, annee: 1999 } })).status, 400);
assert.equal((await envoyer({ produit: 'planche', tpl: 'monde', composition: P, photos: { x9: jpeg } })).status, 400);

async function parcours(produit, tpl, photos) {
  const r = await envoyer({ produit, tpl, composition: P, photos }); assert.equal(r.status, 200); assert.ok((await r.json()).url);
  const [id, c] = [...lignes].at(-1);
  assert.equal(SESSION['line_items[0][price_data][unit_amount]'], String(offre.prix[produit]));
  assert.equal(fichiers.size >= Object.keys(photos).length, true);
  const ev = JSON.stringify({ type: 'checkout.session.completed', data: { object: { client_reference_id: id, payment_status: 'paid', payment_intent: 'pi_1', customer_details: { email: 'client@exemple.fr', phone: '+33600000000' }, collected_information: { shipping_details: { name: 'Camille Martin', address: { line1: '1 rue des Lilas', city: 'Nantes', postal_code: '44000', country: 'FR' } } } } } });
  const t = Math.floor(Date.now() / 1000), sig = `t=${t},v1=${crypto.createHmac('sha256', 'whsec_x').update(`${t}.${ev}`).digest('hex')}`;
  const envoi = s => hook.POST(new Request('https://site.test/api/stripe', { method: 'POST', body: ev, headers: { 'stripe-signature': s } }));
  assert.equal((await envoi('t=1,v1=00')).status, 400);
  assert.equal((await envoi(sig)).status, 200);
  for (let i = 0; i < 120 && c.statut === 'payee'; i++) await new Promise(r => setTimeout(r, 500));
  assert.equal((await envoi(sig)).status, 200); // rejoué : ne refabrique rien
  return [id, c];
}

let [id, c] = await parcours('planche', 'histoire', { 0: jpeg, t0: jpeg });
assert.equal(c.statut, 'chez_imprimeur', c.erreur); assert.equal(c.fichiers.length, 1); assert.deepEqual(c.planches, ['monde+histoire@a4']); assert.ok(c.photos_supprimees_le);
assert.equal([...fichiers.keys()].filter(k => k.startsWith('photos/')).length, 0, 'photos supprimées');
assert.equal(GELATO.orderType, 'draft'); assert.equal(GELATO.items.length, 1); assert.equal(GELATO.items[0].productUid, 'uid-rv-a4'); assert.equal(GELATO.shippingAddress.lastName, 'Martin');
assert.equal(SESSION['shipping_options[0][shipping_rate_data][fixed_amount][amount]'], '490');
const pdf = fichiers.get(c.fichiers[0]); assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
fs.mkdirSync('/tmp/lba', { recursive: true }); fs.writeFileSync('/tmp/lba/commande-recto-verso.pdf', pdf);
let e = await (await etat.GET(new Request(`https://site.test/api/etat?c=${id}&k=${c.jeton}`))).json(); assert.equal(e.statut, 'chez_imprimeur'); assert.equal(e.fichiers, 0);
assert.equal((await etat.GET(new Request(`https://site.test/api/etat?c=${id}&k=faux`))).status, 404);

[id, c] = await parcours('fichier', 'coinL', {});
assert.equal(c.statut, 'prete', c.erreur); assert.equal(SESSION.shipping_address_collection, undefined);
const dl = await etat.GET(new Request(`https://site.test/api/etat?c=${id}&k=${c.jeton}&f=1`)); assert.equal(dl.status, 302); assert.ok(dl.headers.get('location').includes('/storage/v1/object/sign/lba/pdf/'));

// 3. session expirée : photos supprimées, commande annulée
await envoyer({ produit: 'planche', tpl: 'histoire', composition: P, photos: { 1: jpeg } }); [id, c] = [...lignes].at(-1);
const ev = JSON.stringify({ type: 'checkout.session.expired', data: { object: { client_reference_id: id } } }), t = Math.floor(Date.now() / 1000);
await hook.POST(new Request('https://site.test/api/stripe', { method: 'POST', body: ev, headers: { 'stripe-signature': `t=${t},v1=${crypto.createHmac('sha256', 'whsec_x').update(`${t}.${ev}`).digest('hex')}` } }));
assert.equal(c.statut, 'annulee'); assert.equal([...fichiers.keys()].filter(k => k.startsWith('photos/')).length, 0);

// 4. fichiers de démonstration avec et sans fond perdu
const r = await envoyer({ produit: 'planche', tpl: 'monde', format: 'a3', composition: P }); assert.equal(r.status, 200); assert.equal(SESSION['line_items[0][price_data][unit_amount]'], '3990'); assert.deepEqual([...lignes].at(-1)[1].planches, ['monde+histoire@a3']);
const demo = await rendre([{ demo: 'camille', tpl: ['monde', 'histoire'], fmt: 'a4', fp: 0 }, { demo: 'helene', tpl: ['monde', 'histoire'], fmt: 'a4', fp: 3 }, { demo: 'camille', tpl: ['monde', 'histoire'], fmt: 'a3', fp: 3 }, { demo: 'camille', tpl: 'coinL', fp: 0 }]);
demo.forEach((b, i) => fs.writeFileSync(`/tmp/lba/demo-${i}.pdf`, b));
console.log('tout passe ·', appels.length, 'appels simulés');
