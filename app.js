// ===================== Atelier : génération déterministe =====================
// Mêmes données en entrée, même planche en sortie. Aucun appel réseau, aucune IA.
const NOW = new Date(), THIS = NOW.getFullYear();
const MOIS = ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const MABR = ['Janv','Févr','Mars','Avril','Mai','Juin','Juil','Août','Sept','Oct','Nov','Déc'];
const JOURS = ['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const u = (id, st) => `<svg viewBox="0 0 100 100"${st ? ` style="${st}"` : ''}><use href="#${id}"/></svg>`;
const obj = o => `<div class="obj">${u(o[0])}<div><b>${o[1]}</b><span>${o[2]}</span></div></div>`;
const fr = n => n.toLocaleString('fr-FR');

// ---------- base documentaire (extrait : deux années) ----------
const ARCS76 = (o, c) => `<svg class="arcs" viewBox="0 0 100 100" style="${o}"><g fill="none" stroke-width="5"><circle cx="50" cy="50" r="47" stroke="var(--${c[0]})"/><circle cx="50" cy="50" r="41" stroke="var(--${c[1]})"/><circle cx="50" cy="50" r="35" stroke="var(--${c[2]})"/><circle cx="50" cy="50" r="29" stroke="var(--${c[3]})"/></g></svg>`;
const ARCS17 = o => `<svg class="arcs" viewBox="0 0 100 100" style="opacity:.55;${o}"><g><circle cx="50" cy="50" r="46" fill="var(--e)"/><circle cx="22" cy="22" r="9" fill="var(--b)"/><circle cx="84" cy="30" r="5" fill="var(--a)"/><circle cx="70" cy="80" r="7" fill="var(--c)"/></g></svg>`;

// Base documentaire : les fiches d'année publiées (table lba_annees, lecture publique). La clé ci-dessous est la clé publique du projet.
const BASE = { url: 'https://ffmvwzkvkzgdgejdtfyu.supabase.co', cle: 'sb_publishable_PtGFveeino45ci6l30bSEw_TPu__oeg' };
async function chargerAnnees() {
  if (window.claude || !/^https?:$/.test(location.protocol)) return false; // hors du site : fiches de secours
  try {
    const r = await fetch(`${BASE.url}/rest/v1/lba_annees?select=annee,donnees&publiee=is.true&order=annee`, { headers: { apikey: BASE.cle } });
    if (!r.ok) return false;
    const L = await r.json(); if (!L.length) return false;
    for (const k of Object.keys(DATA)) delete DATA[k];
    for (const l of L) DATA[l.annee] = l.donnees;
    return true;
  } catch (err) { return false; }
}
const rpc = async (f, a) => { const r = await fetch(`${BASE.url}/rest/v1/rpc/${f}`, { method: 'POST', headers: { apikey: BASE.cle, 'content-type': 'application/json' }, body: JSON.stringify(a) }); if (!r.ok) { const e = new Error(f); e.status = r.status; throw e; } const t = await r.text(); return t ? JSON.parse(t) : null; };
// Phrase d'une fiche d'année : { defaut, cas: [{ de, a, texte }] } ; un cas s'applique si le mois de naissance (0 à 11) est connu et dans l'intervalle. {e} = accord.
const dire = (s, m, e) => ((s.cas || []).find(c => m !== '' && m >= c.de && m <= c.a)?.texte ?? s.defaut).replaceAll('{e}', e);
// Fiches d'année : uniquement des données (JSON), pour pouvoir vivre dans la base (table lba_annees). Celles-ci servent de secours hors ligne.
const DATA = {
  1976: {
    year: 1976, cls: 'y76', rows: '58mm 50mm 127mm 73mm 36mm 7mm',
    arcs: ARCS76('', 'abcd'), arcs2: ARCS76('right:-30mm;top:-104mm', 'dcba'),
    tagline: { defaut: `Le monde tel qu'il tournait l'année de ta naissance`, cas: [{ de: 5, a: 8, texte: `Le monde tel qu'il tournait l'été de ta naissance` }] },
    events: [
      [0, 1, 31, 'i-concorde', '21 janvier', 'Concorde embarque ses premiers passagers'],
      [25, 1, 30, 'i-computer', '1er avril', 'Apple naît dans un garage de Californie'],
      [39, 1, 28, 'i-loto', '19 mai', 'Premier tirage du Loto'],
      [52.5, 1, 32, 'i-mars', '20 juillet', 'La sonde Viking 1 se pose sur Mars'],
      [77, 1, 30, 'i-clap', '27 octobre', `L'Aile ou la Cuisse sort au cinéma`],
      [89.5, 1, 29, 'i-synth', 'Décembre', 'Jean-Michel Jarre publie Oxygène'],
      [16.6, 0, 36, '', '28 mars', `Première « heure d'été » : on avance les pendules pour économiser l'énergie`],
      [33.3, 0, 30, '', '12 mai', 'Saint-Étienne perd 1-0 en finale à Glasgow'],
      [46, 0, 28, '', '29 juin', 'Tabarly gagne la Transat en solitaire'],
      [58.3, 0, 27, '', '28 juillet', 'Guy Drut en or sur 110 m haies'],
      [69.5, 0, 30, '', '25 août', 'Raymond Barre devient Premier ministre']],
    news: { mast: 'La Gazette de 1976', h: 'La France a soif', pic: 'i-sun',
      p: `Pas une vraie pluie depuis des mois. L'été 1976 reste celui de la grande sécheresse : champs grillés, rivières à sec, arrosage interdit. Même en Bretagne, les prairies ont jauni. À la rentrée, le gouvernement crée un « impôt sécheresse » pour aider les agriculteurs.`,
      cols: [['Un robot sur Mars', `20 juillet : la sonde américaine Viking 1 se pose sur la planète rouge et envoie les premières photos prises depuis son sol.`],
        ['Un 10 sur 10', `18 juillet, Jeux de Montréal : Nadia Comaneci, 14 ans, obtient la première note parfaite de la gymnastique olympique. Le tableau, prévu pour trois chiffres, affiche 1.00.`],
        ['Tabarly, seul à bord', `29 juin : Éric Tabarly gagne la Transat anglaise sur Pen Duick VI, un voilier conçu pour quatorze équipiers.`]] },
    newsHand: { defaut: `Ton année : celle de l'été où il n'a pas plu.`, cas: [{ de: 5, a: 8, texte: `Tu es né{e} en plein dedans : l'été où il n'a pas plu.` }] },
    receipt: [['Baguette', '≈ 1,00 F'], ['Timbre pour une lettre', '0,80 F'], ['Litre de super', '≈ 2,00 F'], ['Place de cinéma', '≈ 9,00 F']],
    smic: [['SMIC horaire (1er juillet)', '8,58 F'], ['SMIC mensuel', '1 487 F']], tot: '8 BAGUETTES', rnote: 'Le timbre passe à 1,00 F le 2 août.<br>',
    colB: `<div style="margin-top:6mm"><span class="fig">Fig. 4 · Dans le poste</span><div class="obj" style="align-items:flex-start">${u('i-tv', 'width:24mm;height:24mm')}<div><h2>Trois chaînes, pas une de plus</h2><span>TF1, Antenne 2, FR3. On regarde L'Île aux enfants, Les Jeux de 20 heures, Des chiffres et des lettres. En décembre arrive La Petite Maison dans la prairie. Pas de télécommande : on se lève pour changer de chaîne.</span></div></div></div>`,
    ticket: ['Cinéma · séance de 20 h 30', 'Les Dents de la mer', '≈ 9 F'],
    cinema: `<div class="bars" style="margin-top:5mm"><div>Les Dents de la mer<i style="width:100%">6,3 millions d'entrées</i></div><div>L'Aile ou la Cuisse<i style="width:93%;background:var(--d)">5,8 millions</i></div><div>À nous les petites Anglaises !<i style="width:91%;background:var(--c)">5,7 millions</i></div></div><div class="sm" style="margin-top:1.5mm;opacity:.75">Les trois films les plus vus en France en 1976.</div>`,
    songs: [['Claude François', 'Cette année-là'], ['ABBA', 'Dancing Queen'], ['Joe Dassin', 'Il était une fois nous deux'], ['Michel Sardou', `Je vais t'aimer`], ['Jeanette', 'Porque te vas'], ['Boney M.', 'Daddy Cool']],
    songIcon: 'i-vinyl', songHand: '« Cette année-là » est sortie cette année-là.', colC: '',
    lowL: ['À la maison', '1/7', 2, [['i-tel', 'Le téléphone à cadran', `Un seul par maison, dans l'entrée. Pour obtenir une ligne, on attend parfois des mois.`], ['i-vinyl', 'Le tourne-disque', '45 tours et 33 tours. La cassette existe, le Walkman pas encore.'], ['i-car', 'La petite citadine', 'La Renault 5 est partout, souvent orange ou vert pomme.'], ['i-fin', `La peur de l'été`, `Après Les Dents de la mer, on regarde l'eau autrement à la plage.`], ['i-coin', 'Le franc', `Une baguette vaut à peu près une pièce de 1 F. L'euro n'arrive qu'en 2002.`], ['i-clap', 'Le cinéma de quartier', `Une salle, un film, et l'ouvreuse qui vend des esquimaux à l'entracte.`]]],
    lowR: ['Tes jumeaux : ils sont nés en 1976, comme toi', '7/13', 2, [['i-loto', 'Le Loto', 'Premier tirage le 19 mai.'], ['i-clock', `L'heure d'été`, 'Instaurée le 28 mars, après le choc pétrolier.'], ['i-computer', 'Apple', 'Fondée le 1er avril en Californie, dans un garage.'], ['i-concorde', 'Concorde en service', 'Paris, Dakar, Rio à deux fois la vitesse du son.'], ['i-tv', 'La cassette VHS', 'Lancée au Japon en septembre : bientôt on enregistrera la télé.'], ['i-synth', 'Oxygène', 'Le disque de synthétiseurs de Jean-Michel Jarre sort en décembre.']]],
    stamps: [['i-sail', 'Tabarly', 'Transat 1976', '#DDE9E6'], ['i-goal', 'Les Verts', 'Glasgow · poteaux carrés', '#E3EBCF'], ['i-hurdle', 'Guy Drut', 'Montréal · 110 m haies', ''], ['i-gym', 'Comaneci', 'Le premier 10', '#F5DFC9'], ['i-concorde', 'Concorde', 'Mach 2', '#DDE9E6']],
    later: [['Goldorak à la télé', 1978], ['le Walkman', 1979], ['le TGV', 1981], ['le Minitel', 1982], ['le CD', 1982], [`l'euro`, 2002]],
    sources: `INSEE, CNC, IPP, presse d'époque`,
    monthFacts: { 6: [[3, 'Björn Borg gagne son premier Wimbledon'], [17, 'Ouverture des Jeux de Montréal'], [18, 'Lucien Van Impe gagne le Tour de France'], [20, 'Viking 1 se pose sur Mars'], [28, 'Guy Drut champion olympique']] },
    lifeFacts: [[1986, 'La comète de Halley passe'], [1998, 'La France championne du monde'], [2002, 'Les premiers euros en poche']],
    compare: [['le franc', '', `l'euro`, ''], ['3 chaînes', 'de télévision', 'des centaines', 'et le streaming'], ['à cadran', `dans l'entrée`, 'dans la poche', 'le téléphone'], ['≈ 3 h', 'Paris–Rennes en train', '1 h 25', 'depuis 2017']],
    pop: 41, popTxt: '4,1', photoFilter: 'sepia(.4) contrast(1.05) saturate(.85)',
    learnT: 'Convertis les francs', learn: `<table class="conv"><tr><td>1 F</td><td>0,15 €</td></tr><tr><td>5 F</td><td>0,76 €</td></tr><tr><td>10 F</td><td>1,52 €</td></tr><tr><td>100 F</td><td>15,24 €</td></tr><tr><td>1 487 F (SMIC)</td><td>226,69 €</td></tr></table><div class="sm" style="margin-top:1.5mm">La règle : 1 € = 6,55957 F. Pour passer des francs aux euros, on divise par 6,56. Attention : c'est le taux de 2002, et un franc de 1976 achetait bien plus de choses.</div>`,
    quiz: [['Avec 10 F, combien de baguettes à 1 F pièce ?', '10'], ['Combien de chaînes de télévision en 1976 ?', '3'], ['Sur quelle planète la sonde Viking 1 se pose-t-elle ?', 'Mars'], ['Une place de cinéma coûte 9 F et le SMIC horaire 8,58 F. Faut-il plus ou moins d\'une heure de travail ?', 'un peu plus'], ['En quelle année le TGV entre-t-il en service ?', '1981']],
  },
  2017: {
    year: 2017, cls: 'y17', rows: '58mm 50mm 138mm 62mm 36mm 7mm',
    arcs: ARCS17(''), arcs2: ARCS17('right:-30mm;top:-104mm'),
    tagline: { defaut: `Tout ce qui se passait sur Terre l'année où tu es arrivé{e}` },
    events: [
      [0, 1, 30, 'i-sail', '19 janvier', `Le Cléac'h gagne le Vendée Globe`],
      [16.6, 1, 30, 'i-console', '3 mars', 'La Nintendo Switch arrive en magasin'],
      [41.6, 1, 30, 'i-capsule', '2 juin', `Thomas Pesquet revient de l'espace`],
      [58.3, 1, 28, 'i-eclipse', '21 août', 'Éclipse totale aux États-Unis'],
      [70.5, 1, 28, 'i-saturn', '15 septembre', 'La sonde Cassini plonge dans Saturne'],
      [84, 1, 30, 'i-dome', '11 novembre', 'Le Louvre Abu Dhabi ouvre'],
      [8.3, 0, 30, '', '22 février', `Sept planètes découvertes d'un coup`],
      [33.3, 0, 28, '', '7 mai', 'Emmanuel Macron élu président, à 39 ans'],
      [50, 0, 27, '', '2 juillet', 'Paris–Rennes en 1 h 25'],
      [61.5, 0, 27, '', '3 août', 'Neymar signe au PSG'],
      [73, 0, 30, '', '13 septembre', 'Paris aura les Jeux de 2024'],
      [88, 0, 32, '', '17 décembre', 'Gabart : le tour du monde en 42 jours']],
    news: { mast: 'La Gazette de 2017', h: `Retour de l'espace`, pic: 'i-capsule',
      p: `Le 2 juin, l'astronaute français Thomas Pesquet retrouve la Terre après 196 jours dans la Station spatiale internationale. Là-haut, il est sorti deux fois dans le vide, a mené des dizaines d'expériences et a même joué du saxophone.`,
      cols: [[`Sept planètes d'un coup`, `22 février : des astronomes annoncent sept planètes de la taille de la Terre autour d'une petite étoile, TRAPPIST-1.`],
        ['Paris aura les Jeux', `13 septembre : c'est officiel, les Jeux olympiques de 2024 auront lieu à Paris. Tu avais 6 ou 7 ans quand ils ont eu lieu.`],
        ['Adieu, Cassini', `15 septembre : après treize ans autour de Saturne, la sonde plonge dans la planète.`]] },
    newsHand: { defaut: `Ton année : celle où un Français est revenu de l'espace avec son saxophone.`, cas: [{ de: 0, a: 4, texte: `Pendant que tu apprenais à tenir ta tête, un Français flottait à 400 km au-dessus de toi.` }] },
    receipt: [['Baguette', '0,87 €'], ['Place de cinéma (moyenne)', '6,59 €'], [`Litre d'essence`, '≈ 1,38 €'], ['Timbre vert', '0,73 €'], ['Nintendo Switch (mars)', '≈ 300 €']],
    smic: [['SMIC horaire', '9,76 €']], tot: '11 BAGUETTES', rnote: '',
    colB: (() => { const bag = (n, f) => `<svg viewBox="0 0 220 14" style="width:100%;height:5.5mm"><g fill="var(--${f})" stroke="var(--ink)" stroke-width="1">${Array.from({ length: n }, (_, i) => `<rect x="${(2 + i * 19.6).toFixed(1)}" y="2" width="16" height="10" rx="5"/>`).join('')}</g></svg>`;
      return `<div style="margin-top:6mm"><span class="fig">Fig. 4 · Une heure de travail, en baguettes</span><div class="sm" style="font-size:8pt"><b>2017, ton année : 11</b></div>${bag(11, 'b')}<div class="sm" style="font-size:8pt;margin-top:1mm"><b>1976{ref76} : 8</b></div>${bag(8, 'e')}<span class="hand" style="margin-top:1.5mm">Le pain coûte moins d'efforts qu'en 1976.</span><div class="sm" style="margin-top:2mm">En 1976, tout se payait en francs : la baguette valait à peu près une pièce de 1 F.</div></div>`; })(),
    ticket: ['Cinéma · séance du mercredi', 'Coco', 'sortie le 29 novembre'],
    cinema: `<div style="display:flex;align-items:flex-end;gap:1.5mm;margin-top:5mm;text-align:center;font-size:7pt;line-height:1.15"><div style="flex:1">Star Wars : Les Derniers Jedi<div style="height:11mm;background:var(--d);color:#fff;font:800 13pt/11mm Outfit;margin-top:1mm;border-radius:1mm 1mm 0 0">2</div></div><div style="flex:1">Moi, moche et méchant 3<br><b>5,6 millions</b><div style="height:17mm;background:var(--a);color:#fff;font:800 15pt/17mm Outfit;margin-top:1mm;border-radius:1mm 1mm 0 0">1</div></div><div style="flex:1">Raid dingue<br><b>4,6 millions</b><div style="height:7mm;background:var(--c);color:#fff;font:800 11pt/7mm Outfit;margin-top:1mm;border-radius:1mm 1mm 0 0">3</div></div></div><div class="sm" style="margin-top:1.5mm;opacity:.75">Le podium des films les plus vus en France en 2017.</div>`,
    songs: [['Luis Fonsi', 'Despacito'], ['Ed Sheeran', 'Shape of You'], ['J Balvin, Willy William', 'Mi Gente'], ['Bigflo & Oli', 'Dommage'], ['Orelsan', 'Basique'], ['Vianney', `Je m'en vais`]],
    songIcon: 'i-phone', songHand: '',
    colC: `<div class="card" style="margin-top:5mm;display:flex;gap:3mm;align-items:center;transform:rotate(1deg)">${u('i-eclipse', 'width:17mm;height:17mm;flex:none')}<div class="sm"><b>21 août : le Soleil disparaît.</b> La Lune le cache au-dessus des États-Unis. Des millions de gens lèvent la tête avec des lunettes en carton.</div></div>`,
    lowL: ['Dans la cour de récré', '1/6', 1, [['i-spinner', 'Le hand spinner', `Au printemps, la toupie à trois branches envahit les cours. Beaucoup d'écoles finissent par l'interdire.`], ['i-console', 'La Nintendo Switch', `Sortie le 3 mars : elle se branche sur la télé et s'emporte dans le sac.`], ['i-phone', 'Fortnite Battle Royale', 'Sorti le 26 septembre 2017. Il a exactement ton âge.']]],
    lowR: ['Tes jumeaux : ils sont nés en 2017, comme toi', '6/13', 2, [['i-train', 'Le TGV Paris–Rennes', '1 h 25 depuis le 2 juillet. La Bretagne se rapproche.'], ['i-dome', 'Le Louvre Abu Dhabi', `Un musée sous un dôme d'étoiles, à environ 140 km de Dubaï.`], ['i-torch', 'Paris 2024', `Les Jeux sont attribués à Paris l'année de ta naissance.`], ['i-planets', 'Sept nouvelles planètes', 'Le système TRAPPIST-1, à 40 années-lumière.']]],
    stamps: [['i-sail', `Le Cléac'h`, 'Vendée Globe · 74 jours', ''], ['i-globe', 'Gabart', 'Tour du monde · 42 jours', '#FFE9C4'], ['i-ball', 'Neymar', `Son arrivée au PSG`, '#FFE0DC'], ['i-hurdle', 'Handball', 'Bleus et Bleues champions du monde', ''], ['i-capsule', 'Pesquet', '196 jours en orbite', '#FFE9C4']],
    later: [['la 5G en France', 2020], ['ChatGPT', 2022], ['les Jeux de Paris', 2024]],
    sources: 'INSEE, CNC, presse',
    monthFacts: {}, lifeFacts: [[2024, 'Les Jeux à Paris']],
    compare: [], pop: 75, popTxt: '7,5', photoFilter: 'none',
    learnT: 'Les grandes distances de ton année', learn: `<table class="conv"><tr><td>Paris → Rennes en TGV</td><td>1 h 25</td></tr><tr><td>La Station spatiale</td><td>400 km</td></tr><tr><td>La Lune</td><td>384 000 km</td></tr><tr><td>Saturne (au Soleil)</td><td>1,4 milliard de km</td></tr><tr><td>TRAPPIST-1</td><td>40 années-lumière</td></tr></table><div class="sm" style="margin-top:1.5mm">Une année-lumière, c'est la distance que la lumière parcourt en un an : environ 9 500 milliards de kilomètres.</div>`,
    quiz: [[`Combien de jours Thomas Pesquet a-t-il passés dans l'espace ?`, '196'], ['Avec 5 €, combien de baguettes à 0,87 € ?', '5, et il reste 65 centimes'], ['Combien de planètes autour de TRAPPIST-1 ?', '7'], ['Paris–Rennes en 1 h 25 : combien de minutes ?', '85'], ['Combien de jours a duré le tour du monde de François Gabart ?', '42']],
  },
};

// ---------- champs déduits : ce qui a déjà été écrit plus haut n'est jamais redemandé ----------
// Petit atlas : [latitude, longitude, fuseau, code de ville]. Une ville absente ne produit rien (on n'invente pas).
const ATLAS = { paris: [48.86, 2.35, 'Europe/Paris', 'PAR'], nantes: [47.22, -1.55, 'Europe/Paris', 'NTE'], rennes: [48.11, -1.68, 'Europe/Paris', 'RNS'], brest: [48.39, -4.49, 'Europe/Paris', 'BES'], lorient: [47.75, -3.37, 'Europe/Paris', 'LRT'], vannes: [47.66, -2.76, 'Europe/Paris', 'VNE'], bretagne: [48.2, -2.9, 'Europe/Paris', 'BZH'], lyon: [45.76, 4.84, 'Europe/Paris', 'LYS'], marseille: [43.3, 5.37, 'Europe/Paris', 'MRS'], bordeaux: [44.84, -0.58, 'Europe/Paris', 'BOD'], toulouse: [43.6, 1.44, 'Europe/Paris', 'TLS'], nice: [43.7, 7.27, 'Europe/Paris', 'NCE'], lille: [50.63, 3.06, 'Europe/Paris', 'LIL'], strasbourg: [48.58, 7.75, 'Europe/Paris', 'SXB'], montpellier: [43.61, 3.88, 'Europe/Paris', 'MPL'],
  bruxelles: [50.85, 4.35, 'Europe/Brussels', 'BRU'], luxembourg: [49.61, 6.13, 'Europe/Luxembourg', 'LUX'], geneve: [46.2, 6.14, 'Europe/Zurich', 'GVA'], zurich: [47.37, 8.54, 'Europe/Zurich', 'ZRH'], londres: [51.51, -0.13, 'Europe/London', 'LON'], amsterdam: [52.37, 4.9, 'Europe/Amsterdam', 'AMS'], berlin: [52.52, 13.4, 'Europe/Berlin', 'BER'], madrid: [40.42, -3.7, 'Europe/Madrid', 'MAD'], barcelone: [41.39, 2.17, 'Europe/Madrid', 'BCN'], lisbonne: [38.72, -9.14, 'Europe/Lisbon', 'LIS'], rome: [41.9, 12.5, 'Europe/Rome', 'ROM'], milan: [45.46, 9.19, 'Europe/Rome', 'MIL'], tbilissi: [41.72, 44.79, 'Asia/Tbilisi', 'TBS'],
  casablanca: [33.57, -7.59, 'Africa/Casablanca', 'CAS'], rabat: [34.02, -6.84, 'Africa/Casablanca', 'RBA'], marrakech: [31.63, -8.0, 'Africa/Casablanca', 'RAK'], alger: [36.75, 3.06, 'Africa/Algiers', 'ALG'], tunis: [36.81, 10.18, 'Africa/Tunis', 'TUN'], dakar: [14.72, -17.47, 'Africa/Dakar', 'DKR'], abidjan: [5.36, -4.01, 'Africa/Abidjan', 'ABJ'],
  dubai: [25.2, 55.27, 'Asia/Dubai', 'DXB'], 'abu dhabi': [24.45, 54.38, 'Asia/Dubai', 'AUH'], doha: [25.29, 51.53, 'Asia/Qatar', 'DOH'], riyad: [24.71, 46.68, 'Asia/Riyadh', 'RUH'], beyrouth: [33.89, 35.5, 'Asia/Beirut', 'BEY'], singapour: [1.35, 103.82, 'Asia/Singapore', 'SIN'], tokyo: [35.68, 139.69, 'Asia/Tokyo', 'TYO'], 'hong kong': [22.32, 114.17, 'Asia/Hong_Kong', 'HKG'], sydney: [-33.87, 151.21, 'Australia/Sydney', 'SYD'],
  montreal: [45.5, -73.57, 'America/Toronto', 'YMQ'], 'new york': [40.71, -74.01, 'America/New_York', 'NYC'], 'los angeles': [34.05, -118.24, 'America/Los_Angeles', 'LAX'], 'san francisco': [37.77, -122.42, 'America/Los_Angeles', 'SFO'], miami: [25.76, -80.19, 'America/New_York', 'MIA'] };
const ville = x => ATLAS[String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]+/g, ' ').trim()];
const heureA = (tz, mois) => +new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: 'numeric', hourCycle: 'h23' }).format(new Date(Date.UTC(THIS, mois, 15, 12)));
function entreDeuxVilles(A, B) {
  const a = ville(A), b = ville(B); if (!a || !b) return null;
  const r = Math.PI / 180, h = Math.sin((b[0] - a[0]) * r / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin((b[1] - a[1]) * r / 2) ** 2, km = 12742 * Math.asin(Math.sqrt(h));
  const midi = m => (12 + heureA(b[2], m) - heureA(a[2], m) + 24) % 24, hiv = midi(0), ete = midi(6), dit = x => x === 12 ? 'midi' : x === 0 ? 'minuit' : x + ' h';
  const note = hiv === 12 && ete === 12 ? `Même heure à ${A} et à ${B}.` : hiv === ete ? `Midi à ${A}, c'est ${dit(hiv)} à ${B}.` : `Midi à ${A}, c'est ${dit(ete)} à ${B} en juillet, ${dit(hiv)} en janvier.`;
  const arr = km < 300 ? Math.round(km / 10) * 10 : Math.round(km / 50) * 50;
  return { info: `ENVIRON ${fr(arr)} KM À VOL D'OISEAU`, note, trajet: `${a[3]} → ${b[3]}` };
}
// Texte saisi par la famille, avec les espaces insécables de la typographie française (pas de « ! » seul en début de ligne).
const fin = x => esc(x).replace(/ ([!?;:»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
const paysDe = P => String(P.pays || '').split(/[,;\n]/).map(x => x.trim()).filter(Boolean);
// Timbre d'une carte du courrier : le portrait de son auteur s'il est dans la tribu, sinon l'anneau des douze mois.
const timbre = (P, i) => { const de = String((P.messages[i] || {}).de || '').trim().toLowerCase(), k = P.tribu.findIndex(t => de && String(t.nom || '').trim().toLowerCase() === de); return k >= 0 && PHOTOS['t' + k] ? `<img src="${PHOTOS['t' + k]}" alt="">` : embleme(P.embleme, 9); };
// Renvoie la composition complétée : un champ laissé vide prend la valeur déduite des champs précédents.
function complet(P0) {
  const P = JSON.parse(JSON.stringify(P0)), Y = DATA[P.annee], moi = +P.moi, e = P.genre === 'f';
  P.tribu.forEach(t => { t.icone = 'photo'; }); // plus de pictogramme imposé : chaque case attend un portrait
  const autres = P.tribu.filter((t, i) => i !== moi && t.nom), g = P.lieuA && P.lieuB ? entreDeuxVilles(P.lieuA, P.lieuB) : null;
  if (!P.accueil) { const A = autres.filter(t => +t.annee && +t.annee < Y.year).map(t => [t.nom, Y.year - t.annee]); if (A.length) P.accueil = `L'année de ton arrivée, ${A.map(([n, a], i) => i ? `${n} ses ${a} ans` : `${n} fêtait ses ${a} ans`).join(A.length > 2 ? ', ' : ' et ')}.`; }
  if (!P.trajet && P.lieuA && P.lieuB) P.trajet = g ? g.trajet : `${P.lieuA} → ${P.lieuB}`;
  if (!P.carteInfo && g) P.carteInfo = g.info;
  if (!P.carteNote && g) P.carteNote = g.note;
  if (!P.passagers) P.passagers = P.tribu.map((t, i) => !t.nom || (+t.annee && +P.anneeDepart && +t.annee > +P.anneeDepart) ? '' : i === moi ? (+P.anneeDepart && Y.year > +P.anneeDepart ? '' : 'toi') : t.nom).filter(Boolean).join(', ');
  const proche = (autres.find(t => +t.annee) || autres[0] || {}).nom;
  P.caps = [P.caps[0] || (e ? 'Moi, toute neuve' : 'Moi, tout neuf'), P.caps[1] || (proche ? `${proche} et moi` : ''), P.caps[2] || `Moi, aujourd'hui`];
  P.messages = P.messages.map((m, i) => ({ ...m, de: m.de || (autres[i] || {}).nom || '' }));
  return P;
}

// ---------- exemples fictifs du site public ----------
const PRESETS = {
  camille: { prenom: 'Camille', annee: 2017, mois: 4, jour: '', heure: '', lieu: '', genre: 'f',
    tribu: [{ nom: 'Papa', detail: '', annee: '', icone: 'photo' }, { nom: 'Maman', detail: '', annee: '', icone: 'photo' }, { nom: 'Jeanne', detail: '2014 · piano', annee: 2014, icone: 'photo' }, { nom: 'Toi', detail: '2017 · batterie', annee: '', icone: 'photo' }],
    moi: 3, accueil: '', jalons: `2019 | Le déménagement à Lisbonne\n2023 | Ta première batterie`,
    lieuA: 'Nantes', lieuB: 'Lisbonne', trajet: '', anneeDepart: '2019', passagers: '', carteInfo: '', carteNote: '',
    caps: ['', '', ''], souvenir: '', anecdote: '', clin: '', ref76: '',
    messages: [{ de: '', t: '' }, { de: '', t: '' }, { de: '', t: '' }] },
  helene: { prenom: 'Hélène', annee: 1976, mois: 6, jour: '', heure: '', lieu: '', genre: 'f',
    tribu: [{ nom: 'Hélène', detail: '1976', annee: '', icone: 'photo' }, { nom: 'Marc', detail: 'ton mari', annee: '', icone: 'photo' }, { nom: 'Jeanne', detail: 'née en 2008 · au piano', annee: 2008, icone: 'photo' }, { nom: 'Paul', detail: 'né en 2011 · à la batterie', annee: 2011, icone: 'photo' }],
    moi: 0, accueil: '', jalons: `2008 | Naissance de Jeanne\n2011 | Naissance de Paul\n2015 | Le départ pour Montréal`,
    lieuA: 'Lyon', lieuB: 'Montréal', trajet: '', anneeDepart: '2015', passagers: '', carteInfo: '', carteNote: `En 1976, Montréal accueille les Jeux olympiques.`,
    caps: ['Moi, été 76', 'Chez nous', 'Nous quatre, ' + THIS], souvenir: '', anecdote: '', clin: '', ref76: '',
    messages: [{ de: '', t: '' }, { de: '', t: '' }, { de: '', t: '' }] },
  vide: { prenom: '', annee: 1976, mois: '', jour: '', heure: '', lieu: '', genre: 'm',
    tribu: [0, 1, 2, 3].map(() => ({ nom: '', detail: '', annee: '', icone: 'photo' })), moi: 0, accueil: '', jalons: '',
    lieuA: '', lieuB: '', trajet: '', anneeDepart: '', passagers: '', carteInfo: '', carteNote: '', pays: '', caps: ['', '', ''], souvenir: '', anecdote: '', clin: '', ref76: '',
    messages: [{ de: '', t: '' }, { de: '', t: '' }, { de: '', t: '' }] },
};

// ---------- moteur de personnalisation : calculs purs ----------
function facts(P) {
  const Y = DATA[P.annee], age = THIS - Y.year, m = P.mois === '' ? '' : +P.mois, e = P.genre === 'f' ? 'e' : '';
  const ini = (P.prenom || '?').trim().charAt(0).toUpperCase() || '?';
  const full = m !== '' && P.jour ? new Date(Y.year, m, +P.jour) : null;
  const date = full ? `${+P.jour === 1 ? '1er' : +P.jour} ${MOIS[m]} ${Y.year}` : m !== '' ? `${MOIS[m]} ${Y.year}` : `${Y.year}`;
  const days = full ? Math.floor((NOW - full) / 864e5) : null;
  const roman = (n => { const t = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]; let s = ''; for (const [v, r] of t) while (n >= v) { s += r; n -= v; } return s; })(Y.year);
  const fac = (n => { const f = []; for (let d = 2; d * d <= n; d++) while (n % d === 0) { f.push(d); n /= d; } if (n > 1) f.push(n); return f; })(Y.year);
  return { Y, age, m, e, ini, full, date, days, roman, fac, bin: Y.year.toString(2), num: `${m === '' ? '' : String(m + 1).padStart(2, '0') + '-'}${Y.year}-${ini}` };
}

// ---------- modules partagés ----------
// g : version agrandie pour l'A3. Le texte grossit de 36 %, chaque événement prend la place libre jusqu'au suivant de sa rangée
// (jamais de chevauchement) et ceux du haut sont ancrés au-dessus de la barre des mois, pour pousser vers le haut.
function frise(Y, F, n, g) {
  const months = MABR.map((x, i) => i === F.m ? `<span style="background:var(--a);color:#fff;font-weight:500">${x} · toi !</span>` : `<span>${x}</span>`).join('');
  const L = 276, larg = v => { if (!g) return v[2]; const suiv = Y.events.filter(w => !w[1] === !v[1] && w[0] > v[0]).map(w => w[0]).sort((a, b) => a - b)[0]; return Math.min(v[2] * 1.36, ((suiv === undefined ? 100 : suiv) - v[0]) / 100 * L - (suiv === undefined ? 0 : 3)).toFixed(1); };
  const pos = v => g ? (v[1] ? 'bottom:calc(100% - 37mm)' : 'top:46mm') : `top:${v[1] ? 0 : '28.5mm'}`;
  const ev = Y.events.map(v => `<div class="ev" style="left:${v[0]}%;${pos(v)};width:${larg(v)}mm">${v[3] ? u(v[3]) : ''}<b>${v[4]}</b>${v[5]}</div>`).join('');
  return `<div class="frise mod${g ? ' gd' : ''}"><span class="fig">Fig. ${n} · L'année en douze mois${F.m === '' ? ` <span style="color:var(--ink);opacity:.6">· indique ton mois de naissance pour y poser la pastille « toi »</span>` : ''}</span><div style="position:relative;height:${g ? 68 : 45}mm"><div class="months" style="position:absolute;left:0;right:0;top:${g ? 38 : 22}mm;margin:0">${months}</div>${ev}</div></div>`;
}
const receipt = (Y, F) => `<div class="receipt" style="margin:0 6mm"><div class="t">SUPÉRETTE DE L'ANNÉE<br>★ ${Y.year} ★</div>${Y.receipt.map(r => `<div class="r"><span>${r[0]}</span><span>${r[1]}</span></div>`).join('')}${Y.smic.map((r, i) => `<div class="r${i ? '' : ' tot'}"><span>${r[0]}</span><span>${r[1]}</span></div>`).join('')}<div class="r tot"><span>1 H DE SMIC =</span><span>${Y.tot}</span></div><div class="n">${Y.rnote}Ticket n° ${esc(F.num)} · Merci de ta naissance</div></div>`;
const ticket = (Y, F) => `<div class="tk"><div class="l">${Y.ticket[0]}<b>${Y.ticket[1]}</b>Rang ${esc(F.ini)} · Place ${F.age} · ${Y.ticket[2]}</div><div class="rr">N° ${esc(F.num)}</div></div>`;
const songs = Y => `<div class="disc">${u(Y.songIcon, Y.songIcon === 'i-phone' ? 'width:22mm;height:22mm' : '')}<ol>${Y.songs.map(s => `<li><b>${s[0]}</b>, ${s[1]}</li>`).join('')}</ol></div>`;
const stamps = Y => `<div class="stamps">${Y.stamps.map(s => `<div class="stamp"><div${s[3] ? ` style="--bg:${s[3]}"` : ''}>${u(s[0])}<b>${s[1]}</b><i>${s[2]}</i></div></div>`).join('')}</div>`;
function later(Y, P) {
  const fam = P.tribu.filter((t, i) => t.nom && +t.annee > Y.year && i !== +P.moi).map(t => [esc(t.nom), +t.annee]);
  const all = [...Y.later, ...fam, [`tes ${Math.ceil((F_age(Y) + 1) / 10) * 10} ans`, Y.year + Math.ceil((F_age(Y) + 1) / 10) * 10]].sort((a, b) => a[1] - b[1]);
  return `<div class="later">${all.map(l => `<span>${l[0]}<b>${l[1]}</b></span>`).join('')}</div>`;
}
const F_age = Y => THIS - Y.year;
// Emblème de la marque, en deux variantes : 'a' (arcs bleu canard, filets orange et moutarde, soleil) et 'b' (bicolore, arcs et pastilles orange sur blanc).
let nEmb = 0;
const embleme = (v, mm, cls) => { const T = '#1E4F5C', O = '#C9573A', M = '#E2A93A', b = v === 'b', F = b ? '#FFFFFF' : '#F5ECD9', id = 'lbe' + (++nEmb); // un identifiant par dessin : chaque emblème porte sa propre découpe, même sur une autre page du PDF
  const arcs = (cx, cy, R) => `<g fill="none" stroke="${T}" stroke-width="${b ? 5.6 : 6.2}">${R.map(r => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`).join('')}</g>`;
  const filets = (cx, cy, R) => b ? `<circle cx="${cx}" cy="${cy}" r="${cy === 56 ? 10 : 6.5}" fill="${O}"/>` : `<g fill="none" stroke-width="1.7">${R.map((r, i) => `<circle cx="${cx}" cy="${cy}" r="${r}" stroke="${i % 2 ? M : O}"/>`).join('')}</g>`;
  return `<svg class="${cls || 'lg'}" viewBox="0 0 100 100"${mm ? ` style="width:${mm}mm;height:${mm}mm"` : ''} aria-hidden="true"><defs><clipPath id="${id}"><rect width="100" height="100" rx="13"/></clipPath></defs><g clip-path="url(#${id})"><rect width="100" height="100" fill="${F}"/>${arcs(50, 56, [24, 35, 46, 57, 68])}${filets(50, 56, [29.5, 40.5, 51.5])}${b ? '' : `<circle cx="50" cy="56" r="17" fill="${M}"/><circle cx="50" cy="56" r="9.5" fill="${O}"/>`}<circle cx="0" cy="100" r="50" fill="${F}"/><circle cx="100" cy="100" r="50" fill="${F}"/>${arcs(0, 100, [13, 24, 35, 46])}${arcs(100, 100, [13, 24, 35, 46])}${filets(0, 100, [18.5, 29.5, 40.5])}${filets(100, 100, [18.5, 29.5, 40.5])}</g>${b ? `<rect x=".6" y=".6" width="98.8" height="98.8" rx="12.6" fill="none" stroke="${T}" stroke-width="1.2"/>` : ''}</svg>`; };
// Adresse imprimée en pied de planche, et son QR code (bibliothèque qrcode-generator, incluse dans la page ; absente, le QR est simplement omis).
const SITE_WEB = 'labelleannee.com';
let qrCache;
const qrSite = mm => { if (typeof qrcode !== 'function') return ''; if (!qrCache) { const q = qrcode(0, 'M'); q.addData('https://' + SITE_WEB); q.make(); const n = q.getModuleCount(), m = 2; let d = ''; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c + m} ${r + m}h1v1h-1z`; qrCache = [n + 2 * m, d]; } return `<svg class="qr" viewBox="0 0 ${qrCache[0]} ${qrCache[0]}" style="width:${mm}mm;height:${mm}mm" shape-rendering="crispEdges"><rect width="${qrCache[0]}" height="${qrCache[0]}" fill="#fff"/><path d="${qrCache[1]}" fill="#111"/></svg>`; };
// Pied de planche : la marque à gauche (emblème + nom), le destinataire et la mention au centre ; à droite la face, l'adresse du site et son QR code.
const foot = (P, txt, n) => `<div class="foot"><span class="mq">${embleme(P.embleme, 6.5)}<b>La Belle Année<i>.</i></b></span><span>Pour ${esc(P.prenom) || '…'} · ${txt}</span><span class="dr"><span>${n}<br><b>${SITE_WEB}</b></span>${qrSite(10)}</span></div>`;

