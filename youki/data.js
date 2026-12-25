/* CONTENU DE YOUKI ACADEMY
   Pour ajouter un exercice : ajouter une ligne dans le monde voulu.
   Mots remplacés selon le chien actif : {n} prénom, {e} accord féminin,
   {il}/{Il} pronom, {la} pronom complément. */

const ex = (id, name, icon, diff, min, goal, steps, tips) => ({ id, name, icon, diff, min, goal, steps, tips });

const WORLDS = [
  { id: 'w1', name: 'Les premiers apprentissages', icon: 'paw', color: '#f7b267', text: 'Se comprendre et se faire confiance.', ex: [
    ex('prenom', 'Reconnaître son prénom', 'bell', 1, 2, '{n} tourne la tête dès son prénom.',
      ['Installez-vous dans une pièce calme, avec quelques petites friandises.', 'Attendez que {n} regarde ailleurs, puis dites son prénom une seule fois, d’une voix joyeuse.', 'Dès qu’{il} tourne la tête vers vous, dites « Oui ! » et récompensez.', 'Recommencez 5 fois, en changeant un peu de place.'],
      ['Ne répétez pas le prénom en boucle : il perdrait son sens.', 'Le prénom annonce toujours quelque chose d’agréable, jamais une gronderie.']),
    ex('oui', 'Le mot magique « Oui ! »', 'sound', 1, 2, '{n} comprend que « Oui ! » annonce une récompense.',
      ['Préparez 10 toutes petites friandises.', 'Dites « Oui ! » (ou utilisez le clicker), puis donnez aussitôt une friandise.', 'Attendez quelques secondes et recommencez, sans rien demander à {n}.', 'Quand {il} vous regarde avec espoir dès le « Oui ! », c’est gagné.'],
      ['Le mot vient toujours avant la friandise, jamais en même temps.', 'Choisissez un seul signal et gardez-le.']),
    ex('regard', 'Le regard complice', 'eye', 1, 2, '{n} cherche votre regard spontanément.',
      ['Gardez une friandise dans votre main fermée, le long du corps.', 'Attendez en silence. {n} va sentir la main, puis lever les yeux.', 'Au premier contact visuel, dites « Oui ! » et récompensez.', 'Allongez doucement : une seconde, puis deux, puis trois.'],
      ['Gardez un regard doux et clignez des yeux, un regard fixe peut intimider.', 'Certains shibas sont pudiques : un coup d’œil suffit largement au début.']),
    ex('assis', 'Assis', 'sit', 1, 3, '{n} s’assoit 3 fois sur 4 au premier signal.',
      ['Placez une friandise devant la truffe de {n}.', 'Montez lentement la main au-dessus de sa tête : ses fesses descendent toutes seules.', 'Dès qu’{il} est assis{e}, dites « Oui ! » et récompensez.', 'Après quelques réussites, dites « Assis » juste avant le geste.', 'Essayez avec la main vide, et récompensez de l’autre main.'],
      ['N’appuyez jamais sur son dos.', 'Si {il} recule, faites l’exercice près d’un mur ou baissez la main.']),
    ex('toucher', 'Touche ma main', 'hand', 1, 2, '{n} vient poser sa truffe dans votre paume.',
      ['Présentez votre paume ouverte à 10 cm de sa truffe.', 'Quand {n} vient la sentir et la touche, dites « Oui ! » et récompensez.', 'Éloignez un peu la main, à gauche puis à droite.', 'Ajoutez le mot « Touche » quand le geste est compris.'],
      ['Ne poussez pas la main vers sa truffe : c’est {n} qui choisit de venir.', 'Très utile pour guider un chien sans tirer ni porter.'])
  ] },
  { id: 'w2', name: 'L’obéissance', icon: 'target', color: '#ef8a3c', text: 'Des signaux clairs, appris en jouant.', ex: [
    ex('couche', 'Couché', 'down', 1, 3, '{n} se couche sur un geste de la main.',
      ['Demandez « Assis » sur un sol confortable.', 'Descendez une friandise de sa truffe jusqu’au sol, entre ses pattes.', 'Avancez-la lentement vers vous : {n} s’allonge pour la suivre.', 'Coudes au sol, dites « Oui ! » et récompensez au sol.', 'Ajoutez le mot « Couché » quand le mouvement est fluide.'],
      ['Un tapis aide beaucoup, surtout en hiver.', 'Récompensez les étapes : baisser la tête est déjà un progrès.']),
    ex('attends', 'Attends', 'stay', 2, 3, '{n} patiente 5 secondes sans bouger.',
      ['Demandez « Assis », puis montrez votre paume en disant « Attends ».', 'Comptez une seconde, dites « Oui ! » et récompensez sur place.', 'Passez à 2, 3 puis 5 secondes.', 'Faites un petit pas en arrière, revenez, récompensez.', 'Libérez toujours {n} avec un mot de fin, comme « C’est bon ! ».'],
      ['Augmentez la durée ou la distance, jamais les deux à la fois.', 'Si {n} se lève, l’étape était trop longue : raccourcissez.']),
    ex('rappel', 'Viens ! à la maison', 'come', 2, 3, '{n} accourt depuis une autre pièce.',
      ['Placez-vous à 2 mètres, accroupi et souriant.', 'Dites « {n}, viens ! » une seule fois.', 'Quand {il} arrive, faites la fête et donnez une très bonne friandise.', 'Augmentez la distance, puis appelez depuis une autre pièce.'],
      ['Ne rappelez jamais {n} pour quelque chose de désagréable.', 'Terminez toujours sur une arrivée réussie.']),
    ex('laisse', 'Tu laisses', 'bone', 2, 3, '{n} se détourne d’une friandise au sol.',
      ['Montrez une friandise, puis refermez la main.', 'Laissez {n} renifler ou lécher, sans rien dire.', 'Dès qu’{il} recule, dites « Oui ! » et donnez une friandise de l’autre main.', 'Ajoutez « Tu laisses », puis essayez la main ouverte, puis au sol sous votre main.'],
      ['Donnez toujours autre chose que l’objet laissé.', 'Ce signal protège {n} des aliments dangereux en promenade.']),
    ex('donne', 'Donne', 'ball', 2, 3, '{n} échange son jouet volontiers.',
      ['Jouez avec un jouet que {n} aime un peu, pas son préféré.', 'Présentez une friandise près de sa truffe en disant « Donne ».', 'Quand {il} lâche, dites « Oui ! » et donnez la friandise.', 'Rendez le jouet aussitôt : donner ne veut pas dire perdre.'],
      ['Ne tirez pas et n’ouvrez pas sa gueule.', 'Si {n} grogne ou se fige, arrêtez et faites-vous aider par un éducateur bienveillant.'])
  ] },
  { id: 'w3', name: 'Les promenades', icon: 'walk', color: '#d9742b', text: 'Explorer dehors, le nez au vent.', ex: [
    ex('harnais', 'Enfiler le harnais', 'heart', 1, 2, '{n} passe la tête dans le harnais {soi}.',
      ['Posez le harnais au sol et récompensez {n} quand {il} le sent.', 'Tenez l’ouverture et présentez une friandise de l’autre côté.', 'Laissez {n} avancer la tête sans pousser le harnais.', 'Fermez la boucle, récompensez, puis retirez-le tout de suite.'],
      ['Un harnais en Y laisse les épaules libres.', 'Vérifiez l’ajustement : deux doigts passent dessous, sans que {n} puisse en sortir.']),
    ex('laisseint', 'La laisse détendue au salon', 'leash', 2, 3, '10 pas avec une laisse souple.',
      ['Mettez le harnais et la laisse à la maison.', 'Faites un pas. Si la laisse reste souple, dites « Oui ! » et récompensez contre votre jambe.', 'Passez à 3 pas, puis 5, puis 10.', 'Si la laisse se tend, arrêtez-vous et attendez qu’elle se détende.'],
      ['Récompensez au niveau de votre jambe, là où vous voulez {la} voir.', 'Ne donnez jamais de coup de laisse.']),
    ex('laisseext', 'Marcher calmement dehors', 'walk', 2, 5, 'Une rue calme sans tirer.',
      ['Choisissez un endroit tranquille et laissez {n} renifler 2 minutes.', 'Marchez en récompensant souvent quand la laisse est souple.', 'Changez de direction avec un joyeux « Par ici ! ».', 'Alternez une minute de marche et une minute de reniflage libre.'],
      ['Renifler fatigue agréablement et apaise : c’est une vraie récompense.', 'Une promenade calme de 10 minutes vaut mieux qu’une longue promenade tendue.']),
    ex('stop', 'S’arrêter au trottoir', 'stay', 2, 4, '{n} s’arrête avec vous au bord de la route.',
      ['Approchez lentement d’un trottoir calme.', 'Arrêtez-vous et dites « Stop » d’une voix posée.', 'Quand {n} s’arrête aussi, récompensez.', 'Traversez seulement après votre « C’est bon ! ».'],
      ['Gardez la laisse courte mais souple près des voitures.', 'Faites-le à chaque trottoir : la routine fait tout le travail.']),
    ex('rappelext', 'Le rappel en longe', 'come', 3, 5, '{n} revient malgré une petite distraction.',
      ['Allez dans un endroit clôturé ou attachez une longe de 5 à 10 m au harnais.', 'Laissez {n} explorer, puis appelez-{la} quand {il} n’est pas trop occupé{e}.', 'Reculez de quelques pas en l’encourageant.', 'Grande fête à l’arrivée, puis renvoyez-{la} explorer.'],
      ['Beaucoup de shibas ont un fort instinct de chasse : ne détachez pas {n} dans un lieu ouvert.', 'La longe s’attache au harnais, jamais au collier.'])
  ] },
  { id: 'w4', name: 'La sociabilité', icon: 'people', color: '#c25f2a', text: 'Rencontrer le monde à son rythme.', ex: [
    ex('bruits', 'Les bruits du quotidien', 'sound', 1, 3, '{n} reste détendu{e} quand un bruit survient.',
      ['Choisissez un bruit : sonnette, aspirateur, casserole.', 'Faites-le jouer très bas, loin de {n}.', 'À chaque bruit, une friandise tombe du ciel.', 'Montez à peine le volume si {il} reste détendu{e}.'],
      ['Oreilles en arrière, bâillements ou léchage de truffe : baissez le son.', 'Mieux vaut cinq petites séances qu’une grande.']),
    ex('gens', 'Observer des inconnus', 'eye', 2, 4, '{n} regarde une personne puis revient vers vous.',
      ['Asseyez-vous sur un banc, à bonne distance du passage.', 'Quand {n} remarque quelqu’un, dites « Oui ! » et récompensez.', 'Laissez-{la} regarder autant qu’{il} veut.', 'Rapprochez-vous un peu seulement si {il} est détendu{e}.'],
      ['Personne n’est obligé de caresser {n}.', 'Vous avez le droit de dire : « Merci, {il} apprend, pas de caresse aujourd’hui. »']),
    ex('chiens', 'Croiser un chien calme', 'dog', 3, 5, 'Un croisement à distance sans tension.',
      ['Repérez un chien tranquille et gardez beaucoup de distance.', 'Dès que {n} le voit, récompensez plusieurs fois.', 'Passez en arc de cercle, jamais de face.', 'Éloignez-vous et félicitez {n}.'],
      ['Si {n} se fige, aboie ou tire, la distance est trop courte.', 'Pour une vraie rencontre : terrain neutre, marche côte à côte, laisses souples, un adulte par chien.']),
    ex('manip', 'Se laisser manipuler', 'hand', 2, 3, '{n} accepte qu’on touche pattes et oreilles.',
      ['Touchez l’épaule de {n} une seconde, puis récompensez.', 'Descendez vers la patte, une seconde, récompense.', 'Faites de même avec une oreille, puis le menton.', 'Arrêtez dès que {n} retire la patte ou détourne la tête.'],
      ['Beaucoup de shibas n’aiment pas les manipulations : avancez à tout petits pas.', 'Cet exercice prépare en douceur les visites chez le vétérinaire.']),
    ex('lieu', 'Un nouvel endroit', 'map', 2, 5, '{n} explore et accepte de jouer ou manger.',
      ['Choisissez un lieu calme que {n} ne connaît pas.', 'Restez près de l’entrée et laissez-{la} observer.', 'Suivez {n} là où {il} veut renifler.', 'Proposez un jeu facile, comme « Touche ».', 'Repartez pendant que tout va bien.'],
      ['Si {n} refuse une friandise qu’{il} adore, {il} est peut-être stressé{e} : éloignez-vous.', 'Dix minutes suffisent.'])
  ] },
  { id: 'w5', name: 'Le calme et la confiance', icon: 'moon', color: '#9a4f28', text: 'Souffler, se poser, se sentir bien.', ex: [
    ex('tapis', 'Le tapis magique', 'mat', 1, 3, '{n} va s’installer sur son tapis.',
      ['Étalez un tapis et récompensez {n} dès qu’{il} pose une patte dessus.', 'Attendez qu’{il} y mette les quatre pattes.', 'Récompensez davantage quand {il} se couche.', 'Ajoutez « Au tapis » et éloignez-vous un peu.'],
      ['Le tapis est une zone de paix : personne n’y dérange {n}.', 'Emportez-le partout, il devient un repère rassurant.']),
    ex('calme', 'La minute zen', 'moon', 1, 2, 'Une minute de détente ensemble.',
      ['Asseyez-vous par terre, sans rien demander.', 'Respirez lentement et parlez peu.', 'Déposez une friandise au sol à chaque signe de détente : soupir, hanche basculée, tête posée.', 'Terminez en douceur, sans excitation.'],
      ['Donnez la friandise calmement, au sol.', 'Le calme s’apprend, comme le reste.']),
    ex('seul', 'Quelques instants en solo', 'home', 2, 4, '{n} reste tranquille pendant une courte absence.',
      ['Donnez à {n} un jouet à lécher ou à mâcher.', 'Sortez de la pièce 5 secondes, puis revenez comme si de rien n’était.', 'Passez à 10, 30 puis 60 secondes.', 'Variez les durées, sans toujours augmenter.'],
      ['Si {n} pleure ou gratte, raccourcissez l’absence.', 'Des départs et retours discrets rendent l’absence banale.']),
    ex('fouille', 'Le tapis de fouille', 'nose', 1, 4, '{n} cherche calmement pendant plusieurs minutes.',
      ['Cachez quelques croquettes dans une serviette froissée.', 'Laissez {n} chercher avec son nez, sans aider trop vite.', 'Rendez les cachettes un peu plus difficiles.', 'Finissez par une trouvaille facile.'],
      ['Retirez ces croquettes de sa ration du jour.', 'Surveillez {n} pour qu’{il} n’avale pas de tissu.']),
    ex('choix', 'Oser quelque chose de nouveau', 'leaf', 2, 3, '{n} s’approche {soi} d’un objet inconnu.',
      ['Posez un objet nouveau et stable : carton, coussin, bassine.', 'Récompensez un regard, puis un pas, puis un reniflage.', 'Laissez toujours à {n} la possibilité de repartir.', 'Célébrez chaque audace, même minuscule.'],
      ['N’attirez pas {n} de force avec une friandise.', 'Pouvoir dire non donne confiance.'])
  ] },
  { id: 'w6', name: 'Les défis de championne', icon: 'flag', color: '#6b3a22', text: 'Mélanger tout ce qu’on sait, pour le plaisir.', ex: [
    ex('patte', 'Donne la patte', 'paw', 1, 3, '{n} pose sa patte dans votre main.',
      ['Gardez une friandise dans votre poing, près du sol.', 'Quand {n} gratte avec sa patte, dites « Oui ! » et ouvrez la main.', 'Présentez ensuite la paume vide.', 'Ajoutez « Patte » et essayez l’autre côté.'],
      ['Ne prenez pas la patte vous-même.', 'Changez de patte pour garder l’équilibre.']),
    ex('tourne', 'La toupie', 'spin', 2, 3, '{n} fait un tour complet dans chaque sens.',
      ['Guidez {n} en cercle avec une friandise devant sa truffe.', 'Récompensez un quart de tour, puis un demi, puis un tour.', 'Ajoutez « Tourne » et réduisez le geste.', 'Apprenez l’autre sens avec un autre mot.'],
      ['Sur un sol qui ne glisse pas.', 'Deux ou trois tours par séance suffisent.']),
    ex('combo', 'Le trio gagnant', 'star', 2, 3, 'Assis, Couché, Touche, dans le désordre.',
      ['Choisissez trois signaux que {n} connaît bien.', 'Demandez-les un par un, en récompensant chacun.', 'Changez l’ordre.', 'Demandez-en deux avant la récompense, puis trois.'],
      ['Mélangez facile et difficile.', 'Si {n} hésite, revenez à une récompense par signal.']),
    ex('cache', 'Cache-cache', 'nose', 2, 4, '{n} vous retrouve dans la maison.',
      ['Demandez « Attends » ou faites tenir {n} par un proche.', 'Cachez-vous derrière une porte et appelez une fois.', 'Faites la fête quand {il} vous trouve.', 'Choisissez une cachette un peu plus difficile.'],
      ['Un excellent rappel déguisé en jeu.', 'Les enfants peuvent se cacher, avec un adulte à côté.']),
    ex('parcours', 'Le mini-parcours', 'flag', 3, 5, 'Un petit circuit terminé avec joie.',
      ['Installez trois étapes : contourner une chaise, passer sous une table, monter sur le tapis.', 'Guidez {n} étape par étape avec la main.', 'Enchaînez deux étapes, puis les trois.', 'Terminez par un grand jeu ensemble.'],
      ['Pas de sauts hauts ni de surfaces glissantes.', 'Aucun chrono : le but est de s’amuser.'])
  ] }
];

