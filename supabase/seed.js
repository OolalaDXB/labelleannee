// Exporte les fiches d'année de app.js vers supabase/seed.sql : node supabase/seed.js
import fs from 'node:fs';
const moteur = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8').split('// ===================== interface')[0];
const DATA = new Function(moteur + ';return DATA')();
let sql = '-- Généré depuis app.js (node supabase/seed.js). Ne pas modifier à la main.\n';
for (const [annee, d] of Object.entries(DATA)) {
  if (JSON.stringify(JSON.parse(JSON.stringify(d))) !== JSON.stringify(d)) throw new Error(`fiche ${annee} : contient autre chose que des données`);
  sql += `insert into public.lba_annees (annee, donnees, publiee) values (${annee}, $lba$${JSON.stringify(d)}$lba$::jsonb, true)\n  on conflict (annee) do update set donnees = excluded.donnees, maj_le = now();\n`;
}
fs.writeFileSync(new URL('./seed.sql', import.meta.url), sql);
// empreinte au format jsonb::text de Postgres, pour vérifier la base : select annee, md5(donnees::text) from lba_annees
const enc = new TextEncoder(), cmp = (a, b) => { const x = enc.encode(a), y = enc.encode(b); if (x.length !== y.length) return x.length - y.length; for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; };
const pg = v => Array.isArray(v) ? '[' + v.map(pg).join(', ') + ']' : v && typeof v === 'object' ? '{' + Object.keys(v).sort(cmp).map(k => JSON.stringify(k) + ': ' + pg(v[k])).join(', ') + '}' : JSON.stringify(v);
const { createHash } = await import('node:crypto');
for (const [annee, d] of Object.entries(DATA)) console.log(annee, createHash('md5').update(pg(d)).digest('hex'), JSON.stringify(d).length, 'caractères');