// ---------- gabarit 1 : le monde ----------
function world(P, a3) {
  P = complet(P);
  const F = facts(P), Y = F.Y;
  const grid = (t, span, cols, o, n, tint) => `<div class="mod${tint ? ' tint' : ''}" style="grid-column:${span}${tint ? '' : ';padding-top:1mm'}"><span class="fig">Fig. ${n} · ${t}</span><div class="objs" style="grid-template-columns:repeat(${cols},1fr);align-content:start${cols === 1 ? ';gap:2mm' : ''}">${o.map(obj).join('')}</div></div>`;
  return `<section class="sheet mnd ${Y.cls}" data-w="300" data-h="400" style="grid-template-rows:${Y.rows}">
  <div class="head mod">${Y.arcs}<div class="yr">${Y.year}</div><div class="who"><small>L'almanach de</small><strong>${esc(P.prenom) || 'Prénom'}</strong><em>${dire(Y.tagline, F.m, F.e)}</em></div>
  <div class="badge"><svg viewBox="0 0 100 100" width="100%" height="100%"><use href="#i-burst"/></svg><div>Édition unique<b>${F.age} ans</b>${F.m === '' ? 'en ' + THIS : MOIS[F.m] + ' ' + THIS}</div></div></div>
  ${frise(Y, F, 1, a3)}
  <div class="mod" style="grid-column:1/5"><span class="fig">Fig. 2 · La une réinventée</span><div class="news"><div class="mast">${Y.news.mast}</div><div class="dl"><span>Édition ${F.m === '' ? 'spéciale' : 'de ' + MOIS[F.m] + ' ' + Y.year}</span><span>Tirage : 1 exemplaire</span></div><h3>${Y.news.h}</h3><svg class="pic" viewBox="0 0 100 100"><use href="#${Y.news.pic}"/></svg><p>${Y.news.p}</p><div class="cols">${Y.news.cols.map(c => `<div><h4>${c[0]}</h4><p>${c[1]}</p></div>`).join('')}</div></div>
  <div style="margin-top:5mm"><span class="hand" style="font-size:14pt">${dire(Y.newsHand, F.m, F.e)}</span></div></div>
  <div class="mod" style="grid-column:5/9"><span class="fig">Fig. 3 · Dans le porte-monnaie</span>${receipt(Y, F)}${Y.colB.replace('{ref76}', P.ref76 ? ', ' + esc(P.ref76) : '')}</div>
  <div class="mod" style="grid-column:9/13"><span class="fig">Fig. 5 · Au cinéma</span>${ticket(Y, F)}${Y.cinema}<div style="margin-top:6mm"><span class="fig">Fig. 6 · La bande-son</span>${songs(Y)}${Y.songHand ? `<span class="hand" style="margin-top:2.5mm">${Y.songHand}</span>` : ''}</div>${Y.colC}</div>
  ${grid(Y.lowL[0], Y.lowL[1], Y.lowL[2], Y.lowL[3], 7, true)}${grid(Y.lowR[0], Y.lowR[1], Y.lowR[2], Y.lowR[3], 8, false)}
  <div class="mod" style="grid-column:1/8"><span class="fig">Fig. 9 · Les exploits, en timbres</span>${stamps(Y)}</div>
  <div class="mod" style="grid-column:8/13"><span class="fig">Fig. 10 · Pas encore là en ${Y.year}</span>${later(Y, P)}${P.clin ? `<span class="hand" style="margin-top:2.5mm">${fin(P.clin)}</span>` : ''}</div>
  ${foot(P, `≈ : ordre de grandeur · sources : ${Y.sources}`, 'Le monde')}</section>`;
}