/* taille 1 = petite (5 étoiles), 2 = normale (10), 3 = défi spécial (20) */
const SIZES = { 1: { n: 'Petite mission', d: 'Facile', st: 5, xp: 10 }, 2: { n: 'Mission normale', d: 'Moyenne', st: 10, xp: 20 }, 3: { n: 'Défi spécial', d: 'Corsée', st: 20, xp: 35 } };
const mi = (id, size, tag, w, name, text, exo) => ({ id, size, tag, w, name, text, exo });
const MISSIONS = [
  mi('m-prenom', 1, 'exo', 0, 'Reconnaître son prénom', 'Dites « {n} » une seule fois et récompensez son regard. 5 essais suffisent.', 'prenom'),
  mi('m-regard', 1, 'exo', 0, 'Un regard complice', 'Obtenez trois regards spontanés, sans rien demander.', 'regard'),
  mi('m-oui', 1, 'exo', 0, 'Charger le « Oui ! »', '10 mini-friandises, 10 « Oui ! » joyeux.', 'oui'),
  mi('m-assis', 2, 'exo', 0, 'Trois « Assis » réussis', 'Réussir 3 fois la commande « Assis », à trois moments de la journée.', 'assis'),
  mi('m-touche', 1, 'exo', 0, 'Truffe contre paume', 'Faites toucher votre main à gauche, puis à droite.', 'toucher'),
  mi('m-couche', 2, 'exo', 1, 'Couché tout en douceur', 'Trois « Couché » sur un tapis confortable.', 'couche'),
  mi('m-attends', 2, 'exo', 1, 'Cinq secondes de patience', 'Un « Attends » de cinq secondes, puis « C’est bon ! ».', 'attends'),
  mi('m-rappel', 2, 'exo', 1, 'Répondre à son rappel', 'Appelez {n} dans un endroit sécurisé et faites-lui la fête.', 'rappel'),
  mi('m-laisse', 2, 'exo', 1, 'Tu laisses, je t’offre mieux', 'Deux renoncements réussis, deux belles récompenses.', 'laisse'),
  mi('m-souple', 2, 'exo', 2, 'Laisse souple', 'Dix pas détendus à la maison ou dans l’allée.', 'laisseint'),
  mi('m-longe', 3, 'exo', 2, 'Rappel d’aventurière', 'Un rappel en longe, avec une petite distraction au loin.', 'rappelext'),
  mi('m-tapis', 1, 'exo', 4, 'Au tapis !', 'Une pause sur le tapis, quatre pattes posées.', 'tapis'),
  mi('m-combo', 3, 'exo', 5, 'Le trio gagnant', 'Trois signaux connus, dans le désordre.', 'combo'),
  mi('m-balade', 2, 'walk', 0, 'Une promenade tranquille', 'Pas d’objectif de distance : {n} choisit le rythme.'),
  mi('m-renifle', 1, 'walk', 0, 'La balade du nez', 'Dix minutes où {n} renifle tout ce qui lui plaît.'),
  mi('m-chemin', 2, 'walk', 0, 'Un autre chemin', 'Prenez une rue différente et laissez {n} l’explorer.'),
  mi('m-calme', 1, 'calm', 0, 'Rester calme quelques instants', 'Une minute côte à côte, sans rien demander.'),
  mi('m-repos', 1, 'calm', 0, 'Sieste protégée', 'Une vraie sieste où personne ne dérange {n}.'),
  mi('m-brosse', 1, 'calm', 0, 'Brossage câlin', 'Quelques coups de brosse, et on s’arrête si {n} s’éloigne.'),
  mi('m-jeu', 1, 'fun', 0, 'Jouer ensemble', 'Cinq minutes de jeu avec le jouet préféré de {n}.'),
  mi('m-fouille', 2, 'fun', 0, 'Chasse aux croquettes', 'Cachez une partie du repas dans la maison.'),
  mi('m-carton', 2, 'fun', 0, 'La boîte à surprises', 'Un carton, du papier froissé, trois friandises : {n} fouille sous vos yeux.'),
  mi('m-nouveau', 3, 'fun', 0, 'Découvrir un nouvel environnement', 'Un endroit inconnu et calme. On observe, on renifle, on rentre content.'),
  mi('m-banc', 3, 'fun', 1, 'Le banc d’observation', 'Cinq minutes assis dehors à regarder passer le monde, de loin.')
];

