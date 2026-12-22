// La Belle Année : fonctions serveur partagées (Vercel, Node 22, sans SDK).
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const E = process.env;
const SB = (E.SUPABASE_URL || 'https://ffmvwzkvkzgdgejdtfyu.supabase.co').replace(/\/$/, '');
const SEAU = 'lba';

export const DEMOS = { camille: 2017, helene: 1976 }; // exemples fictifs de l'atelier et leur année
export const TPLS = ['monde', 'histoire', 'coinL', 'coinP'];
export const FP = 3;                           // fond perdu des fichiers envoyés à l'imprimeur, en mm
export const PRODUITS = {
  fichier:  { nom: 'La Belle Année, le fichier à imprimer', prix: 1290, imprime: false },
  planche:  { nom: 'La Belle Année, la planche recto verso', prix: 2990, prixA3: 3990, imprime: true }, // prix A3 provisoire, à valider
  coin:     { nom: 'La Belle Année, le petit coin', prix: 2990, imprime: true },
};
export const PORT = Number(E.PORT_CENTIMES ?? 490);
export const PAYS = (E.PAYS || 'FR,BE,LU,MC').split(',').map(s => s.trim()).filter(Boolean);
export const ouvert = () => Boolean(E.SUPABASE_SECRET_KEY && E.STRIPE_SECRET_KEY && E.STRIPE_WEBHOOK_SECRET);

export const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
export const origine = req => E.SITE_URL || new URL(req.url).origin;

// Quelles planches fabrique-t-on pour ce produit, vu depuis cet onglet de l'atelier ?
export const FORMATS = ['a4', 'a3'];
export const prixDe = (produit, format) => (format === 'a3' && PRODUITS[produit].prixA3) || PRODUITS[produit].prix;
export function planches(produit, tpl, format = 'a4') {
  const coin = tpl === 'coinL' || tpl === 'coinP';
  // Le monde et La petite histoire sont le recto et le verso d'une même planche : un seul PDF de deux pages (« monde+histoire »).
  if (produit === 'coin' && coin) return [tpl];
  if (produit === 'planche' && !coin) return [`monde+histoire@${format}`];
  if (produit === 'fichier') return [coin ? tpl : `monde+histoire@${format}`];
  return null;
}

// ---------- Supabase (REST, clé secrète côté serveur uniquement) ----------
// Fiche d'une année publiée (lecture publique, même clé que le navigateur) ; null si l'année n'est pas ouverte.
const CLE_PUBLIQUE = 'sb_publishable_PtGFveeino45ci6l30bSEw_TPu__oeg';
export async function fiche(annee) {
  if (!Number.isInteger(annee)) return null;
  const r = await fetch(`${SB}/rest/v1/lba_annees?select=donnees&publiee=is.true&annee=eq.${annee}`, { headers: { apikey: CLE_PUBLIQUE } });
  if (!r.ok) throw new Error(`base : ${r.status}`);
  return (await r.json())[0]?.donnees ?? null;
}
const cle = () => ({ apikey: E.SUPABASE_SECRET_KEY, authorization: `Bearer ${E.SUPABASE_SECRET_KEY}` });
async function ok(r, quoi) { if (!r.ok) throw new Error(`${quoi} : ${r.status} ${(await r.text()).slice(0, 200)}`); return r; }
export async function table(requete, { method = 'GET', body, retour = true } = {}) {
  const r = await ok(await fetch(`${SB}/rest/v1/${requete}`, { method, headers: { ...cle(), 'content-type': 'application/json', prefer: retour ? 'return=representation' : 'return=minimal' }, body: body ? JSON.stringify(body) : undefined }), 'base');
  return retour ? r.json() : null;
}
export const lire = async id => (await table(`lba_commandes?id=eq.${id}&select=*`))[0];
export const maj = (id, body, filtre = '') => table(`lba_commandes?id=eq.${id}${filtre}`, { method: 'PATCH', body });
export const depot = {
  mettre: async (chemin, octets, type) => { await ok(await fetch(`${SB}/storage/v1/object/${SEAU}/${chemin}`, { method: 'POST', headers: { ...cle(), 'content-type': type, 'x-upsert': 'true' }, body: octets }), 'dépôt'); },
  prendre: async chemin => Buffer.from(await (await ok(await fetch(`${SB}/storage/v1/object/${SEAU}/${chemin}`, { headers: cle() }), 'lecture')).arrayBuffer()),
  signer: async (chemin, secondes) => `${SB}/storage/v1${(await (await ok(await fetch(`${SB}/storage/v1/object/sign/${SEAU}/${chemin}`, { method: 'POST', headers: { ...cle(), 'content-type': 'application/json' }, body: JSON.stringify({ expiresIn: secondes }) }), 'signature')).json()).signedURL}`,
  oter: async chemins => { if (chemins.length) await ok(await fetch(`${SB}/storage/v1/object/${SEAU}`, { method: 'DELETE', headers: { ...cle(), 'content-type': 'application/json' }, body: JSON.stringify({ prefixes: chemins }) }), 'suppression'); },
};
export const cheminPhoto = (id, k) => `photos/${id}/${k}.jpg`;