// ---------- gabarit 2 : la petite histoire ----------
const slotPhoto = (i, lab, sz) => PHOTOS[i] ? `<img class="ph" src="${PHOTOS[i]}" alt="" style="filter:var(--pf)">` : `<div class="slot"><div>${u('i-cam', `width:${sz}mm;height:${sz}mm;margin:0 auto 2mm`)}Photo ${i + 1}<br>${lab}</div></div>`;
function family(P) {
  P = complet(P);
  const F = facts(P), Y = F.Y, q = (v, alt) => v ? `<dd>${esc(v)}</dd>` : `<dd class="q">${alt || 'à compléter'}</dd>`;
  const mf = F.m !== '' && Y.monthFacts[F.m];
  const span = THIS - Y.year, pos = y => ((y - Y.year) / span * 100).toFixed(1);
  const ticks = []; for (let y = Y.year; y <= THIS; y += span > 20 ? 10 : 1) ticks.push(y); if (ticks[ticks.length - 1] !== THIS) ticks.push(THIS);
  const user = String(P.jalons || '').split('\n').map(l => l.split('|')).filter(a => a.length > 1 && +a[0] >= Y.year && +a[0] <= THIS).map(a => [+a[0].trim(), esc(a.slice(1).join('|').trim()), 1]);
  const marks = [[Y.year, `Tu arrives${F.m === '' ? '' : ', en ' + MOIS[F.m]}`, 2], ...Y.lifeFacts.filter(f => f[0] < THIS), ...user, [THIS, `${F.m === '' ? 'en ' + THIS : MOIS[F.m] + ' ' + THIS}`, 3]].sort((a, b) => a[0] - b[0] || (a[2] || 0) - (b[2] || 0));
  const life = marks.map((k, i) => `<div class="mk ${i % 2 ? 'b' : 't'}" style="left:${pos(k[0])}%"><b>${k[2] === 3 ? F.age + ' ans' : k[0]}</b>${k[1]}</div>`).join('');
  const mem = i => { const t = P.tribu[i] || {}; if (!t.nom) return `<div><div class="slot" style="width:18mm;height:18mm;border-radius:50%;margin:0 auto 1mm">à ajouter</div></div>`; const me = i === +P.moi, s = me ? 23 : 19;
    const pic = t.icone === 'photo' ? `<div class="${PHOTOS['t' + i] ? '' : 'slot'}" style="width:${s}mm;height:${s}mm;border-radius:50%;margin:0 auto 1mm;overflow:hidden">${PHOTOS['t' + i] ? `<img class="ph" src="${PHOTOS['t' + i]}" alt="">` : 'photo'}</div>` : u(t.icone);
    return `<div${me ? ' class="me"' : ''}>${pic}<b>${esc(t.nom)}</b>${esc(t.detail)}</div>`; };
  const hasMap = P.lieuA && P.lieuB;
  const map = hasMap ? `<svg viewBox="0 0 220 92" style="width:100%;height:47mm"><rect width="220" height="92" rx="6" fill="var(--e)"/><path d="M30 54 Q110 -30 190 50" fill="none" stroke="var(--ink)" stroke-width="1.2" stroke-dasharray="1 4" stroke-linecap="round"/><g transform="translate(96 5) scale(.28)"><use href="#i-plane"/></g><g transform="translate(10 46) scale(.36)"><use href="#i-light"/></g><g transform="translate(174 44) scale(.36)"><use href="#i-tower"/></g><text x="12" y="89" font-family="Fraunces" font-weight="900" font-size="8" fill="var(--ink)">${esc(P.lieuA)}</text><text x="208" y="89" font-family="Fraunces" font-weight="900" font-size="8" fill="var(--ink)" text-anchor="end">${esc(P.lieuB)}</text><text x="110" y="42" font-family="DM Mono" font-size="4.6" fill="var(--ink)" text-anchor="middle">${esc(P.carteInfo)}</text>${wrapSvg(P.carteNote, 36).map((l, i) => `<text x="110" y="${55 + i * 10}" font-family="Caveat" font-weight="700" font-size="9" fill="var(--a)" text-anchor="middle">${esc(l)}</text>`).join('')}</svg>
    ${P.trajet ? `<div class="pass" style="margin:3mm 4mm 0 8mm;position:relative"><div class="m"><small>Carte d'embarquement · le grand départ</small><div class="rt">${esc(P.trajet.split('→')[0] || '')} <svg viewBox="0 0 100 40"><g transform="translate(0 -2)"><use href="#i-plane"/></g></svg> ${esc(P.trajet.split('→')[1] || '')}</div><div class="g"><div><small>Année</small><b>${esc(P.anneeDepart)}</b></div><div><small>Passagers</small><b>${esc(P.passagers)}</b></div><div><small>Siège</small><b>${F.age} ${esc(F.ini)}</b></div></div></div><div class="s"><small>Vol</small><b style="font:800 12pt var(--disp)">${esc(F.ini)}T ${Y.year}</b><div class="bc"></div></div></div>` : ''}`
    : `<div class="slot" style="height:70mm">Deux lieux qui comptent dans ta vie :<br>indique-les pour dessiner la carte</div>`;
  const cmp = [[F.full ? `${+P.jour === 1 ? '1er' : +P.jour} ${MOIS[F.m]}` : F.m !== '' ? MOIS[F.m] : 'ton arrivée', F.full ? `un ${JOURS[F.full.getDay()]}` : F.m !== '' ? 'ton arrivée' : '', `${F.age} ans`, F.days ? `soit ${fr(F.days)} jours` : `et ${F.age} tours de Soleil`], ...Y.compare];
  const pc = (i, ic) => { const g = P.messages[i] || {}; return `<div class="pcx" style="transform:rotate(${[-1.5, 1, -.8][i]}deg)"><div class="tx${g.t ? '' : ' ph0'}">${g.t ? fin(g.t) : `Le message de ${esc(g.de) || 'ton proche'} s'écrit ici…`}${g.de ? `\n<span style="display:block;text-align:right;padding-right:3mm">${esc(g.de)}</span>` : ''}</div><div class="st">${timbre(P, i)}</div></div>`; };
  return `<section class="sheet ${Y.cls}" data-w="300" data-h="400" style="grid-template-rows:46mm 108mm 44mm 104mm 42mm 7mm;--pf:${Y.photoFilter}">
  <div class="head mod">${Y.arcs2}<div class="yr">${Y.year}</div><div class="who"><small>La petite histoire de</small><strong>${esc(P.prenom) || 'Prénom'}</strong><em>${F.age} ans en ${THIS}, ${F.age} tours de Soleil</em></div></div>
  <div class="mod" style="grid-column:1/5"><span class="fig">Fig. 1 · Fiche d'arrivée</span><div class="idc"><div class="top"><span>Bienvenue sur Terre</span><span>N° ${esc(F.num)}</span></div><dl><dt>Prénom</dt>${q(P.prenom)}<dt>Né${F.e} ${F.full ? 'le' : 'en'}</dt><dd>${F.date}</dd>${F.full ? `<dt>Un</dt><dd>${JOURS[F.full.getDay()]}</dd>` : `<dt>Le jour</dt><dd class="q">à compléter</dd>`}<dt>À l'heure</dt>${q(P.heure)}<dt>Dans la ville de</dt>${q(P.lieu)}</dl></div>
  <div class="tint" style="margin-top:4mm;padding:3mm 3.5mm">${mf ? `<span class="fig">Ton mois de ${MOIS[F.m]} ${Y.year}</span><div class="sm">${mf.map(f => `<b${+P.jour === f[0] ? ' style="color:var(--a)"' : ''}>${f[0]}</b> · ${f[1]}`).join('<br>')}</div>` : `<span class="fig">Ton comité d'accueil</span><div class="sm" style="font-size:8pt">${P.accueil ? fin(P.accueil) : P.tribu.filter((t, i) => t.nom && i !== +P.moi).map(t => `<b>${esc(t.nom)}</b>${t.detail ? ' (' + esc(t.detail) + ')' : ''}`).join(' · ') || 'Les prénoms de la famille apparaissent ici.'}</div>`}</div></div>
  <div class="mod" style="grid-column:5/13"><span class="fig">Fig. 2 · L'album</span><div style="position:relative;height:100mm">
    <div class="pola" style="position:absolute;left:2mm;top:3mm;width:64mm;height:78mm;transform:rotate(-3deg)"><i class="tape"></i>${slotPhoto(0, 'bébé, ' + Y.year, 12)}<u>${esc(P.caps[0])}</u></div>
    <div class="pola" style="position:absolute;left:68mm;top:0;width:56mm;height:58mm;transform:rotate(2.5deg)"><i class="tape"></i>${slotPhoto(1, 'un lieu, un proche', 10)}<u>${esc(P.caps[1])}</u></div>
    <div class="pola" style="position:absolute;right:2mm;top:8mm;width:56mm;height:64mm;transform:rotate(-1.5deg)"><i class="tape"></i>${slotPhoto(2, `aujourd'hui`, 10)}<u>${esc(P.caps[2])}</u></div>
    <div style="position:absolute;left:70mm;top:66mm;width:52mm"><span class="hand" style="font-size:14pt;${P.souvenir ? '' : 'opacity:.55'}">${P.souvenir ? fin(P.souvenir) : 'Un souvenir de famille, en une phrase, s\'écrit ici.'}</span></div>
    <div class="card" style="position:absolute;right:0;bottom:0;width:60mm;padding:2.5mm 3mm;transform:rotate(1.5deg)"><span class="fig">Anecdote authentique</span><div class="sm"${P.anecdote ? '' : ' style="opacity:.55"'}>${P.anecdote ? fin(P.anecdote) : 'Trois lignes racontées par un proche.'}</div></div></div></div>
  <div class="mod" style="grid-column:1/-1"><span class="fig">Fig. 3 · Ta vie sur une règle</span><div style="margin:0 17mm"><div class="life"><div class="ax"></div>${ticks.map(y => `<div class="tick" style="left:${pos(y)}%">${y}</div>`).join('')}${life}</div></div></div>
  <div class="mod" style="grid-column:1/6"><span class="fig">Fig. 4 · Deux ports d'attache</span>${map}</div>
  <div class="mod" style="grid-column:6/9"><span class="fig">Fig. 5 · La tribu</span><div class="tribe" style="margin-top:2mm">${mem(0)}${mem(1)}</div><svg viewBox="0 0 100 14" style="width:100%;height:7mm"><path d="M30 0 V7 H70 V0 M50 7 V14 M26 14 H74" fill="none" stroke="var(--ink)" stroke-width=".8"/></svg><div class="tribe">${mem(2)}${mem(3)}</div></div>
  <div class="mod" style="grid-column:9/13"><span class="fig">Fig. 6 · Depuis que tu es là</span><div class="cmp"><div class="h">${Y.year}</div><div></div><div class="h" style="text-align:left">${THIS}</div>${cmp.map((c, i) => `<div><b>${c[0]}</b>${c[1]}</div><div class="ar">→</div>${i ? `<div><b>${c[2]}</b>${c[3]}</div>` : `<div class="l1"><b>${c[2]}</b>${c[3].startsWith('soit') ? ', ' : ' '}${c[3]}</div>`}`).join('')}</div>
    <div style="margin-top:3.5mm"><div class="sm"><b>Habitants sur Terre :</b> ${Y.popTxt} milliards à ta naissance, 8,2 aujourd'hui. Un point = 100 millions ; en couleur vive, ceux arrivés après toi.</div><div class="dots" style="margin-top:1.5mm">${'<i></i>'.repeat(Y.pop)}${'<i class="n"></i>'.repeat(82 - Y.pop)}</div></div>${paysDe(P).length ? `<div class="sm" style="margin-top:2.5mm"><b>Déjà ${paysDe(P).length} pays visités :</b> ${paysDe(P).map(esc).join(', ')}.</div>` : ''}</div>
  <div class="mod" style="grid-column:1/-1"><span class="fig">Fig. 7 · Le courrier des proches</span><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:5mm;align-items:start">${pc(0)}${pc(1)}${pc(2)}</div></div>
  ${foot(P, 'Contenu familial fourni par la famille · rien n\'est inventé', 'La petite histoire')}</section>`;
}
function wrapSvg(t, n) { const w = String(t || '').split(' '), out = []; let l = ''; for (const x of w) { if ((l + ' ' + x).trim().length > n) { out.push(l); l = x; } else l = (l + ' ' + x).trim(); } if (l) out.push(l); return out.slice(0, 2); }

// ---------- gabarit 3 : édition petit coin (à lire un peu chaque jour) ----------
function coin(P, land) {
  P = complet(P);
  const F = facts(P), Y = F.Y, W = land ? 400 : 300, H = land ? 300 : 400, cols = land ? 5 : 3;
  const km = (F.age * 0.94).toFixed(1).replace('.', ',');
  const find = [`Le numéro du ticket de caisse : c'est ${F.m === '' ? 'ton année' : 'ton mois et ton année'}, suivi${F.m === '' ? 'e' : 's'} de ton initiale.`, `Ta place de cinéma : rang ${esc(F.ini)} comme ton prénom, place ${F.age} comme ton âge.`, `Combien de voiliers ou d'engins volants sur la planche ?`, `Quel timbre montre le plus petit exploit en jours ?`, `Quelle invention de la liste « pas encore là » est la plus proche de ta naissance ?`];
  const fam = P.tribu.filter(t => t.nom);
  const cards = [
    `<span class="fig">Ton année en chiffres</span><div class="nums"><b>${F.roman}</b><span>${Y.year} en chiffres romains</span><b>${F.fac.length === 1 ? 'premier' : F.fac.join(' × ')}</b><span>${F.fac.length === 1 ? `${Y.year} est un nombre premier : on ne peut le diviser que par 1 et par lui-même` : `${Y.year} décomposé en facteurs premiers`}</span><b class="mono">${F.bin}</b><span>${Y.year} en binaire, la langue des ordinateurs</span><b>${F.age}</b><span>tours de Soleil, soit environ ${km} milliards de km parcourus dans l'espace</span>${F.full ? `<b>${JOURS[F.full.getDay()]}</b><span>le jour de ta naissance</span><b>${fr(F.days)}</b><span>jours sur Terre au ${NOW.toLocaleDateString('fr-FR')}</span>` : ''}</div>`,
    `<span class="fig">Dans le porte-monnaie</span>${receipt(Y, F)}`,
    `<span class="fig">Le quiz du petit coin</span><ol class="quiz">${Y.quiz.map(x => `<li>${x[0]}</li>`).join('')}</ol><div class="ans">Réponses : ${Y.quiz.map((x, i) => `${i + 1}. ${x[1]}`).join(' · ')}</div>`,
    `<span class="fig">${Y.learnT}</span>${Y.learn}`,
    `<span class="fig">Le sais-tu ?</span><div class="objs">${[[Y.news.pic, Y.news.h, Y.news.p], ...Y.news.cols.map((c, i) => [['i-globe', 'i-torch', 'i-saturn', 'i-mars', 'i-gym', 'i-sail'][Y.year === 1976 ? i + 3 : i], c[0], c[1]])].map(obj).join('')}</div>`,
    `<span class="fig">Au cinéma</span>${ticket(Y, F)}${Y.cinema}`,
    `<span class="fig">${Y.lowR[0]}</span><div class="objs">${Y.lowR[3].map(obj).join('')}</div>`,
    `<span class="fig">${Y.lowL[0]}</span><div class="objs">${Y.lowL[3].map(obj).join('')}</div>`,
    `<span class="fig">La bande-son</span>${songs(Y)}`,
    `<span class="fig">Les exploits, en timbres</span>${stamps(Y)}`,
    `<span class="fig">Pas encore là en ${Y.year}</span>${later(Y, P)}`,
    `<span class="fig">Cherche et trouve</span><ul class="find">${find.map(x => `<li>${x}</li>`).join('')}</ul>`,
    ...(P.lieuA && P.lieuB ? [`<span class="fig">Tes deux ports d'attache</span><div class="obj">${u('i-light')}<div><b>${esc(P.lieuA)} ↔ ${esc(P.lieuB)}</b><span>${esc(P.carteNote)}${P.carteInfo ? ' (' + esc(P.carteInfo).toLowerCase() + ')' : ''}</span></div></div>`] : []),
    ...(fam.length ? [`<span class="fig">La tribu</span><div class="later">${fam.map(t => `<span>${esc(t.nom)}${t.detail ? `<b>${esc(t.detail)}</b>` : ''}</span>`).join('')}</div>${P.clin ? `<span class="hand" style="margin-top:2mm">${fin(P.clin)}</span>` : ''}`] : []),
  ];
  return `<section class="sheet coin ${land ? 'land ' : ''}${Y.cls}" data-w="${W}" data-h="${H}">
  <div class="chead"><div class="yr">${Y.year}</div><div><small>L'almanach de</small><strong>${esc(P.prenom) || 'Prénom'}</strong><em>${F.age} ans en ${THIS} · né${F.e} ${F.full ? 'le' : 'en'} ${F.date}</em></div><div class="tag">Édition petit coin<br>à lire un peu chaque jour</div></div>
  ${frise(Y, F, 1)}
  <div class="cbody" data-top="94" data-left="10" data-cols="${cols}" data-w="${W - 20}" data-h="${H - 94 - 21}">${cards.map(c => `<div class="cc">${c}</div>`).join('')}</div>
  ${foot(P, `≈ : ordre de grandeur · sources : ${Y.sources}`, 'Petit coin')}</section>`;
}
// Ajustement automatique : la plus grande échelle pour laquelle tout tient dans la planche.
// ---------- formats : A4 (gabarits dédiés ci-dessous) et A3 (les planches 30 × 40 ramenées à 297 × 420) ----------
const enA3 = html => html.replace('class="sheet ', 'class="sheet a3 ').replace('data-w="300" data-h="400"', 'data-w="297" data-h="420"');
// « 21 août », « 1er avril », « Décembre » : rang dans l'année, pour trier la liste des événements
const quand = d => { const x = String(d).toLowerCase(), m = MOIS.findIndex(n => x.includes(n)); return (m < 0 ? 0 : m) * 32 + (parseInt(x, 10) || 0); };
const liste = L => `<div class="evl">${L.map(x => `<div><b>${x[0]}</b><span>${x[1]}</span></div>`).join('')}</div>`;
const corpsA4 = (haut, cartes) => `<div class="cbody" data-top="${haut}" data-left="9" data-cols="2" data-max="1.12" data-w="192" data-h="${297 - haut - 24}">${cartes.filter(Boolean).map(c => `<div class="cc">${c}</div>`).join('')}</div>`;
function mondeA4(P) {
  P = complet(P);
  const F = facts(P), Y = F.Y, T = k => !Array.isArray(P.themes) || !P.themes.length || P.themes.includes(k);
  return `<section class="sheet coin a4 ${Y.cls}" data-w="210" data-h="297">
  <div class="chead"><div class="yr">${Y.year}</div><div><small>L'almanach de</small><strong>${esc(P.prenom) || 'Prénom'}</strong><em>${dire(Y.tagline, F.m, F.e)}</em></div><div class="tag">${F.age} ans<br>${F.m === '' ? THIS : MOIS[F.m] + ' ' + THIS}</div></div>
  ${corpsA4(42, [
    `<span class="fig">L'année en douze mois</span>${liste([...Y.events].sort((a, b) => quand(a[4]) - quand(b[4])).map(e => [e[4], e[5]]))}`,
    `<span class="fig">${Y.news.mast}</span><div class="une"><h2>${Y.news.h}</h2>${u(Y.news.pic)}<p>${Y.news.p}</p></div><span class="hand" style="margin-top:1.5mm">${dire(Y.newsHand, F.m, F.e)}</span>`,
    T('quotidien') && `<span class="fig">Dans le porte-monnaie</span>${receipt(Y, F)}`,
    T('cinema') && `<span class="fig">Au cinéma</span>${ticket(Y, F)}${Y.cinema}`,
    T('musique') && `<span class="fig">La bande-son</span>${songs(Y)}`,
    T('inventions') && `<span class="fig">${Y.lowR[0]}</span><div class="objs">${Y.lowR[3].slice(0, 4).map(obj).join('')}</div>`,
    T('quotidien') && `<span class="fig">${Y.lowL[0]}</span><div class="objs">${Y.lowL[3].slice(0, 4).map(obj).join('')}</div>`,
    T('sport') && `<span class="fig">Les exploits, en timbres</span>${stamps(Y)}`,
    T('inventions') && `<span class="fig">Pas encore là en ${Y.year}</span>${later(Y, P)}`,
    P.clin ? `<span class="hand">${fin(P.clin)}</span>` : '',
  ])}
  ${foot(P, `≈ : ordre de grandeur · sources : ${Y.sources}`, 'Recto · le monde')}</section>`;
}
function histoireA4(P) {
  P = complet(P);
  const F = facts(P), Y = F.Y, q = v => v ? `<dd>${esc(v)}</dd>` : `<dd class="q">à compléter</dd>`;
  const mf = F.m !== '' && Y.monthFacts[F.m];
  const jalons = String(P.jalons || '').split('\n').map(l => l.split('|')).filter(a => a.length > 1 && +a[0] >= Y.year && +a[0] <= THIS).map(a => [+a[0].trim(), esc(a.slice(1).join('|').trim())]);
  const vie = [[Y.year, `Tu arrives${F.m === '' ? '' : ', en ' + MOIS[F.m]}`], ...[...Y.lifeFacts.filter(f => f[0] < THIS), ...jalons].sort((a, b) => a[0] - b[0]), [THIS, `Tu as ${F.age} ans`]];
  const autres = P.tribu.filter((t, i) => t.nom && i !== +P.moi);
  const pola = (i, lab) => `<div class="pola"><i class="tape"></i>${slotPhoto(i, lab, 8)}<u>${esc(P.caps[i])}</u></div>`;
  return `<section class="sheet coin a4 ${Y.cls}" data-w="210" data-h="297" style="--pf:${Y.photoFilter}">
  <div class="chead"><div class="yr">${Y.year}</div><div><small>La petite histoire de</small><strong>${esc(P.prenom) || 'Prénom'}</strong><em>${F.age} ans en ${THIS}, ${F.age} tours de Soleil</em></div><div class="tag">N° ${esc(F.num)}</div></div>
  <div class="alb">${pola(0, 'bébé, ' + Y.year)}${pola(1, 'un lieu, un proche')}${pola(2, `aujourd'hui`)}</div>
  ${corpsA4(96, [
    `<span class="fig">Fiche d'arrivée</span><div class="idc"><div class="top"><span>Bienvenue sur Terre</span><span>N° ${esc(F.num)}</span></div><dl><dt>Prénom</dt>${q(P.prenom)}<dt>Né${F.e} ${F.full ? 'le' : 'en'}</dt><dd>${F.date}</dd>${F.full ? `<dt>Un</dt><dd>${JOURS[F.full.getDay()]}</dd>` : ''}<dt>À l'heure</dt>${q(P.heure)}<dt>Dans la ville de</dt>${q(P.lieu)}</dl></div>`,
    mf ? `<span class="fig">Ton mois de ${MOIS[F.m]} ${Y.year}</span>${liste(mf.map(f => [f[0], f[1]]))}` : '',
    P.accueil || autres.length ? `<span class="fig">Ton comité d'accueil</span><div class="sm">${P.accueil ? fin(P.accueil) : autres.map(t => `<b>${esc(t.nom)}</b>${t.detail ? ' (' + esc(t.detail) + ')' : ''}`).join(' · ')}</div>` : '',
    P.tribu.some(t => t.nom) && `<span class="fig">La tribu</span><div class="trb">${P.tribu.map((t, i) => !t.nom ? '' : `<div>${t.icone === 'photo' ? (PHOTOS['t' + i] ? `<img src="${PHOTOS['t' + i]}" alt="">` : `<i class="slot"></i>`) : u(t.icone)}<b>${esc(t.nom)}</b><span>${esc(t.detail)}</span></div>`).join('')}</div>`,
    `<span class="fig">Ta vie, année après année</span>${liste(vie)}`,
    paysDe(P).length ? `<span class="fig">Déjà ${paysDe(P).length} pays visités</span><div class="later">${paysDe(P).map(x => `<span>${esc(x)}</span>`).join('')}</div>` : '',
    P.lieuA && P.lieuB ? `<span class="fig">Tes deux ports d'attache</span><div class="obj">${u('i-light')}<div><b>${esc(P.lieuA)} ↔ ${esc(P.lieuB)}</b><span>${esc(P.carteNote)}${P.carteInfo ? ' (' + esc(P.carteInfo).toLowerCase() + ')' : ''}</span></div></div>${P.trajet ? `<div class="sm vol">${u('i-plane')}<b>${esc(P.trajet)}</b>${P.anneeDepart ? ' · ' + esc(P.anneeDepart) : ''}${P.passagers ? ' · ' + esc(P.passagers) : ''}</div>` : ''}` : '',
    `<span class="fig">Depuis que tu es là</span><div class="cmp"><div class="h">${Y.year}</div><div></div><div class="h" style="text-align:left">${THIS}</div>${[[F.m !== '' ? MOIS[F.m] : 'ton arrivée', '', `${F.age} ans`, F.days ? `soit ${fr(F.days)} jours` : `et ${F.age} tours de Soleil`], ...Y.compare].map((c, i) => `<div><b>${c[0]}</b>${c[1]}</div><div class="ar">→</div>${i ? `<div><b>${c[2]}</b>${c[3]}</div>` : `<div class="l1"><b>${c[2]}</b>${c[3].startsWith('soit') ? ', ' : ' '}${c[3]}</div>`}`).join('')}</div><div class="sm" style="margin-top:2mm"><b>Habitants sur Terre :</b> ${Y.popTxt} milliards à ta naissance, 8,2 aujourd'hui.</div>`,
    `<span class="fig">Le souvenir de la famille</span><div class="souv"><span class="hand"${P.souvenir ? '' : ' style="opacity:.55"'}>${P.souvenir ? fin(P.souvenir) : 'Un souvenir de famille, en une phrase, s\'écrit ici.'}</span></div>${P.anecdote ? `<div class="sm" style="margin-top:1.5mm">${fin(P.anecdote)}</div>` : ''}`,
    `<span class="fig">Le courrier des proches</span>${P.messages.map((g, i) => `<div class="msg"><div><span class="hand"${g.t ? '' : ' style="opacity:.5"'}>${g.t ? fin(g.t) : `Le message de ${esc(g.de) || 'ton proche'} s'écrit ici…`}</span>${g.de ? `<b>${esc(g.de)}</b>` : ''}</div><div class="st">${timbre(P, i)}</div></div>`).join('')}`,
  ])}
  ${foot(P, 'Contenu familial fourni par la famille · rien n\'est inventé', 'Verso · la petite histoire')}</section>`;
}
// A4 : deux colonnes équilibrées par le calcul (les cartes sont réparties selon leur hauteur, puis étalées sur toute la hauteur), à la plus grande échelle qui tient.
function fitA4(b) {
  const W = +b.dataset.w, H = +b.dataset.h, place = k => `top:${b.dataset.top / k}mm;left:${b.dataset.left / k}mm;`, cartes = [...b.querySelectorAll('.cc')];
  const A = document.createElement('div'), B = document.createElement('div'); A.className = B.className = 'col'; b.replaceChildren(A, B);
  let k = +b.dataset.max || 1.12;
  for (; k > .62; k -= .02) {
    b.style.cssText = `${place(k)}width:${W / k}mm;height:${H / k}mm;zoom:${k}`;
    A.replaceChildren(...cartes); B.replaceChildren();
    const marge = b.getBoundingClientRect().height * .014, h = cartes.map(c => c.getBoundingClientRect().height + marge), dans = cartes.map(() => 0);
    let a = h[0] || 0, d = 0; // la première carte reste en haut à gauche, les autres vont dans la colonne la moins remplie
    [...cartes.keys()].slice(1).sort((i, j) => h[j] - h[i]).forEach(i => { if (a <= d) a += h[i]; else { dans[i] = 1; d += h[i]; } });
    A.replaceChildren(...cartes.filter((c, i) => !dans[i])); B.replaceChildren(...cartes.filter((c, i) => dans[i]));
    if (Math.max(a, d) <= b.getBoundingClientRect().height) break;
  }
  return k;
}
function fitCoin(root) {
  const L = [...root.querySelectorAll('.cbody')]; if (L.length > 1) return L.map(b => fitCoin(b.parentNode))[0];
  const b = L[0]; if (!b) return;
  if (b.closest('.a4')) return fitA4(b);
  const W = +b.dataset.w, H = +b.dataset.h, n = +b.dataset.cols, place = k => `top:${b.dataset.top / k}mm;left:${b.dataset.left / k}mm;`; let k = +b.dataset.max || 1.3;
  for (; k > .62; k -= .02) {
    b.style.cssText = `${place(k)}width:${W / k}mm;height:${H / k}mm;column-count:${n};zoom:${k}`;
    if (b.scrollWidth <= b.clientWidth + 2 && b.scrollHeight <= b.clientHeight + 2) break;
  }
  return k;
}

// ===================== interface =====================
const TPL = { monde: ['Recto · Le monde', P => S.fmt === 'a3' ? enA3(world(P, true)) : mondeA4(P)], histoire: ['Verso · La petite histoire', P => S.fmt === 'a3' ? enA3(family(P)) : histoireA4(P)], coinL: ['Petit coin · paysage', P => coin(P, true)], coinP: ['Petit coin · portrait', P => coin(P, false)] };
let S = { tpl: 'monde', fmt: 'a4', P: JSON.parse(JSON.stringify(PRESETS.camille)) }; // fmt : format du recto verso, 'a4' ou 'a3'
const PHOTOS = {};
let FP = 0; // fond perdu en mm (rendu d'impression uniquement)
const SITE = !window.claude && /^https?:$/.test(location.protocol); // site public : commande au lieu de l'impression libre
let OFFRE = null;
let BR = null, CONTRIB = [], BROUILLONS = false; // brouillon enregistré { jeton, invite }, messages reçus, service disponible
const $ = s => document.querySelector(s);

const ETAPES = ['Pour qui ?', 'La tribu', 'Les photos', 'Sa vie', 'Lieux et voyages', 'Les mots', 'Les thèmes'];
const THEMES = [['quotidien', 'La vie de tous les jours'], ['cinema', 'Le cinéma'], ['musique', 'La musique'], ['sport', 'Le sport et les exploits'], ['inventions', 'Les sciences et les inventions']];
const PAYS_COURANTS = ['France', 'Espagne', 'Italie', 'Portugal', 'Grèce', 'Royaume-Uni', 'Allemagne', 'Belgique', 'Suisse', 'Pays-Bas', 'Croatie', 'Maroc', 'Tunisie', 'Turquie', 'Émirats arabes unis', 'États-Unis', 'Canada', 'Japon', 'Thaïlande', 'Île Maurice'];
// Idées proposées : un clic remplit le champ, tout reste modifiable.
function idees(P) {
  const Y = DATA[P.annee].year, age = THIS - Y, e = P.genre === 'f' ? 'e' : '', an = n => Math.min(Y + n, THIS);
  const enfant = [[1, 'Tes premiers pas'], [2, 'Ton premier voyage en avion'], [3, 'Ta première rentrée des classes'], [4, 'Tu apprends à nager'], [5, 'À vélo sans les petites roues'], [6, 'Ta première dent de lait tombée'], [7, 'Ton premier instrument de musique']];
  const adulte = [[18, 'Tes 18 ans'], [22, 'Ton premier emploi'], [27, 'Notre rencontre'], [30, 'Notre mariage'], [32, 'Tu deviens parent'], [40, 'Tes 40 ans']];
  return {
    jalons: (age > 17 ? adulte : enfant).filter(j => Y + j[0] <= THIS).map(j => `${an(j[0])} | ${j[1]}`),
    souvenir: [`${Y} a transformé nos vies pour toujours.`, `Le jour de ton arrivée, toute la famille a souri.`, `Depuis ${Y}, la maison est plus joyeuse.`, `Tu nous fais rire tous les jours.`],
    anecdote: [`Ton premier mot : …`, `Ton doudou s'appelait …`, `Petit${e}, tu voulais devenir …`, `Ta chanson préférée : …`],
    message: [`Je veux encore ${age} années de câlins !`, `Continue à nous apporter du bonheur tous les jours.`, `Je t'aime jusqu'à la Lune et retour.`, `Je t'aime même quand tu m'embêtes !`, `Tellement fiers de toi, aujourd'hui et pour toujours.`],
  };
}
const puces = (cible, L, mode) => `<div class="sugs"><span>Des idées :</span>${L.map(x => `<button class="chip" data-sug="${cible}"${mode ? ` data-mode="${mode}"` : ''} data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div>`;
function form() {
  const P = S.P, v = k => esc(P[k]), opt = (val, lab, cur) => `<option value="${val}"${String(cur) === String(val) ? ' selected' : ''}>${lab}</option>`, I = idees(P);
  const pays = paysDe(P), themes = Array.isArray(P.themes) && P.themes.length ? P.themes : THEMES.map(t => t[0]);
  const blocs = [
    `<p class="hint">Commence par l'essentiel : la planche se compose à droite au fur et à mesure.</p>
    <div class="row r2"><div><label for="f-prenom">Prénom</label><input id="f-prenom" data-k="prenom" value="${v('prenom')}" autocomplete="off"></div>
    <div><label for="f-annee">Année de naissance</label><select id="f-annee" data-k="annee" data-n="1">${Object.keys(DATA).map(y => opt(y, y, P.annee)).join('')}</select></div></div>
    <div class="row r3"><div><label for="f-jour">Jour</label><input id="f-jour" data-k="jour" inputmode="numeric" value="${v('jour')}" placeholder="12"></div>
    <div><label for="f-mois">Mois</label><select id="f-mois" data-k="mois"><option value="">?</option>${MOIS.map((m, i) => opt(i, m, P.mois)).join('')}</select></div>
    <div><label for="f-genre">Accord</label><select id="f-genre" data-k="genre">${opt('m', 'né', P.genre)}${opt('f', 'née', P.genre)}</select></div></div>
    <div class="row r2"><div><label for="f-heure">Heure de naissance</label><input id="f-heure" data-k="heure" value="${v('heure')}" placeholder="13 h 32"></div>
    <div><label for="f-lieu">Ville de naissance</label><input id="f-lieu" data-k="lieu" value="${v('lieu')}"></div></div>
    <p class="hint">Années ouvertes : ${Object.keys(DATA).join(', ')}. Avec le jour exact, la planche indique le jour de la semaine et le nombre de jours vécus.</p>`,

    `<p class="hint">Quatre personnes au plus : les parents en haut, les enfants en bas par exemple. Écris les noms comme ${esc(P.prenom) || 'il'} les dit : Papa, Maman, Mamie… Ajoute un portrait pour chacun : il sert aussi de timbre sur sa carte postale.</p>
    ${P.tribu.map((t, i) => `<div class="row r3"><div><label for="t-n${i}">${i < 2 ? 'Haut' : 'Bas'} ${i % 2 + 1}</label><input id="t-n${i}" data-t="${i}" data-k="nom" value="${esc(t.nom)}" placeholder="Prénom"></div><div><label for="t-d${i}">Détail</label><input id="t-d${i}" data-t="${i}" data-k="detail" value="${esc(t.detail)}" placeholder="au piano"></div><div><label for="t-a${i}">Né en</label><input id="t-a${i}" data-t="${i}" data-k="annee" inputmode="numeric" value="${esc(t.annee)}"></div></div>
    <label for="p-t${i}">Portrait${t.nom ? ' de ' + esc(t.nom) : ''}</label><input id="p-t${i}" type="file" accept="image/*" data-p="t${i}"><span class="pq" id="pq-t${i}" aria-live="polite"></span>`).join('')}
    <label for="f-moi">Qui reçoit la planche, dans cette tribu ?</label><select id="f-moi" data-k="moi">${P.tribu.map((t, i) => opt(i, esc(t.nom) || 'case ' + (i + 1), P.moi)).join('')}</select>
    <label for="f-accueil">Comité d'accueil (une phrase)</label><textarea id="f-accueil" data-k="accueil">${v('accueil')}</textarea>`,

    `<p class="hint">Trois photos : bébé, avec un proche, aujourd'hui, d'au moins 1 000 pixels de côté pour une impression nette. Pendant la composition, elles restent dans ton navigateur. À la commande, elles servent à fabriquer ta planche, puis elles sont supprimées.</p>
    ${[['Bébé', 'la toute première'], ['Avec un proche', 'ou dans un lieu qui compte'], [`Aujourd'hui`, 'la plus récente']].map((x, i) => `<div class="row r2"><div><label for="p-${i}">${x[0]}</label><input id="p-${i}" type="file" accept="image/*" data-p="${i}"><span class="pq" id="pq-${i}" aria-live="polite"></span></div><div><label for="c-${i}">Légende</label><input id="c-${i}" data-c="${i}" value="${esc(P.caps[i])}"></div></div>`).join('')}
    <p class="hint">Les légendes laissées vides se remplissent toutes seules (en gris).</p>`,

    `<label for="f-jalons">Les grandes étapes, une par ligne : année | texte</label><textarea id="f-jalons" data-k="jalons" style="min-height:130px" placeholder="2020 | Ta première rentrée des classes">${v('jalons')}</textarea>
    ${puces('f-jalons', I.jalons, 'ligne')}
    <p class="hint">Un clic ajoute la ligne avec une année probable : corrige-la. Cinq à sept étapes donnent une belle frise.</p>`,

    `<p class="hint">Deux lieux qui comptent : la distance et le décalage horaire se calculent tout seuls.</p>
    <div class="row r2"><div><label for="f-lieuA">Lieu 1</label><input id="f-lieuA" data-k="lieuA" value="${v('lieuA')}" placeholder="Vannes"></div><div><label for="f-lieuB">Lieu 2</label><input id="f-lieuB" data-k="lieuB" value="${v('lieuB')}" placeholder="Dubaï"></div></div>
    <div class="row r2"><div><label for="f-trajet">Trajet (A → B)</label><input id="f-trajet" data-k="trajet" value="${v('trajet')}"></div><div><label for="f-anneeDepart">Année du départ</label><input id="f-anneeDepart" data-k="anneeDepart" value="${v('anneeDepart')}"></div></div>
    <label for="f-passagers">Passagers</label><input id="f-passagers" data-k="passagers" value="${v('passagers')}">
    <label for="f-carteInfo">Ligne technique de la carte</label><input id="f-carteInfo" data-k="carteInfo" value="${v('carteInfo')}">
    <label for="f-carteNote">Note manuscrite de la carte</label><input id="f-carteNote" data-k="carteNote" value="${v('carteNote')}">
    <label for="f-pays">Pays déjà visités${pays.length ? ' : ' + pays.length : ''}</label><textarea id="f-pays" data-k="pays" placeholder="France, Italie, Maroc…">${v('pays')}</textarea>
    <div class="sugs"><span>Coche les pays :</span>${PAYS_COURANTS.map(x => `<button class="chip" data-pays="${esc(x)}" aria-pressed="${pays.includes(x)}">${esc(x)}</button>`).join('')}</div>`,

    `<label for="f-souvenir">Le souvenir de la famille, en une phrase</label><textarea id="f-souvenir" data-k="souvenir">${v('souvenir')}</textarea>
    ${puces('f-souvenir', I.souvenir)}
    <label for="f-anecdote">Une anecdote racontée par un proche</label><textarea id="f-anecdote" data-k="anecdote">${v('anecdote')}</textarea>
    ${puces('f-anecdote', I.anecdote)}
    <label for="f-clin">Clin d'œil manuscrit (au recto)</label><input id="f-clin" data-k="clin" value="${v('clin')}">
    <label>Le courrier des proches : trois cartes postales</label>
    ${BR ? `<div class="inv"><b>Invite les proches à écrire leur mot</b><span>Ce lien ne montre pas la planche. Chacun écrit son prénom et un message court.</span><div class="btns"><button class="btn" data-copie="${location.origin}/mot/?i=${BR.invite}">Copier le lien d'invitation</button><button class="btn" id="b-recharger">Voir les nouveaux messages</button></div>
    ${CONTRIB.length ? CONTRIB.map(c => `<div class="ctb"><b>${esc(c.de)}</b><p>${esc(c.message)}</p><div class="btns">${[0, 1, 2].map(i => `<button class="btn" data-pose="${c.id}:${i}">Carte ${i + 1}</button>`).join('')}<button class="btn" data-ote="${c.id}">Supprimer</button></div></div>`).join('') : '<span>Aucun message reçu pour l\'instant.</span>'}</div>` : SITE && BROUILLONS ? `<p class="hint">Enregistre ton brouillon pour obtenir un lien d'invitation : les proches écriront leur mot eux-mêmes.</p>` : ''}
    ${P.messages.map((g, i) => `<div class="row" style="grid-template-columns:1fr 2fr"><div><label for="m-d${i}">De</label><input id="m-d${i}" data-m="${i}" data-k="de" value="${esc(g.de)}"></div><div><label for="m-t${i}">Message</label><textarea id="m-t${i}" data-m="${i}" data-k="t" maxlength="160">${esc(g.t)}</textarea></div></div>`).join('')}
    ${puces('msg', I.message)}
    <p class="hint">Un clic remplit la première carte encore vide.</p>`,

    `<p class="hint">Choisis ce qui lui parle : les blocs du recto A4 suivent tes choix. Tout décoché revient à tout garder.</p>
    <div class="sugs th">${THEMES.map(t => `<button class="chip" data-theme="${t[0]}" aria-pressed="${themes.includes(t[0])}">${t[1]}</button>`).join('')}</div>
    <p class="hint">L'année en douze mois et la une du journal restent toujours. En A3, la planche garde tous ses blocs.</p>
    <label>L'emblème en pied de planche</label>
    <div class="embs">${[['a', 'Le soleil'], ['b', 'Les écailles']].map(e => `<button class="emb" data-emb="${e[0]}" aria-pressed="${(P.embleme || 'a') === e[0]}">${embleme(e[0], 0, 'lge')}<span>${e[1]}</span></button>`).join('')}</div>
    <label for="f-ref76">Libellé de 1976 dans la comparaison (planche 2017, A3)</label><input id="f-ref76" data-k="ref76" value="${v('ref76')}" placeholder="l'année de Papa">`,
  ];
  const n = Math.min(Math.max(+S.etape || 0, 0), ETAPES.length - 1), un = i => `<fieldset><legend>${i + 1} · ${ETAPES[i]}</legend>${blocs[i]}</fieldset>`;
  $('#form').innerHTML = `<div class="etapes"><div class="pts">${ETAPES.map((t, i) => `<button class="pt" data-etape="${i}" aria-current="${!S.tout && i === n}" aria-label="Étape ${i + 1} : ${t}">${i + 1}</button>`).join('')}</div><button class="lien" data-tout="1">${S.tout ? 'Revenir au pas à pas' : 'Tout afficher'}</button></div>
  ${S.tout ? ETAPES.map((t, i) => un(i)).join('') : `${un(n)}<div class="nav2">${n ? `<button class="btn" data-etape="${n - 1}">Précédent</button>` : '<span></span>'}${n < ETAPES.length - 1 ? `<button class="btn go" data-etape="${n + 1}">Suivant : ${ETAPES[n + 1]}</button>` : `<span class="hint">C'est prêt : relis ta planche à droite.</span>`}</div>`}`;
  aides();
}
function tabs() {
  $('#tabs').innerHTML = Object.entries(TPL).map(([k, t]) => `<button class="btn" data-tpl="${k}" aria-pressed="${S.tpl === k}">${t[0]}</button>`).join('')
    + (S.tpl.startsWith('coin') ? '' : `<span class="fmt">Format ${['a4', 'a3'].map(f => `<button class="btn" data-fmt="${f}" aria-pressed="${S.fmt === f}">${f.toUpperCase()}</button>`).join('')}</span>`);
}
function fitZoom() {
  const sh = $('#out .sheet'); if (!sh) return;
  if (document.body.classList.contains('rendu')) return document.documentElement.style.setProperty('--z', 1);
  const w = +sh.dataset.w * 3.7795, avail = $('.main').clientWidth - 32;
  document.documentElement.style.setProperty('--z', Math.min(1, avail / w).toFixed(4));
}
function aides() { // valeurs déduites affichées en gris dans les champs vides
  const A = complet(S.P), mettre = (id, v) => { const el = document.getElementById(id); if (el) el.placeholder = v || ''; };
  for (const k of ['accueil', 'trajet', 'passagers', 'carteInfo', 'carteNote']) mettre('f-' + k, A[k]);
  A.caps.forEach((c, i) => mettre('c-' + i, c)); A.messages.forEach((m, i) => mettre('m-d' + i, m.de));
}
function draw() {
  $('#out').innerHTML = TPL[S.tpl][1](S.P); aides();
  const sh = $('#out .sheet');
  $('#pg').textContent = `@page{size:${+sh.dataset.w + 2 * FP}mm ${+sh.dataset.h + 2 * FP}mm;margin:0}`;
  fitZoom();
  const k = fitCoin($('#out'));
  $('#status').textContent = `${TPL[S.tpl][0]} · ${sh.dataset.w} × ${sh.dataset.h} mm${k ? ' · échelle auto ' + Math.round(k * 100) + ' %' : ''}`;
  if (SITE) { offres(); try { localStorage.setItem('lba3', JSON.stringify(S)); } catch (err) {} if (BR) { clearTimeout(tSauve); tSauve = setTimeout(() => sauver(true), 2500); } }
}
let timer; const later2 = () => { clearTimeout(timer); timer = setTimeout(draw, 120); };