const WEEKLY = [
  { id: 'c-prenom', icon: 'bell', name: 'La semaine du prénom', text: 'Trois jours différents, {n} répond à son prénom dans trois pièces de la maison.' },
  { id: 'c-signaux', icon: 'target', name: 'Le bouquet de signaux', text: 'Trois jours différents, {n} réussit deux signaux connus à la suite.' },
  { id: 'c-laisse', icon: 'leash', name: 'La laisse en guirlande', text: 'Trois jours différents, marchez calmement en laisse pendant une rue entière.' },
  { id: 'c-lieu', icon: 'map', name: 'Petits pas, grand monde', text: 'Trois jours différents, découvrez un nouvel endroit sans stress.' },
  { id: 'c-calme', icon: 'moon', name: 'La semaine zen', text: 'Trois jours différents, offrez à {n} une minute zen sur son tapis.' },
  { id: 'c-nez', icon: 'nose', name: 'Le grand nez', text: 'Trois jours différents, organisez un jeu de recherche olfactive.' },
  { id: 'c-rappel', icon: 'come', name: 'Le rappel en fête', text: 'Trois jours différents, réussissez un rappel dans un lieu sécurisé.' },
  { id: 'c-jeu', icon: 'ball', name: 'Le festival du jeu', text: 'Trois jours différents, inventez un nouveau jeu avec {n}.' }
];

