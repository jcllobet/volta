// What people shout. tools/voices.mjs has each line spoken once (ElevenLabs) into public/data/voices/. Fields of a line: language, who says it, words.
// Who: m man, f woman, o old man, w old woman, y young person. Words in [brackets] tell the voice how to speak and are not shown.
const L = (lang, rows) => rows.map(([who, text]) => ({ lang, who, text }));
export const LINES = {
  // you ride where people walk
  walk: [
    ...L('ca', [['w', '[shouting] Ei! Que això és per a vianants!'], ['m', '[angry] La vorera no és teva, carallot!'], ['f', '[shouting] Baixa de la bici, si us plau!'], ['o', '[outraged] Però on vas, animal?'], ['w', '[annoyed] Un altre del Bicing! Sempre igual!'], ['m', '[shouting] Pel carril bici! Que per això l’hem pagat!'], ['f', '[angry] Que no tens ulls a la cara?'], ['w', '[threatening] Ara mateix truco a la Guàrdia Urbana!'], ['o', '[indignant] Quina barra, tu!'], ['m', '[shouting] T’he vist la matrícula! Ah, no, que no en portes!'], ['o', '[grumbling] Això a Vic no passa!'], ['y', '[laughing] Tio, que això no és el Tour!']]),
    ...L('es', [['m', '[shouting] ¡Oye! ¡Que esto es zona peatonal!'], ['f', '[angry] ¿Pero tú de qué vas?'], ['w', '[shouting] ¡Bájate de la bici, que esto no es el Tour!'], ['o', '[angry] ¡El carril bici está ahí, lumbreras!'], ['m', '[sarcastic] ¡Claro que sí, campeón! ¡Por donde te dé la gana!'], ['w', '[scolding] ¡Que te compre un timbre tu madre!'], ['o', '[grumbling] ¡Luego os quejáis de los coches!'], ['f', '[shouting] ¡Ni que te persiguiera Hacienda!'], ['w', '[warning] ¡Vas a acabar en el Clínic!'], ['y', '[laughing] ¡Que te flipas, chaval!']]),
    ...L('en', [['m', '[shouting] Oi! This is a pedestrian street!'], ['f', '[shocked] Mate, are you blind?'], ['o', '[outraged] That is a pavement, not a velodrome!'], ['f', '[shouting] I nearly dropped my sangria!'], ['m', '[shouting] Excuse me! I am walking here!'], ['w', '[calm, then disappointed] Honey, get the licence plate. Oh. There isn’t one.'], ['y', '[confused] Is this part of the walking tour?'], ['f', '[threatening] I am so writing a review about this!'], ['m', '[devastated] My churro! You absolute menace!'], ['y', '[deadpan] Wow. Zero stars.']]),
  ],
  // you pass within an arm's length
  near: [
    ...L('ca', [['w', '[gasping] Ai, mare meva!'], ['m', '[startled] Uep! De poc!'], ['f', '[shouting] Que em mates!'], ['o', '[breathless] El cor! Que tinc una edat!'], ['y', '[startled] Hòstia, nen!']]),
    ...L('es', [['f', '[screaming] ¡Que me matas!'], ['m', '[angry] ¡Casi te llevas al perro!'], ['w', '[gasping] ¡Virgen santa!'], ['o', '[startled] ¡Ay, la cadera!'], ['y', '[startled] ¡Uy, por los pelos!']]),
    ...L('en', [['m', '[startled] Whoa, whoa, whoa!'], ['f', '[screaming] Watch it!'], ['w', '[gasping] Good heavens!'], ['y', '[shaken] Bro, I saw my whole life!'], ['o', '[annoyed] I had right of way in nineteen sixty-eight!']]),
  ],
  // you ride through a red light
  red: [
    ...L('ca', [['w', '[shouting] Que està vermell, maco!'], ['m', '[sarcastic] Tranquil, que el vermell és decoratiu!'], ['f', '[shouting] El semàfor també va per tu!'], ['o', '[outraged] Vermell! Ver-mell!']]),
    ...L('es', [['m', '[shouting] ¡Que está en rojo, daltónico!'], ['f', '[sarcastic] ¡Muy bien! ¡Y ahora sin manos!'], ['w', '[scolding] ¡Rojo es parar, alma de cántaro!'], ['o', '[outraged] ¡Eso son doscientos euros!']]),
    ...L('en', [['m', '[shouting] It’s red! Red means stop!'], ['f', '[sarcastic] Sure, the lights are just for decoration!'], ['o', '[outraged] In my day we stopped!'], ['y', '[impressed] Respect. But also, no.']]),
  ],
  // drivers behind you
  driver: [
    ...L('ca', [['m', '[shouting from a car] Va, home, va! Que és per avui!'], ['f', '[shouting from a car] Aparta’t, que faig tard!'], ['o', '[taxi driver, weary] Tot el dia igual amb els del Bicing!'], ['m', '[shouting from a car] Que t’has adormit?']]),
    ...L('es', [['m', '[taxi driver, shouting] ¡Venga, que es para hoy!'], ['f', '[shouting from a car] ¡Quita de en medio, hombre!'], ['o', '[taxi driver, angry] ¡Llevo treinta años en el taxi y nunca he visto esto!'], ['m', '[sarcastic, from a car] ¿Te pongo un café mientras esperas?'], ['y', '[shouting from a scooter] ¡Muévete, tortuga!']]),
    ...L('en', [['m', '[shouting from a rental car] Come on, move it! I don’t even know where I’m going!'], ['f', '[shouting from a car] It’s a road, not a sofa!']]),
  ],
  // you raise a finger at them
  finger: [
    ...L('ca', [['w', '[shocked] Quina educació! Quina vergonya!'], ['m', '[furious] Això a la cara m’ho dius!'], ['o', '[laughing] Mira’l, quin geni!'], ['f', '[furious] Fica-te’l on et càpiga!']]),
    ...L('es', [['m', '[furious] ¡Baja y me lo dices a la cara!'], ['w', '[shocked] ¡Sinvergüenza! ¡Que podría ser tu abuela!'], ['f', '[sarcastic] ¡Qué elegante! ¡Qué finura!'], ['o', '[furious] ¡Ese dedo te lo metes en el casco!']]),
    ...L('en', [['m', '[offended] Oh, classy! Real classy!'], ['w', '[shocked] Well! I never!'], ['f', '[laughing] Right back at you, sweetheart!'], ['y', '[delighted] He did the thing! Did you get that on video?']]),
  ],
  // somebody's bag or phone has just been taken
  robbed: [
    ...L('ca', [['f', '[screaming] Lladre! M’ha pres el mòbil!'], ['m', '[shouting] Atureu-lo! Que porta la meva cartera!']]),
    ...L('es', [['f', '[screaming] ¡Al ladrón! ¡Mi bolso!'], ['w', '[screaming] ¡Socorro! ¡Que me han robado!']]),
    ...L('en', [['m', '[shouting] Stop! Thief! He’s got my phone!'], ['f', '[screaming] My bag! Somebody stop them!'], ['o', '[shouting] That’s my passport! Stop them!']]),
  ],
  // you brought the thief down
  thanks: [
    ...L('ca', [['f', '[relieved] Gràcies! Ets un crac!'], ['m', '[delighted] Ben fet! Et convido a un vermut!'], ['w', '[moved] Que Déu t’ho pagui, bonic!']]),
    ...L('es', [['f', '[relieved] ¡Gracias, gracias, gracias!'], ['m', '[cheering] ¡Olé! ¡Menudo golpe!'], ['w', '[moved] ¡Un ángel en bicicleta!']]),
    ...L('en', [['m', '[amazed] You legend! That was incredible!'], ['f', '[relieved] Oh my God, thank you! I love this city!'], ['o', '[proud] Now that is what I call a neighbourhood watch!']]),
  ],
  // the thief, on the ground or running
  thief: [
    ...L('ca', [['m', '[groaning] Ai! La cama! La cama!'], ['y', '[panicking] Merda, merda, merda!']]),
    ...L('es', [['m', '[groaning] ¡Ay! ¡Que era una broma!'], ['y', '[protesting] ¡Me lo he encontrado en el suelo, lo juro!']]),
    ...L('en', [['m', '[groaning] Ow! Who gave you a licence?'], ['y', '[protesting] I was just holding it for them!']]),
  ],
  // you scatter the pigeons
  pigeons: [
    ...L('ca', [['w', '[heartbroken] Els meus coloms! Que els estava donant de menjar!'], ['y', '[cheering] Bravo! Fora rates amb ales!']]),
    ...L('es', [['w', '[scolding] ¡Deja en paz a las palomas, bruto!'], ['m', '[laughing] ¡Strike!']]),
    ...L('en', [['f', '[annoyed] I was filming that!'], ['y', '[delighted] Do it again! Do it again!']]),
  ],
  // a trick lands
  trick: [
    ...L('ca', [['y', '[amazed] Ostres, quin nivell!'], ['m', '[impressed] Però si això pesa vint-i-nou quilos!'], ['w', '[worried] Que et faràs mal, criatura!']]),
    ...L('es', [['y', '[amazed] ¡Toma ya! ¡Con una Bicing!'], ['m', '[cheering] ¡Ole tú!'], ['w', '[worried] ¡Que te vas a partir la crisma!']]),
    ...L('en', [['y', '[amazed] No way! On a rental bike!'], ['m', '[impressed] Somebody call Tony!'], ['f', '[cheering] Yes! Do a wheelie!']]),
  ],
  // a pigeon's present lands on them
  splat: [
    ...L('ca', [['m', '[disgusted] No fotis! Al cap! Al cap, tu!'], ['w', '[resigned] Diuen que porta sort. Doncs vinga, a comprar loteria.'], ['f', '[screaming] La jaqueta! Que és nova!'], ['o', '[furious, at the sky] Us conec! Us conec a tots!'], ['y', '[laughing] Bua, quina punteria!']]),
    ...L('es', [['m', '[disgusted] ¡Me cago en la paloma! ¡No, ella en mí!'], ['f', '[screaming] ¡Recién salida de la peluquería!'], ['w', '[solemn] Eso es dinero, hija. Eso es dinero.'], ['o', '[furious, at the sky] ¡Baja aquí si tienes plumas!'], ['y', '[laughing] ¡En toda la calva, qué crack!']]),
    ...L('en', [['m', '[disgusted] Is that. Oh no. Oh, that is warm.'], ['f', '[screaming] My hair! It’s in my hair!'], ['w', '[stately] I have been anointed.'], ['o', '[furious, at the sky] I know it was you! The grey one!'], ['y', '[laughing] Five stars. Authentic local experience.']]),
  ],
  // a pigeon takes the food out of their hand
  snatch: [
    ...L('ca', [['f', '[shouting] El meu croissant! Torna aquí, lladre!'], ['m', '[amazed] Se m’ha endut el fuet! Sencer!'], ['w', '[scolding] Mal educat! Demana-ho, com a mínim!']]),
    ...L('es', [['m', '[shouting] ¡Mi bocadillo de calamares! ¡Será posible!'], ['f', '[outraged] ¡Cuatro euros de helado! ¡Cuatro!'], ['o', '[threatening] ¡Te voy a hacer en pepitoria!']]),
    ...L('en', [['m', '[devastated] My sandwich! That bird has my sandwich!'], ['f', '[impressed] It looked me in the eyes. It knew.'], ['y', '[delighted] Mum! The pigeon likes churros!']]),
  ],
  // you walk past them
  hello: [
    ...L('ca', [['m', '[friendly] Bones!'], ['f', '[friendly] Hola!'], ['w', '[warm] Que vagi bé, maca!'], ['o', '[friendly] Adéu-siau!'], ['y', '[relaxed] Ei, què tal!']]),
    ...L('es', [['m', '[friendly] ¡Buenas!'], ['f', '[friendly] ¡Hola!'], ['w', '[warm] ¡Hasta luego, guapa!'], ['o', '[friendly] ¡Muy buenas!'], ['y', '[relaxed] ¡Qué pasa!']]),
    ...L('en', [['m', '[friendly] Hi there!'], ['f', '[friendly] Isn’t it lovely here?'], ['w', '[warm] Hello, dear!'], ['o', '[friendly] Good to see somebody walking!'], ['y', '[relaxed] Hey!']]),
  ],
  // you fall
  fall: [
    ...L('ca', [['m', '[wincing] Ui! Això ha de fer mal!'], ['y', '[laughing] Un deu! Un deu a la castanya!']]),
    ...L('es', [['m', '[wincing] ¡Madre mía, qué leche!'], ['w', '[scolding] ¡Si es que se veía venir!']]),
    ...L('en', [['f', '[wincing] Ooh! That’s going to leave a mark.'], ['y', '[laughing] Please tell me someone got that!']]),
  ],
};
/** Every line with its name: the kind of moment, the language and a number, such as walk-ca-03. */
export const ALL = Object.entries(LINES).flatMap(([when, rows]) => { const n = {}; return rows.map(r => ({ id: `${when}-${r.lang}-${String(n[r.lang] = (n[r.lang] || 0) + 1).padStart(2, '0')}`, when, ...r, show: r.text.replace(/\[[^\]]*\]\s*/g, '') })); });