document.addEventListener('input', e => {
  const t = e.target, P = S.P;
  if (t.dataset.p !== undefined) { const f = t.files && t.files[0]; if (f) lirePhoto(f, t.dataset.p, d => { PHOTOS[t.dataset.p] = d; draw(); }); return; }
  if (t.dataset.t !== undefined) P.tribu[+t.dataset.t][t.dataset.k] = t.value;
  else if (t.dataset.m !== undefined) P.messages[+t.dataset.m][t.dataset.k] = t.value;
  else if (t.dataset.c !== undefined) P.caps[+t.dataset.c] = t.value;
  else if (t.dataset.k) P[t.dataset.k] = t.dataset.n ? +t.value : t.value;
  else return;
  later2();
});
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.tpl) { S.tpl = b.dataset.tpl; tabs(); draw(); }
  if (b.dataset.fmt) { S.fmt = b.dataset.fmt; tabs(); draw(); }
  if (b.dataset.preset) { S.P = JSON.parse(JSON.stringify(PRESETS[b.dataset.preset])); for (const k in PHOTOS) delete PHOTOS[k]; form(); draw(); }
  if (b.dataset.etape !== undefined) { S.etape = +b.dataset.etape; S.tout = false; form(); $('.side').scrollTo({ top: 0 }); }
  if (b.dataset.tout) { S.tout = !S.tout; form(); }
  if (b.dataset.sug) { // une idée cliquée remplit le champ (ou ajoute une ligne) ; pour le courrier, la première carte vide
    const el = b.dataset.sug === 'msg' ? [0, 1, 2].map(i => document.getElementById('m-t' + i)).find(x => x && !x.value.trim()) : document.getElementById(b.dataset.sug);
    if (el) { el.value = b.dataset.mode === 'ligne' ? (el.value.trim() ? el.value.trim() + '\n' : '') + b.dataset.v : b.dataset.v; el.dispatchEvent(new Event('input', { bubbles: true })); el.focus(); }
  }
  if (b.dataset.emb) { S.P.embleme = b.dataset.emb; form(); draw(); }
  if (b.dataset.pays) { const L = paysDe(S.P), x = b.dataset.pays; S.P.pays = (L.includes(x) ? L.filter(y => y !== x) : [...L, x]).join(', '); form(); draw(); }
  if (b.dataset.theme) { const tous = THEMES.map(t => t[0]), L = Array.isArray(S.P.themes) && S.P.themes.length ? S.P.themes : tous, x = b.dataset.theme, N = L.includes(x) ? L.filter(y => y !== x) : [...L, x]; S.P.themes = N.length === tous.length ? [] : N; form(); draw(); }
  if (b.id === 'commander') commander();
  if (b.id === 'b-sauver') sauver(false);
  if (b.dataset.copie) copier(b);
  if (b.id === 'b-recharger' && BR) { try { CONTRIB = (await rpc('lba_brouillon_lire', { p_jeton: BR.jeton })).contributions || []; } catch (err) {} form(); }
  if (b.dataset.pose) { const [id, i] = b.dataset.pose.split(':'), c = CONTRIB.find(x => String(x.id) === id); if (c) { S.P.messages[+i] = { de: c.de, t: c.message }; form(); draw(); } }
  if (b.dataset.ote && BR) { try { await rpc('lba_contribution_supprimer', { p_jeton: BR.jeton, p_id: +b.dataset.ote }); CONTRIB = CONTRIB.filter(x => String(x.id) !== b.dataset.ote); } catch (err) {} form(); }
  if (b.id === 'print') { try { window.print(); } catch (err) {} }
  if (b.id === 'save') {
    const sh = $('#out .sheet'), css = [...document.querySelectorAll('style')].map(s => s.textContent).join('\n');
    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Almanach ${esc(S.P.prenom)} ${S.P.annee}</title><style>${css}\nbody{background:#fff;margin:0}.sheet{zoom:1!important;box-shadow:none}</style></head><body>${$('#defs').outerHTML}${sh.outerHTML}</body></html>`;
    const name = `almanach-${(S.P.prenom || 'prenom').normalize('NFD').replace(/[^a-zA-Z0-9]/g, '').toLowerCase()}-${S.P.annee}-${S.tpl}.html`;
    try { await DL.save({ filename: name, data: new Blob([html], { type: 'text/html' }) }); $('#status').textContent = 'Fichier imprimable enregistré : ouvre-le puis Imprimer > Enregistrer en PDF.'; }
    catch (err) { $('#status').textContent = 'Enregistrement annulé ou refusé.'; }
  }
});
addEventListener('resize', fitZoom);