const STREAKS = [
  { d: 1, name: 'Première étoile', icon: 'star', st: 5 }, { d: 3, name: 'Badge régulier', icon: 'check', st: 10 },
  { d: 7, name: 'Badge motivé', icon: 'flame', st: 20 }, { d: 14, name: 'Badge persévérant', icon: 'mountain', st: 30 },
  { d: 30, name: 'Badge championne', icon: 'crown', st: 50 }
];

/* v(s) renvoie [actuel, objectif] ; s = résumé calculé dans app.js */
const TROPHIES = [
  { id: 't-mission', icon: 'flag', shape: 'round', tone: 0, name: 'Première mission', text: 'Terminer une première mission.', v: s => [s.missions, 1] },
  { id: 't-prenom', icon: 'bell', shape: 'heart', tone: 1, name: 'Prénom reconnu', text: 'Réussir l’exercice du prénom.', v: s => [s.ok('prenom'), 1] },
  { id: 't-10', icon: 'bone', shape: 'shield', tone: 2, name: '10 exercices réussis', text: 'Dix réussites, à son rythme.', v: s => [s.success, 10] },
  { id: 't-50', icon: 'star', shape: 'burst', tone: 0, name: '50 exercices réussis', text: 'Cinquante moments de complicité.', v: s => [s.success, 50] },
  { id: 't-walk', icon: 'walk', shape: 'hex', tone: 1, name: 'Promenade éducative', text: 'Terminer une mission promenade ou un exercice du monde 3.', v: s => [s.walks, 1] },
  { id: 't-week', icon: 'sun', shape: 'round', tone: 2, name: 'Première semaine', text: '7 jours d’aventure, dont au moins 4 jours actifs. Le repos compte aussi.', v: s => [Math.min(s.since, s.active >= 4 ? 7 : 6), 7] },
  { id: 't-30', icon: 'mountain', shape: 'burst', tone: 2, name: '30 jours de progression', text: '30 jours d’aventure, dont au moins 12 jours actifs.', v: s => [Math.min(s.since, s.active >= 12 ? 30 : 29), 30] },
  { id: 't-journal', icon: 'book', shape: 'heart', tone: 2, name: 'Œil attentif', text: 'Remplir le journal 7 jours.', v: s => [s.journal, 7] },
  { id: 't-pause', icon: 'pause', shape: 'shield', tone: 0, name: 'À l’écoute', text: 'Respecter une envie de pause.', v: s => [s.pauses, 1] },
  ...WORLDS.map((w, i) => ({ id: 't-' + w.id, icon: w.icon, shape: ['hex', 'shield', 'round', 'heart', 'hex', 'burst'][i], tone: [2, 1, 0, 0, 1, 1][i], name: 'Monde ' + (i + 1) + ' exploré', text: 'Découvrir les 5 exercices : ' + w.name + '.', v: s => [s.world(i), w.ex.length] }))
];