// ---------- Stripe ----------
function aplatir(o, prefixe, out = []) {
  for (const [k, v] of Object.entries(o)) {
    const cl = prefixe ? `${prefixe}[${k}]` : k;
    if (v !== null && typeof v === 'object') aplatir(v, cl, out); else if (v !== undefined) out.push([cl, String(v)]);
  }
  return out;
}
export async function stripe(chemin, params) {
  const r = await fetch(`https://api.stripe.com/v1/${chemin}`, { method: 'POST', headers: { authorization: `Bearer ${E.STRIPE_SECRET_KEY}`, 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(aplatir(params)) });
  const d = await r.json();
  if (!r.ok) throw new Error(`paiement : ${d.error?.message || r.status}`);
  return d;
}
export function signatureValide(brut, entete, secret = E.STRIPE_WEBHOOK_SECRET, tolerance = 300) {
  const p = Object.fromEntries(String(entete || '').split(',').map(x => x.split('=')));
  if (!p.t || !p.v1 || Math.abs(Date.now() / 1000 - Number(p.t)) > tolerance) return false;
  const attendu = crypto.createHmac('sha256', secret).update(`${p.t}.${brut}`).digest('hex');
  return attendu.length === p.v1.length && crypto.timingSafeEqual(Buffer.from(attendu), Buffer.from(p.v1));
}

// ---------- Rendu PDF : la page de l'atelier, dans un navigateur sans réseau ----------
let PAGE_ATELIER;
async function navigateur() {
  const puppeteer = (await import('puppeteer-core')).default;
  if (E.CHROME_PATH) return puppeteer.launch({ executablePath: E.CHROME_PATH, args: ['--no-sandbox'], headless: true });
  const chromium = (await import('@sparticuz/chromium')).default;
  return puppeteer.launch({ args: chromium.args, executablePath: await chromium.executablePath(), headless: 'shell' });
}
// travaux : [{ P | demo, photos, tpl, fp, donnees }] ; renvoie un PDF (Buffer) par travail. Sans « donnees », la page utilise ses fiches de secours.
export async function rendre(travaux) {
  PAGE_ATELIER ??= fs.readFileSync(path.join(process.cwd(), 'public', 'atelier', 'index.html'), 'utf8');
  const nav = await navigateur();
  try {
    const page = await nav.newPage();
    await page.setRequestInterception(true);
    page.on('request', r => (r.url().startsWith('data:') || r.url().startsWith('about:') ? r.continue() : r.abort()));
    await page.setContent(PAGE_ATELIER, { waitUntil: 'load' });
    const pdfs = [];
    for (const t of travaux) {
      const d = await page.evaluate(x => window.rendu(x), t);
      pdfs.push(Buffer.from(await page.pdf({ width: `${d.w}mm`, height: `${d.h}mm`, printBackground: true, pageRanges: d.pages > 1 ? `1-${d.pages}` : '1' })));
    }
    return pdfs;
  } finally { await nav.close(); }
}

// ---------- Imprimeur (Gelato). Sans clé ou sans référence produit : la commande reste « à imprimer ». ----------
async function imprimeur(c, fichiers) {
  if (!E.GELATO_API_KEY) return null;
  const items = [];
  for (let i = 0; i < fichiers.length; i++) {
    const tpl = c.planches[i], paysage = tpl === 'coinL', coin = tpl.startsWith('coin');
    // recto verso : produit imprimé des deux côtés, fichier de deux pages
    const uid = tpl.includes('+') ? (tpl.endsWith('@a3') ? E.GELATO_UID_RV_A3 : E.GELATO_UID_RV_A4) : (coin && (paysage ? E.GELATO_UID_COIN_PAYSAGE : E.GELATO_UID_COIN_PORTRAIT)) || (paysage ? E.GELATO_UID_PAYSAGE : E.GELATO_UID_PORTRAIT);
    if (!uid) return null;
    items.push({ itemReferenceId: `${c.id}-${i + 1}`, productUid: uid, quantity: 1, files: [{ type: 'default', url: await depot.signer(fichiers[i], 7 * 86400) }] });
  }
  const l = c.livraison || {}, a = l.address || {}, [prenom, ...reste] = String(l.name || '').trim().split(/\s+/);
  const r = await fetch('https://order.gelatoapis.com/v4/orders', {
    method: 'POST', headers: { 'X-API-KEY': E.GELATO_API_KEY, 'content-type': 'application/json' },
    body: JSON.stringify({
      orderType: E.GELATO_MODE === 'order' ? 'order' : 'draft', // brouillon par défaut : validation à la main dans Gelato
      orderReferenceId: c.id, customerReferenceId: c.id, currency: 'EUR', items,
      shippingAddress: { firstName: prenom || '-', lastName: reste.join(' ') || prenom || '-', addressLine1: a.line1 || '', addressLine2: a.line2 || '', city: a.city || '', postCode: a.postal_code || '', state: a.state || '', country: a.country || '', email: c.email || '', phone: l.phone || '' },
    }),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.id) throw new Error(`imprimeur : ${r.status} ${JSON.stringify(d).slice(0, 200)}`);
  return d.id;
}

// ---------- Fabrication d'une commande payée ----------
export async function traiter(id) {
  const c = await lire(id);
  if (!c || c.statut !== 'payee') return;
  try {
    const photos = {};
    for (const k of c.photos) photos[k] = 'data:image/jpeg;base64,' + (await depot.prendre(cheminPhoto(id, k))).toString('base64');
    const imprime = PRODUITS[c.produit].imprime, donnees = await fiche(c.composition.annee);
    if (!donnees) throw new Error(`année ${c.composition.annee} non publiée`);
    const pdfs = await rendre(c.planches.map(pl => { const [tpl, fmt] = pl.split('@'); return { P: c.composition, photos, tpl: tpl.split('+'), fmt, fp: imprime ? FP : 0, donnees }; }));
    const fichiers = [];
    for (let i = 0; i < pdfs.length; i++) { const ch = `pdf/${id}/${i + 1}-${c.planches[i].replace(/[+@]/g, '-')}.pdf`; await depot.mettre(ch, pdfs[i], 'application/pdf'); fichiers.push(ch); }
    const etat = { fichiers, statut: 'prete', traitee_le: new Date().toISOString() };
    if (imprime) {
      etat.statut = 'a_imprimer';
      try { const ref = await imprimeur(c, fichiers); if (ref) { etat.statut = 'chez_imprimeur'; etat.imprimeur_ref = ref; } }
      catch (e) { etat.erreur = String(e.message).slice(0, 500); }
    }
    // les PDF existent : les photos d'origine n'ont plus de raison d'être conservées
    if (c.photos.length) { await depot.oter(c.photos.map(k => cheminPhoto(id, k))); etat.photos_supprimees_le = new Date().toISOString(); }
    await maj(id, etat);
  } catch (e) {
    await maj(id, { statut: 'erreur', erreur: String(e.message).slice(0, 500) }).catch(() => {});
    throw e;
  }
}