// Qualité minimale : le plus grand côté doit compter assez de pixels pour être net à l'impression (photos de l'album : 1000 ; portraits : 500).
const QUALITE = k => (String(k).startsWith('t') ? 500 : 1000);
function lirePhoto(f, cle, cb) {
  const u = URL.createObjectURL(f), im = new Image(), dire2 = (txt, ok) => { const el = document.getElementById('pq-' + cle); if (el) { el.textContent = txt; el.dataset.ok = ok ? '1' : '0'; } };
  im.onload = () => {
    const w = im.naturalWidth, h = im.naturalHeight, grand = Math.max(w, h), min = QUALITE(cle);
    URL.revokeObjectURL(u);
    if (grand < min) { const champ = document.querySelector(`[data-p="${cle}"]`); if (champ) champ.value = ''; return dire2(`Photo trop petite pour être imprimée nettement (${w} × ${h} pixels). Choisis-en une d'au moins ${min} pixels de côté, l'originale plutôt qu'une capture d'écran.`, false); }
    const k = Math.min(1, 1400 / grand), c = document.createElement('canvas');
    c.width = Math.round(w * k); c.height = Math.round(h * k);
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); cb(c.toDataURL('image/jpeg', .86));
    dire2(`Bonne qualité (${w} × ${h} pixels).`, true);
  };
  im.onerror = () => { URL.revokeObjectURL(u); dire2('Cette image ne peut pas être lue. Essaie un fichier JPEG ou PNG.', false); };
  im.src = u;
}

