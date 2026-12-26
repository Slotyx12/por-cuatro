// Cómo es tu jugador: cuerpo, piel, pelo, zapatillas y adornos. Todo es gratis, no hace falta ninguna medalla. Solo datos: atleta.js y adornos.js los pintan.
export const DE_SERIE = 'serie';
/* cuerpos disponibles: el id es el modelo de assets/gente */
export const CUERPOS = [
  { id: 'm026', s: 'm', t: 'Pelo corto', d: 'Tirantes y pantalón corto' }, { id: 'm300', s: 'm', t: 'Rastas', d: 'Manga corta y calcetín alto' },
  { id: 'f013', s: 'f', t: 'Coleta', d: 'Tirantes y pantalón largo' }, { id: 'f012', s: 'f', t: 'Flequillo', d: 'Sudadera y pantalón corto' }];
/* lo que lleva de serie cada cuerpo, arriba y abajo */
export const LLEVA = { m026: ['tirantes', 'corto'], m300: ['corta', 'corto'], f013: ['tirantes', 'largo'], f012: ['larga', 'corto'] };
export const TORSOS = [{ id: 'tirantes', t: 'De tirantes' }, { id: 'larga', t: 'Manga larga' }], PIERNAS = [{ id: 'corto', t: 'Pantalón corto' }, { id: 'largo', t: 'Pantalón largo' }, { id: 'falda', t: 'Falda', s: 'f' }];
export const lleva = (id, l) => [0, 1].map(i => { const v = l && l[['torso', 'pierna'][i]]; return v && v !== DE_SERIE ? v : LLEVA[id][i] });
export const TALLAS = [{ id: 'delgada', t: 'Delgada' }, { id: 'atletica', t: 'Atlética' }, { id: 'fuerte', t: 'Corpulenta' }];
const c = (id, t, c, x) => ({ id, t, c, ...x });
/* r: el tono medio con el que se tiñe el dibujo, más apagado que la muestra */
export const PIELES = [c('p1', 'Muy clara', 0xf6d5c0, { r: 0xd6a894 }), c('p2', 'Clara', 0xe9b996, { r: 0xc59479 }), c('p3', 'Trigueña', 0xd29a6e, { r: 0xb48062 }), c('p4', 'Morena', 0xb07848, { r: 0x986648 }), c('p5', 'Oscura', 0x7f4f2e, { r: 0x774f3b }), c('p6', 'Muy oscura', 0x54331f, { r: 0x543a2e })];
export const PELOS = [c('negro', 'Negro', 0x17120f, { r: 0x14100e }), c('castano', 'Castaño', 0x5a3620, { r: 0x3f281b }), c('cobrizo', 'Cobrizo', 0x96421c, { r: 0x6b3520 }), c('rubio', 'Rubio', 0xc39a55, { r: 0x927450 }), c('platino', 'Platino', 0xe4d9c0, { r: 0xb3a996 }), c('gris', 'Gris', 0x8e8f91, { r: 0x69696b }), c('azul', 'Azul', 0x2f63c8, { r: 0x274a8a }), c('rosa', 'Rosa', 0xe0669a, { r: 0xa4537a }), c('verde', 'Verde', 0x2fa06a, { r: 0x2a7350 })];
export const OJOS = [c('marron', 'Marrones', 0x5a3216), c('miel', 'Miel', 0xa0702a), c('verde', 'Verdes', 0x4f8a4a), c('azul', 'Azules', 0x4a86c0), c('gris', 'Grises', 0x8b98a2)];
/* c: el corte, a: talón y banda, b: suela */
export const ZAPAS = [c('blancas', 'Blancas', 0xf4f4f0, { a: 0x9fb0b4, b: 0xffffff }), c('negras', 'Negras', 0x1b1d20, { a: 0x55595e, b: 0xf2f2ee }), c('lima', 'Lima', 0xd6f03a, { a: 0x14453a, b: 0xffffff }), c('coral', 'Coral', 0xff6b52, { a: 0xffe3d6, b: 0xffffff }), c('marino', 'Marino', 0x1f3f78, { a: 0xff8a2a, b: 0xffffff }), c('cielo', 'Cielo', 0x5cc6ea, { a: 0xffffff, b: 0x123a66 }), c('rosa', 'Rosa', 0xf07fae, { a: 0xffffff, b: 0xffffff }), c('oro', 'Doradas', 0xd9a92a, { a: 0x15191a, b: 0x15191a })];
const TELAS = [c('blanco', 'Blanco', 0xf4f4f0), c('negro', 'Negro', 0x17191c), c('verde', 'Verde', 0x1d7a63), c('lima', 'Lima', 0xe9f23c), c('rojo', 'Rojo', 0xc2342b), c('azul', 'Azul', 0x2a5fb0), c('naranja', 'Naranja', 0xff8a2a), c('rosa', 'Rosa', 0xf07fae)];
/* m: material. tela, duro (plástico, cuero, perla) o metal */
const ORO = 0xe6b64a, PLATA = 0xd9dde0;
export const GAFAS = [c('vista', 'De ver', 0x17191c, { l: 0xdfeef2, o: .16 }), c('pasta', 'De pasta', 0x6b3d1e, { l: 0xdfeef2, o: .16 }), c('redondas', 'Redondas', ORO, { l: 0xdfeef2, o: .16, m: 'metal' }), c('sol', 'De sol', 0x121315, { l: 0x0c0e10, o: .9 }), c('aviador', 'Aviador', ORO, { l: 0x2a2a18, o: .82, m: 'metal' }), c('deporte', 'Deportivas', 0xf4f4f0, { l: 0xff7a2a, o: .93 })];
export const PENDIENTES = [c('bolaoro', 'Bolita de oro', ORO), c('perla', 'Perla', 0xf6efe4), c('brillante', 'Brillante', 0xeaf6ff), c('aro', 'Aro de oro', ORO), c('aroplata', 'Aro de plata', PLATA), c('largo', 'Largos', ORO)];
export const COLLARES = [c('oro', 'Cadena de oro', ORO), c('plata', 'Cadena de plata', PLATA), c('perlas', 'Perlas', 0xf6efe4), c('medalla', 'Medalla', ORO), c('cuero', 'Cordón de cuero', 0x3a2415)];
export const PULSERAS = [c('reloj', 'Reloj deportivo', 0x17191c, { a: 0x3fe0a0 }), c('relojoro', 'Reloj dorado', ORO, { a: 0xf4f4f0 }), c('cuero', 'Pulsera de cuero', 0x5a3216), c('plata', 'Pulsera de plata', PLATA)];
/* campo, título, cómo se llama no llevar nada y opciones. zona: a qué parte mira la cámara. no: por qué no se vería con ese cuerpo y esa ropa */
export const PARTES = [
  ['cuerpo', 'Cuerpo', 'cuerpo', [['talla', 'Complexión', 'Media', TALLAS], ['piel', 'Color de piel', 'La suya', PIELES, { zona: 'cara' }], ['pelo', 'Color de pelo', 'El suyo', PELOS, { zona: 'cara' }], ['ojos', 'Color de ojos', 'Los suyos', OJOS, { zona: 'cara' }]]],
  ['ropa', 'Ropa', 'cuerpo', [['torso', 'Camiseta', 'La suya', TORSOS], ['pierna', 'Pantalón o falda', 'El suyo', PIERNAS], ['zapas', 'Zapatillas', 'Las suyas', ZAPAS, { zona: 'pies' }], ['calce', 'Calcetines', 'Los suyos', TELAS, { zona: 'pies', no: (id, l) => lleva(id, l)[1] === 'largo' && 'Con el pantalón largo no se ven.' }], ['mune', 'Muñequeras', 'Sin muñequeras', TELAS], ['manga', 'Manguito en el brazo de la pala', 'Sin manguito', TELAS, { no: (id, l) => lleva(id, l)[0] === 'larga' && 'Con la manga larga no se ve.' }], ['rodi', 'Rodillera', 'Sin rodillera', TELAS, { zona: 'pies', no: (id, l) => lleva(id, l)[1] === 'largo' && 'Con el pantalón largo no se ve.' }]]],
  ['adornos', 'Adornos', 'cara', [['gafas', 'Gafas', 'Sin gafas', GAFAS], ['pend', 'Pendientes', 'Sin pendientes', PENDIENTES], ['collar', 'Collar', 'Sin collar', COLLARES], ['pulsera', 'Reloj o pulsera', 'Nada', PULSERAS, { zona: 'cuerpo' }]]]];
