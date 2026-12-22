// Exemples réels de la famille : jamais inclus dans le site public (voir build2.py, FAMILLE=1).
Object.assign(PRESETS, {
  mickael: { prenom: 'Mickaël', annee: 1976, mois: 6, jour: '', heure: '', lieu: '', genre: 'm',
    tribu: [{ nom: 'Mickaël', detail: '1976', annee: '', icone: 'photo' }, { nom: 'Darya', detail: 'ton épouse', annee: '', icone: 'photo' }, { nom: 'Louise', detail: 'née en 2014 · au piano', annee: 2014, icone: 'i-piano' }, { nom: 'Raphaël', detail: 'né en 2017 · à la batterie', annee: 2017, icone: 'i-drums' }],
    moi: 0, accueil: '', jalons: `2014 | Naissance de Louise\n2017 | Raphaël, et le départ pour Dubaï`,
    lieuA: 'Bretagne', lieuB: 'Dubaï', trajet: 'PAR → DXB', anneeDepart: '2017', passagers: 'Mickaël, Darya, Louise, Raphaël', carteInfo: 'PLUS DE 5 000 KM · 7 H DE VOL', carteNote: `En 1976, les Émirats arabes unis n'ont que 5 ans.`,
    caps: ['Moi, 1976', 'Chez nous', 'Nous quatre, ' + THIS], souvenir: '', anecdote: '', clin: '', ref76: '',
    messages: [{ de: 'Darya', t: '' }, { de: 'Louise', t: '' }, { de: 'Raphaël', t: '' }] },
  raphael: { prenom: 'Raphaël', annee: 2017, mois: 6, jour: '23', heure: '13 h 32', lieu: 'Neuilly-sur-Seine', genre: 'm',
    tribu: [{ nom: 'Papa', detail: 'Mickaël', annee: '', icone: 'photo' }, { nom: 'Maman', detail: 'Darya', annee: '', icone: 'photo' }, { nom: 'Louise', detail: '2014 · piano', annee: 2014, icone: 'i-piano' }, { nom: 'Toi', detail: '2017 · batterie', annee: '', icone: 'i-drums' }],
    moi: 3, accueil: `Papa : Mickaël · Maman : Darya. Ta grande sœur Louise, née en 2014, a fêté ses 3 ans l'année de ton arrivée.`, jalons: `2017 | La famille s'installe à Dubaï\n2018 | Première visite en Russie\n2020 | Première rentrée des classes\n2021 | À vélo sans les petites roues (avril)\n2026 | Installation à Vannes`,
    pays: 'France, Géorgie, Russie, Oman, Île Maurice, Ouzbékistan, Indonésie (Bali), Portugal, Grèce, Italie, Slovénie, Serbie, Singapour, Émirats arabes unis, Norvège, Croatie',
    lieuA: 'Vannes', lieuB: 'Dubaï', trajet: 'PAR → DXB', anneeDepart: '2017', passagers: 'Papa, Maman, Louise (3 ans), toi (bébé)', carteInfo: '', carteNote: '',
    caps: ['Moi, tout neuf', 'Louise, 3 ans, et moi', `Moi, aujourd'hui`], souvenir: `2017 a transformé nos vies pour toujours !!`, anecdote: '', clin: `Deux marins bretons sur les timbres : c'est ton côté Bretagne.`, ref76: `l'année de Papa`,
    messages: [{ de: 'Papa', t: `Je veux au moins encore 9 années de Câlins ! Je t'aime mon Poussin` }, { de: 'Maman', t: `Continue à nous apporter du Bonheur tous les jours mon Fils adoré` }, { de: 'Louise', t: `Je t'aime mon Choupinou même si tu es relou !` }] }
});