// ---------- brouillon et contributions des proches ----------
let tSauve;
const heure = () => new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
function etatBrouillon(msg) {
  $('#brouillon').hidden = !BROUILLONS;
  $('#b-sauver').textContent = BR ? 'Enregistrer' : 'Enregistrer mon brouillon';
  $('#b-lien').hidden = !BR; if (BR) $('#b-lien').dataset.copie = `${location.origin}/atelier/?b=${BR.jeton}`;
  $('#b-info').textContent = msg || (BR ? 'Brouillon enregistré. Garde son lien pour le retrouver, sans les photos.' : 'Pour reprendre plus tard et inviter les proches à écrire leur mot.');
}
async function sauver(auto) {
  try {
    const d = await rpc('lba_brouillon_enregistrer', { p_jeton: BR ? BR.jeton : null, p_tpl: S.tpl, p_composition: S.P }), neuf = !BR;
    BR = d; history.replaceState(null, '', `?b=${d.jeton}`); try { localStorage.setItem('lba-b', d.jeton); } catch (err) {}
    etatBrouillon(`Brouillon enregistré à ${heure()}. Les photos ne sont pas conservées dans le brouillon.`);
    if (neuf) form();
  } catch (err) { if (!auto) etatBrouillon('Enregistrement impossible pour le moment. Réessaie dans un instant.'); }
}
async function ouvrirBrouillon(jeton, discret) {
  try {
    const d = await rpc('lba_brouillon_lire', { p_jeton: jeton });
    if (!d) { if (!discret) etatBrouillon('Ce brouillon est introuvable ou a expiré.'); try { localStorage.removeItem('lba-b'); } catch (err) {} return; }
    const P = d.composition;
    if (P && DATA[P.annee] && Array.isArray(P.tribu) && Array.isArray(P.messages) && Array.isArray(P.caps)) S = { tpl: TPL[d.tpl] ? d.tpl : S.tpl, fmt: S.fmt, P };
    BR = { jeton: d.jeton, invite: d.invite }; CONTRIB = d.contributions || [];
    history.replaceState(null, '', `?b=${d.jeton}`); form(); tabs(); draw(); etatBrouillon();
  } catch (err) { if (!discret) etatBrouillon('Ce brouillon ne peut pas être ouvert pour le moment.'); }
}
async function copier(b) {
  const t = b.dataset.copie, avant = b.textContent;
  try { if (navigator.share && b.dataset.partage) await navigator.share({ url: t }); else await navigator.clipboard.writeText(t); b.textContent = 'Lien copié'; }
  catch (err) { prompt('Copie ce lien :', t); }
  setTimeout(() => { b.textContent = avant; }, 1800);
}