const CAMPOS = { cara: CUERPOS, ...Object.fromEntries(PARTES.flatMap(p => p[3].map(f => [f[0], f[3]]))) };
export const CLAVES = Object.keys(CAMPOS), opcion = (k, id) => (CAMPOS[k] || []).find(o => o.id === id) || null;
/* deja solo lo que existe */
export const limpiaAspecto = l => { const s = Object.fromEntries(CLAVES.map(k => [k, l && typeof l === 'object' && opcion(k, l[k]) ? l[k] : DE_SERIE])), c = opcion('cara', s.cara); if (s.pierna === 'falda' && !(c && c.s === 'f')) s.pierna = DE_SERIE; return s }; // la falda es solo para los cuerpos de mujer
/* un jugador cualquiera, con más de la mitad de los adornos sin poner */
export const alAzar = (az = Math.random) => { const de = L => L[Math.min(L.length - 1, az() * L.length | 0)].id, s = { cara: de(CUERPOS) }; for (const k of CLAVES) if (k !== 'cara') s[k] = az() < ({ piel: .9, pelo: .85, ojos: .8, zapas: .85, talla: .7, torso: .5, pierna: .6 }[k] || .4) ? de(k === 'pelo' && az() < .75 ? PELOS.slice(0, 6) : CAMPOS[k]) : DE_SERIE; return limpiaAspecto(s) };
/* lo que necesita atleta.js: los datos de cada opción, o nada si va de serie */
export const datos = l => { const s = {}; for (const k of CLAVES) { const o = l && opcion(k, l[k]); if (o) s[k] = o } return s };
/* si un jugador de la máquina tiene tu mismo cuerpo, cambia de piel y de pelo para que no parezca tu gemelo */
export const distinto = (k, l) => ({ ...limpiaAspecto(null), cara: k, piel: ['p1', 'p2', 'p3'].includes(l.piel) || (l.piel === DE_SERIE && k !== 'm300') ? 'p5' : 'p2', pelo: k === 'm300' ? l.pelo === 'castano' ? 'cobrizo' : 'castano' : ['castano', 'cobrizo', 'negro', DE_SERIE].includes(l.pelo) ? 'rubio' : 'castano' });