/* slot = emplacement où l’objet s’équipe */
const SHOP = [
  { cat: 'Accessoires', items: [
    { id: 'foulard', slot: 'neck', name: 'Foulard orange', p: 20 }, { id: 'noeud', slot: 'head', name: 'Petit nœud', p: 25 },
    { id: 'lunettes', slot: 'eyes', name: 'Lunettes de star', p: 40 }, { id: 'fleurs', slot: 'head', name: 'Couronne de fleurs', p: 50 },
    { id: 'chapeau', slot: 'head', name: 'Chapeau d’explorateur', p: 60 }, { id: 'echarpe', slot: 'neck', name: 'Écharpe d’hiver', p: 60 },
    { id: 'cape', slot: 'back', name: 'Cape d’aventure', p: 90 }, { id: 'couronne', slot: 'head', name: 'Couronne dorée', p: 150 } ] },
  { cat: 'Fonds d’écran', items: [
    { id: 'automne', slot: 'bg', name: 'Forêt d’automne', p: 40 }, { id: 'plage', slot: 'bg', name: 'Plage dorée', p: 50 }, { id: 'neige', slot: 'bg', name: 'Matin de neige', p: 60 },
    { id: 'sakura', slot: 'bg', name: 'Cerisiers du Japon', p: 80 }, { id: 'nuit', slot: 'bg', name: 'Nuit étoilée', p: 100 } ] },
  { cat: 'Badges', items: [
    { id: 'b-paw', slot: 'badge', icon: 'paw', name: 'Badge patte', p: 15 }, { id: 'b-heart', slot: 'badge', icon: 'heart', name: 'Badge cœur', p: 20 },
    { id: 'b-bone', slot: 'badge', icon: 'bone', name: 'Badge os', p: 25 }, { id: 'b-leaf', slot: 'badge', icon: 'leaf', name: 'Badge nature', p: 30 }, { id: 'b-crown', slot: 'badge', icon: 'crown', name: 'Badge royal', p: 80 } ] },
  { cat: 'Titres', items: [
    { id: 'ti1', slot: 'title', name: 'Truffe curieuse', p: 15 }, { id: 'ti2', slot: 'title', name: 'Boule de neige', p: 25 }, { id: 'ti3', slot: 'title', name: 'Reine des balades', p: 40 },
    { id: 'ti4', slot: 'title', name: 'Maître zen', p: 60 }, { id: 'ti5', slot: 'title', name: 'Légende du quartier', p: 120 } ] },
  { cat: 'Trophées déco', items: [
    { id: 's-bone', slot: 'statue', icon: 'bone', name: 'Os en or', p: 70 }, { id: 's-ball', slot: 'statue', icon: 'ball', name: 'Balle en or', p: 90 },
    { id: 's-paw', slot: 'statue', icon: 'paw', name: 'Patte en or', p: 120 }, { id: 's-star', slot: 'statue', icon: 'star', name: 'Étoile en or', p: 160 } ] }
];