// ---------- commande (site public) ----------
const euro = c => (c / 100).toFixed(2).replace('.', ',') + ' €';
function offres() {
  if (!OFFRE) return;
  const coinT = S.tpl.startsWith('coin'), p = OFFRE.prix, cur = $('#produit').value;
  const L = coinT ? [['coin', `Le petit coin imprimé, ${euro(p.coin)}`], ['fichier', `Le fichier à imprimer soi-même, ${euro(p.fichier)}`]]
    : [['planche', `La planche recto verso ${S.fmt.toUpperCase()} imprimée, ${euro(S.fmt === 'a3' ? p.plancheA3 : p.planche)}`], ['fichier', `Le fichier recto verso ${S.fmt.toUpperCase()} à imprimer soi-même, ${euro(p.fichier)}`]];
  $('#produit').innerHTML = L.map(([v, t]) => `<option value="${v}"${v === cur ? ' selected' : ''}>${t}</option>`).join('');
  const imp = $('#produit').value !== 'fichier';
  $('#cmdinfo').textContent = OFFRE.ouvert ? (imp ? `Livraison ${euro(OFFRE.port)} en plus, adresse demandée à l'étape suivante.` : 'Fichier PDF disponible juste après le paiement.') : 'Les commandes ouvrent bientôt. Ta planche reste enregistrée dans ce navigateur.';
  $('#commander').disabled = !OFFRE.ouvert || !$('#bat').checked;
}
async function commander() {
  const b = $('#commander'); b.disabled = true; $('#cmdinfo').textContent = 'Préparation de ta commande…';
  try {
    const r = await fetch('/api/commande', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ produit: $('#produit').value, tpl: S.tpl, format: S.fmt, composition: S.P, photos: PHOTOS }) });
    const d = await r.json().catch(() => ({}));
    if (r.ok && d.url) { location.href = d.url; return; }
    $('#cmdinfo').textContent = d.message || 'La commande n\'a pas pu être créée. Réessaie dans un instant.';
  } catch (err) { $('#cmdinfo').textContent = 'Connexion impossible. Réessaie dans un instant.'; }
  b.disabled = false;
}
document.addEventListener('change', e => { if (e.target.id === 'produit' || e.target.id === 'bat') offres(); });

