'use strict';
// EMVORI, The Broken Seal: the story before a new character as one continuous panorama (index.html?story&emvori, or the
// switch in the phone's Menu; add &storydev for the development view). The format is js/story-manifest.js's and
// js/story-script.js's (docs/story-panorama.md); the package it follows, and why, is in docs/emvori/panorama
// (Implementatie.md, panorama.json, preview.html) and docs/emvori/README.md.
//
// Five painted strips, each 2172 x 724 (sprites/ui/story/emvori/panorama/panorama-01 to -05, the package's WebPs byte for
// byte), side by side on one horizontal way at one scale: a world unit is a strip's pixel, so a place x in panorama.json
// (1.65: 65 % of the second strip) is x * 2172. Fifteen stops on it, in order, each told a page (one of the package's
// frames) at a time under the picture; stop 06 moves from Dazek and Borzun (1.65) to Esku and Kesru (1.855) with its
// second page. Every stop goes straight on from the one before (continues): the camera glides along the strips, one
// picture height and one place for the words all the way. At each of the four places where one strip meets the next,
// the package's near rock (stone-occluder, 450 x 901, as tall as the picture) stands in a depth of its own, a little
// ahead of the camera as it passes (factor 1.1: placed exactly at each stop, drifting at most about 27 units between
// two), and covers the meeting. The strips are flat paintings: no other depth is cut from them. After the fifteenth,
// Sister Ama's room (through black), then the name and Choose Your Path, as in the story the game tells now.
//
// (The earlier EMVORI preview, stops 01 to 06 in scenes of their own, is no longer shown; its pictures are kept in
// sprites/ui/story/emvori and its packages in docs/emvori.)
const EMVORI_STRIP = 2172; // a strip's width, world units (its pixels)
const EMVORI_X = x => x * EMVORI_STRIP; // a place on the way, as panorama.json gives it (strips from 0)
const EMVORI_END = 5 * EMVORI_STRIP; // the way's end: 10860
const EMVORI_FRAME = [0, 0, EMVORI_END, 724]; // (what the story's views stay inside: never past the strips, nor into Sister Ama's room)
const EMVORI_AMA = EMVORI_END; // Sister Ama's room, straight after the way (reached through black)
// the near rock at a meeting of two strips: its opaque middle (x 150 to 350 of its 450 pixels) centred on the seam, as
// tall as the picture
const EMVORI_ROCK_K = 724 / 901, EMVORI_ROCK = i => ({ id: `emvori-panorama-rock-${i}`, src: 'ui/story/emvori/panorama/stone-occluder.webp',
  x: i * EMVORI_STRIP - 250 * EMVORI_ROCK_K, y: 0, w: 450 * EMVORI_ROCK_K, h: 724, z: 5 });
