// Exemples réels de la famille : jamais inclus dans le site public (voir build2.py, FAMILLE=1).
Object.assign(PRESETS, {
  mickael: { prenom: 'Mickaël', annee: 1976, mois: 6, jour: '', heure: '', lieu: '', genre: 'm',
    tribu: [{ nom: 'Mickaël', detail: '1976', annee: '', icone: 'photo' }, { nom: 'Darya', detail: 'ton épouse', annee: '', icone: 'photo' }, { nom: 'Louise', detail: 'née en 2014 · au piano', annee: 2014, icone: 'i-piano' }, { nom: 'Raphaël', detail: 'né en 2017 · à la batterie', annee: 2017, icone: 'i-drums' }],
    moi: 0, accueil: '', jalons: `2014 | Naissance de Louise\n2017 | Raphaël, et le départ pour Dubaï`,
    lieuA: 'Bretagne', lieuB: 'Dubaï', trajet: 'PAR → DXB', anneeDepart: '2017', passagers: 'Mickaël, Darya, Louise, Raphaël', carteInfo: 'PLUS DE 5 000 KM · 7 H DE VOL', carteNote: `En 1976, les Émirats arabes unis n'ont que 5 ans.`,
    caps: ['Moi, 1976', 'Chez nous', 'Nous quatre, ' + THIS], souvenir: '', anecdote: '', clin: '', ref76: '',
    messages: [{ de: 'Darya', t: '' }, { de: 'Louise', t: '' }, { de: 'Raphaël', t: '' }] },
  raphael: { prenom: 'Raphaël', annee: 2017, mois: '', jour: '', heure: '', lieu: '', genre: 'm',
    tribu: [{ nom: 'Papa', detail: 'Mickaël', annee: '', icone: 'photo' }, { nom: 'Maman', detail: 'Darya', annee: '', icone: 'photo' }, { nom: 'Louise', detail: '2014 · piano', annee: 2014, icone: 'i-piano' }, { nom: 'Toi', detail: '2017 · batterie', annee: '', icone: 'i-drums' }],
    moi: 3, accueil: `Papa : Mickaël · Maman : Darya. Ta grande sœur Louise, née en 2014, a fêté ses 3 ans l'année de ton arrivée.`, jalons: `2017 | La famille s'installe à Dubaï`,
    lieuA: 'Bretagne', lieuB: 'Dubaï', trajet: 'PAR → DXB', anneeDepart: '2017', passagers: 'Papa, Maman, Louise (3 ans), toi (bébé)', carteInfo: 'PLUS DE 5 000 KM · 7 H DE VOL', carteNote: `Midi en Bretagne, c'est 14 h à Dubaï l'été et 15 h l'hiver.`,
    caps: ['Moi, tout neuf', 'Louise, 3 ans, et moi', `Moi, aujourd'hui`], souvenir: '', anecdote: '', clin: `Deux marins bretons sur les timbres : c'est ton côté Bretagne.`, ref76: `l'année de Papa`,
    messages: [{ de: 'Papa', t: '' }, { de: 'Maman', t: '' }, { de: 'Louise', t: '' }] }
});