// ---------- rendu d'impression (appelé par le serveur, voir api/_lib.js) ----------
window.rendu = async ({ P, demo, photos, tpl, fp, donnees, fmt }) => {
  P = demo ? PRESETS[demo] : P;
  if (P && donnees) DATA[P.annee] = donnees; // fiche lue dans la base par le serveur
  const pages = [].concat(tpl); tpl = pages[0];
  if (!P || !DATA[P.annee] || !pages.every(t => TPL[t])) throw new Error('composition inconnue');
  S = { tpl, fmt: fmt === 'a3' ? 'a3' : 'a4', P: Object.assign(JSON.parse(JSON.stringify(PRESETS.vide)), JSON.parse(JSON.stringify(P))) };
  for (const k in PHOTOS) delete PHOTOS[k]; Object.assign(PHOTOS, photos || {});
  FP = +fp || 0; document.documentElement.style.setProperty('--fp', FP + 'mm'); document.body.classList.add('rendu');
  if (document.fonts && document.fonts.ready) await document.fonts.ready;
  draw();
  if (pages.length > 1) { $('#out').innerHTML = pages.map(t => TPL[t][1](S.P)).join(''); fitCoin($('#out')); }
  await Promise.all([...document.images].map(i => i.decode ? i.decode().catch(() => {}) : 0));
  const sh = $('#out .sheet');
  return { w: +sh.dataset.w + 2 * FP, h: +sh.dataset.h + 2 * FP, pages: pages.length };
};

// état conservé si la page est republiée pendant la saisie (sans les photos)
let DL = null;
function start(d) {
  if (SITE && !(d && d.P)) { try { d = JSON.parse(localStorage.getItem('lba3')); } catch (err) {} }
  if (d && d.P && DATA[d.P.annee] && Array.isArray(d.P.tribu) && Array.isArray(d.P.messages) && Array.isArray(d.P.caps)) S = { tpl: TPL[d.tpl] ? d.tpl : 'monde', fmt: d.fmt === 'a3' ? 'a3' : 'a4', P: d.P };
  form(); tabs(); draw();
  chargerAnnees().then(ok => { if (!ok) return; if (!DATA[S.P.annee]) S.P.annee = +Object.keys(DATA).at(-1); form(); draw(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  if (SITE) { // les brouillons n'apparaissent que si le service répond
    rpc('lba_invitation_lire', { p_invite: '00000000-0000-0000-0000-000000000000' }).then(() => {
      BROUILLONS = true; etatBrouillon(); form();
      let j = new URLSearchParams(location.search).get('b'); const lien = !!j; try { j = j || localStorage.getItem('lba-b'); } catch (err) {}
      if (j && /^[0-9a-f-]{36}$/.test(j)) ouvrirBrouillon(j, !lien);
    }).catch(() => {});
  }
  if (SITE) { $('#cmd').hidden = false; fetch('/api/commande').then(r => r.json()).then(o => { OFFRE = o; offres(); }).catch(() => { $('#cmd').hidden = true; }); }
  else if (window.self === window.top) $('#print').hidden = false;
  window.claude?.use?.('downloads').then(x => { if (x) { DL = x; $('#save').hidden = false; } }).catch(() => {});
}
window.claude?.hot?.snapshot?.(() => S);
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