const STORY_EMVORI = {
  manifest: {
    world: [EMVORI_AMA + 407.48, 724],
    view: 724,
    parallax: 'stops',
    layers: {
      main: { factor: 1, planes: [
        ...[1, 2, 3, 4, 5].map(n => ({ id: `emvori-panorama-0${n}`, src: `ui/story/emvori/panorama/panorama-0${n}.webp`,
          x: (n - 1) * EMVORI_STRIP, y: 0, w: EMVORI_STRIP, h: 724, z: 1, cover: true })),
        // Sister Ama's room, as in js/story-manifest.js, moved to follow the way
        { id: 'ama-window-view', src: 'ui/story/ama/01-raamuitzicht.png', x: EMVORI_AMA + 283.04, y: -13.58, w: 135.75, h: 298.65, z: 1,
          cover: true, drift: { x: 5.43, y: 3.62, stop: 15 } },
        { id: 'ama-temple', src: 'ui/story/ama/02-ama-tempel.png', x: EMVORI_AMA, y: 0, w: 407.48, h: 724, z: 2,
          cover: [[EMVORI_AMA, 0, 343, 724], [EMVORI_AMA + 343, 246.61, 64.48, 477.39], [EMVORI_AMA + 343, 0, 64.48, 27.83]] },
      ] },
      // the near rocks at the four meetings of the strips, a little ahead of the camera as it passes
      foreground: { factor: 1.1, planes: [1, 2, 3, 4].map(EMVORI_ROCK) },
    },
  },
  script: {
    opening: { zoom: 1.09, ms: 10000, delay: 1400 },
    // Each stop's words are the package's frames, a page at a time (page: the words before it go), in their order; a page
    // waits as long as the one before takes to read (60 ms a character, 3.5 to 11 s), and the last is held as long before
    // the story playing by itself goes on. Continue shows the next page at once, back the one before.
    stops: [
      // 01
      { title: 'Emvori in vrede', at: [EMVORI_X(0.135), 362], frame: EMVORI_FRAME, split: true, snow: false, mist: false,
        text: 'Lang geleden kende Emvori vrede.\n\nMijn broers en ik hadden die wereld samen met Narevima geschapen. Dazek, de oudste, beschermde wat we bouwden. Esku vormde de aarde en leidde de rivieren. Narevima schonk leven.',
        beats: [
          { text: 'Lang geleden kende Emvori vrede.' },
          { text: 'Mijn broers en ik hadden die wereld samen met Narevima geschapen. Dazek, de oudste, beschermde wat we bouwden. Esku vormde de aarde en leidde de rivieren. Narevima schonk leven.', page: true, wait: 3500, hold: 10620 },
        ] },
      // 02
      { title: 'Thuiskomst', at: [EMVORI_X(0.46), 362], frame: EMVORI_FRAME, continues: true, split: true, snow: false, mist: false,
        text: 'Ik was Tyvu, de jongste. Ik verkende de bergen en zocht veilige plaatsen voor haar schepselen.\n\nWanneer ik thuiskwam, legde Narevima haar werk neer om naar mijn verhalen te luisteren. Bij haar durfde ik te zeggen dat ik mijn eigen kracht nog zocht.',
        beats: [
          { text: 'Ik was Tyvu, de jongste. Ik verkende de bergen en zocht veilige plaatsen voor haar schepselen.' },
          { text: 'Wanneer ik thuiskwam, legde Narevima haar werk neer om naar mijn verhalen te luisteren. Bij haar durfde ik te zeggen dat ik mijn eigen kracht nog zocht.', page: true, wait: 5640, hold: 9120 },
        ] },
      // 03
      { title: 'De havik', at: [EMVORI_X(0.79), 362], frame: EMVORI_FRAME, continues: true, split: true, snow: false, mist: false,
        text: 'Als dank schonk ze me een havik. Ieder dier dat ze ons gaf, droeg iets van haar levenskracht.',
        beats: [
          { text: 'Als dank schonk ze me een havik. Ieder dier dat ze ons gaf, droeg iets van haar levenskracht.', hold: 5580 },
        ] },
      // 04
      { title: 'De open hand', at: [EMVORI_X(1.18), 362], frame: EMVORI_FRAME, continues: true, split: true, snow: false, mist: false,
        text: '‘Moet ik hem opsluiten om hem bij me te houden?’ vroeg ik.\n\n‘Laat hem vrij, Tyvu. Hij moet zelf kunnen kiezen of hij blijft.’\n\nIk hief mijn arm. De havik vloog over de vallei en verdween achter de bergen.',
        beats: [
          { text: '‘Moet ik hem opsluiten om hem bij me te houden?’ vroeg ik.' },
          { text: '‘Laat hem vrij, Tyvu. Hij moet zelf kunnen kiezen of hij blijft.’', page: true, wait: 3500 },
          { text: 'Ik hief mijn arm. De havik vloog over de vallei en verdween achter de bergen.', page: true, wait: 3900, hold: 4620 },
        ] },
      // 05
      { title: 'Aevro', at: [EMVORI_X(1.39), 362], frame: EMVORI_FRAME, continues: true, split: true, snow: false, mist: false,
        text: 'Die avond zat Narevima naast me toen hij terugkeerde. Hij landde op mijn arm en begon zijn veren glad te strijken.\n\n‘Heeft hij al een naam?’ vroeg ze.\nIk schudde mijn hoofd.\n‘Aevro,’ zei ik. Narevima glimlachte.',
        beats: [
          { text: 'Die avond zat Narevima naast me toen hij terugkeerde. Hij landde op mijn arm en begon zijn veren glad te strijken.' },
          { text: '‘Heeft hij al een naam?’ vroeg ze.\nIk schudde mijn hoofd.\n‘Aevro,’ zei ik. Narevima glimlachte.', page: true, wait: 6840, hold: 5700 },
        ] },
      // 06
      { title: 'Borzun en Kesru', at: [EMVORI_X(1.65), 362], looks: { esku: [EMVORI_X(1.855), 362] }, frame: EMVORI_FRAME, continues: true, split: true, snow: false, mist: false,
        text: 'Dazek waakte over wie zich achter onze muren veilig waande. Daarom schonk Narevima hem Borzun, een leeuw die bij gevaar standhield. Dazek verlangde dat hij gehoorzaamde.\n\nEsku zag in elke rivier een vraag die de aarde hem stelde. Narevima schonk hem Kesru, een raaf die net zo aandachtig keek. Hij sloot hem op om te ontdekken wat hij kon.\n\nAevro liet ik gaan waar hij wilde. Toen Narevima haar eigen weg koos, kon ik haar datzelfde vertrouwen niet geven.',
        beats: [
          { text: 'Dazek waakte over wie zich achter onze muren veilig waande. Daarom schonk Narevima hem Borzun, een leeuw die bij gevaar standhield. Dazek verlangde dat hij gehoorzaamde.' },
          { text: 'Esku zag in elke rivier een vraag die de aarde hem stelde. Narevima schonk hem Kesru, een raaf die net zo aandachtig keek. Hij sloot hem op om te ontdekken wat hij kon.', page: true, look: 'esku', ms: 1600, wait: 10140 },
          { text: 'Aevro liet ik gaan waar hij wilde. Toen Narevima haar eigen weg koos, kon ik haar datzelfde vertrouwen niet geven.', page: true, wait: 10080, hold: 6840 },
        ] },
      // 07
      { title: 'Een wereld die zelf bouwt', at: [EMVORI_X(2.16), 362], frame: EMVORI_FRAME, continues: true, split: true, snow: false, mist: false,
        text: 'Het leven verspreidde zich. Mensen bouwden zonder onze hulp en trokken voorbij de grenzen die wij veilig achtten.\n\nNarevima hielp hen op weg. Ze hoopte dat zij ons op een dag niet meer nodig zouden hebben.\n\nMijn broers zagen hun gezag verdwijnen.',
        beats: [
          { text: 'Het leven verspreidde zich. Mensen bouwden zonder onze hulp en trokken voorbij de grenzen die wij veilig achtten.' },
          { text: 'Narevima hielp hen op weg. Ze hoopte dat zij ons op een dag niet meer nodig zouden hebben.', page: true, wait: 6780 },
          { text: 'Mijn broers zagen hun gezag verdwijnen.', page: true, wait: 5400, hold: 3500 },
        ] },
      // 08
      { title: 'De keuze', at: [EMVORI_X(2.51), 362], frame: EMVORI_FRAME, continues: true, split: true, snow: false, mist: false,
        text: 'Dazek wilde bepalen waar zij leven mocht brengen. Esku wilde haar gave bezitten, zodat hij zelf kon scheppen. Toen zij weigerde, besloten ze haar kracht te nemen.\n\nZe verzekerden me dat we haar geen kwaad zouden doen. Ik hoefde haar alleen vast te houden.\n\nMijn broers hadden me groot zien worden. Ik had zo lang op hun oordeel vertrouwd dat ik het boven het woord stelde van de vrouw van wie ik hield.',
        beats: [
          { text: 'Dazek wilde bepalen waar zij leven mocht brengen. Esku wilde haar gave bezitten, zodat hij zelf kon scheppen. Toen zij weigerde, besloten ze haar kracht te nemen.' },
          { text: 'Ze verzekerden me dat we haar geen kwaad zouden doen. Ik hoefde haar alleen vast te houden.', page: true, wait: 9720 },
          { text: 'Mijn broers hadden me groot zien worden. Ik had zo lang op hun oordeel vertrouwd dat ik het boven het woord stelde van de vrouw van wie ik hield.', page: true, wait: 5460, hold: 8700 },
        ] },
      // 09
      { title: 'Ik wachtte', at: [EMVORI_X(2.835), 362], frame: EMVORI_FRAME, continues: true, split: true, snow: false, mist: false,
        text: 'In de Tempel van de Schepping vroeg Narevima me los te laten.\n\nMijn broers zeiden dat ze bijna klaar waren.\n\nIk wachtte.',
        beats: [
          { text: 'In de Tempel van de Schepping vroeg Narevima me los te laten.' },
          { text: 'Mijn broers zeiden dat ze bijna klaar waren.', page: true, wait: 3660 },
          { text: 'Ik wachtte.', page: true, wait: 3500, hold: 3500 },
        ] },
      // 10
      { title: 'Het verlies', at: [EMVORI_X(3.175), 362], frame: EMVORI_FRAME, continues: true, split: true, snow: false, mist: false,
        text: 'We konden haar gave niet bemachtigen. We verwondden haar, en ze stierf in mijn armen. Ik bleef haar naam zeggen, alsof ze alleen was vergeten te antwoorden.\n\nAevro had mogen vertrekken. Zij had over haar eigen leven willen beslissen. Voor hem had ik naar haar geluisterd.\n\nIk heb mijn broers nooit vergeven.',
        beats: [
          { text: 'We konden haar gave niet bemachtigen. We verwondden haar, en ze stierf in mijn armen. Ik bleef haar naam zeggen, alsof ze alleen was vergeten te antwoorden.' },
          { text: 'Aevro had mogen vertrekken. Zij had over haar eigen leven willen beslissen. Voor hem had ik naar haar geluisterd.', page: true, wait: 9360 },
          { text: 'Ik heb mijn broers nooit vergeven.', page: true, wait: 6780, hold: 3500 },
        ] },
      // 11
      { title: 'De vloek', at: [EMVORI_X(3.48), 362], frame: EMVORI_FRAME, continues: true, split: true, snow: false, mist: false,
        text: 'Wat wij haar met geweld hadden ontnomen, veranderde in een vloek.\n\nVia hun verbinding met haar namen Borzun en Kesru die in zich op. Hun lichamen kregen bijna menselijke trekken. Hun macht groeide.\n\nDe dieren die hadden moeten gehoorzamen, begonnen nu zelf anderen te onderwerpen.',
        beats: [
          { text: 'Wat wij haar met geweld hadden ontnomen, veranderde in een vloek.' },
          { text: 'Via hun verbinding met haar namen Borzun en Kesru die in zich op. Hun lichamen kregen bijna menselijke trekken. Hun macht groeide.', page: true, wait: 3900 },
          { text: 'De dieren die hadden moeten gehoorzamen, begonnen nu zelf anderen te onderwerpen.', page: true, wait: 7800, hold: 4860 },
        ] },
      // 12
      { title: 'Wat vrij bleef', at: [EMVORI_X(3.83), 362], frame: EMVORI_FRAME, continues: true, split: true, snow: false, mist: false,
        text: 'In Aevro bleef haar levenskracht ongeschonden. De vrije band tussen ons bood de vloek geen houvast. Met hem bleef haar vrede voortbestaan.\n\nDe vloek kon gehoorzaamheid afdwingen. Aevro keerde alleen terug zolang hij mij vertrouwde.',
        beats: [
          { text: 'In Aevro bleef haar levenskracht ongeschonden. De vrije band tussen ons bood de vloek geen houvast. Met hem bleef haar vrede voortbestaan.' },
          { text: 'De vloek kon gehoorzaamheid afdwingen. Aevro keerde alleen terug zolang hij mij vertrouwde.', page: true, wait: 8280, hold: 5460 },
        ] },
      // 13
      { title: 'Emvaruun', at: [EMVORI_X(4.16), 362], frame: EMVORI_FRAME, continues: true, split: true, snow: false, mist: false,
        text: 'We sloten Borzun en Kesru achter Emvaruun op.\n\nHet zegel hield hen gevangen; de vloek die zij hadden verspreid, bleef de wereld teisteren.',
        beats: [
          { text: 'We sloten Borzun en Kesru achter Emvaruun op.' },
          { text: 'Het zegel hield hen gevangen; de vloek die zij hadden verspreid, bleef de wereld teisteren.', page: true, wait: 3500, hold: 5460 },
        ] },
      // 14
      { title: 'Generaties', at: [EMVORI_X(4.52), 362], frame: EMVORI_FRAME, continues: true, split: true, snow: false, mist: false,
        text: 'Generaties gingen voorbij.',
        beats: [
          { text: 'Generaties gingen voorbij.', hold: 3500 },
        ] },
      // 15
      { title: 'Het gebroken zegel', at: [EMVORI_X(4.865), 362], frame: EMVORI_FRAME, continues: true, split: true, snow: false, mist: false,
        text: 'Nu is het zegel gebroken.',
        beats: [
          { text: 'Nu is het zegel gebroken.', hold: 3500 },
        ] },
      { title: 'Sister Ama', cut: true, at: [EMVORI_AMA + 203.74, 0], frame: [EMVORI_AMA, 0, 407.48, 724], snow: false, mist: false },
    ],
    ama: STORY_SCRIPT.ama,
  },
};