const LEVELS = ['Patte curieuse', 'Museau malin', 'Oreilles attentives', 'Cœur vaillant', 'Étoile du parc', 'Guide des sentiers', 'Âme sereine', 'Légende câline'];

const ADVICE = [
  'Trois séances de 2 minutes valent mieux qu’une séance de 15 minutes.', 'Finissez toujours sur une réussite facile.', 'Un bâillement ou un léchage de truffe peut vouloir dire : « j’ai besoin d’une pause ».',
  'Un shiba réfléchit avant d’obéir. Laissez-lui trois secondes.', 'Les friandises d’entraînement ont la taille d’un petit pois et comptent dans la ration du jour.', 'Si {n} s’éloigne, la séance est finie. C’est une information, pas une désobéissance.',
  'Un chien adulte dort une bonne partie de la journée. Le repos fixe les apprentissages.', 'Variez les récompenses : friandise, jeu, liberté de renifler, voix joyeuse.', 'Chocolat, raisins, oignon et xylitol sont toxiques pour les chiens.',
  'Un chien qui grogne prévient. Éloignez-vous et ne le punissez jamais pour cela.', 'En période de mue, un brossage court et fréquent est plus agréable.', 'Toute la famille utilise les mêmes mots : {n} apprend plus vite.'
];

const SCALES = [
  { id: 'mood', name: 'Humeur apparente', icon: 'heart', l: ['Très abattu{e}', 'Morose', 'Neutre', 'Contente', 'Rayonnante'], lm: ['Très abattu', 'Morose', 'Neutre', 'Content', 'Rayonnant'] },
  { id: 'energy', name: 'Énergie', icon: 'flame', l: ['Épuisé{e}', 'Basse', 'Normale', 'Bonne', 'Débordante'] },
  { id: 'food', name: 'Appétit', icon: 'bowl', l: ['Refuse', 'Faible', 'Moyen', 'Bon', 'Très bon'] },
  { id: 'play', name: 'Envie de jouer', icon: 'ball', l: ['Aucune', 'Faible', 'Moyenne', 'Bonne', 'Très forte'] },
  { id: 'rest', name: 'Qualité du repos', icon: 'moon', l: ['Très agité', 'Agité', 'Correct', 'Bon', 'Excellent'] }
];
const SIGNS = [ { id: 'vomi', n: 'Vomissement' }, { id: 'diar', n: 'Diarrhée' }, { id: 'boite', n: 'Boiterie' }, { id: 'gratte', n: 'Se gratte beaucoup' }, { id: 'boit', n: 'Boit beaucoup plus' }, { id: 'toux', n: 'Toux' } ];
const URGENT = [ { id: 'respi', n: 'Respire difficilement' }, { id: 'ventre', n: 'Ventre gonflé et dur' }, { id: 'convul', n: 'Convulsions' }, { id: 'sang', n: 'Saignement important' }, { id: 'pipi', n: 'N’arrive pas à uriner' }, { id: 'toxique', n: 'A mangé un produit toxique' } ];
