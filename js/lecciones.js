// Entrenamiento por lecciones: qué bolas lanza la máquina y cómo se puntúa cada golpe. Sin DOM.
export const BOLAS = 12;
const r = az => az() * 2 - 1, fondo = az => ({ tipo: 'drive', aim: r(az) * .5, pot: .25 + az() * .45 });
/* solo: momento en que hay que darle (bote, cristal o volea) · lado: 1 derecha, −1 revés · z: distancia a la red donde esperas · vale(d): si el golpe es el que toca */
export const LECCIONES = [
  { id: 'derecha', t: 'Derecha', que: 'Golpes de derecha después del bote.', como: 'Lleva la mano atrás por tu lado y golpea cuando se cierre el aro.', solo: 'bote', lado: 1, z: 7.4, bola: fondo, vale: d => !d.reves && d.tipo !== 'globo', mal: 'Era de derecha' },
  { id: 'reves', t: 'Revés', que: 'Golpes de revés después del bote.', como: 'Empieza con la mano cruzada delante del cuerpo y llévala hacia fuera.', solo: 'bote', lado: -1, z: 7.4, bola: fondo, vale: d => d.reves && d.tipo !== 'globo', mal: 'Era de revés' },
  { id: 'cristal', t: 'Bola tras el cristal', que: 'Deja que la bola rebote en el cristal y devuélvela.', como: 'No tengas prisa: espera a que vuelva del cristal y golpea cuando se cierre el aro.', solo: 'cristal', z: 7.2, bola: az => ({ tipo: 'drive', aim: r(az) * .4, pot: .7 + az() * .3 }), vale: () => true },
  { id: 'globo', t: 'Globo', que: 'Bolas al fondo para echar a los rivales de la red.', como: 'Mueve la mano hacia arriba. Con ratón, arrastra hacia arriba al soltar.', solo: 'bote', z: 7.4, bola: fondo, vale: d => d.tipo === 'globo', mal: 'Era un globo: mano hacia arriba' },
  { id: 'volea', t: 'Volea', que: 'Golpes cerca de la red, antes del bote.', como: 'Gesto corto y rápido, con la pala siempre delante.', solo: 'volea', z: 3, baja: true, bola: az => ({ tipo: 'drive', aim: r(az) * .35, pot: .1 + az() * .35 }), vale: d => d.tipo !== 'globo', mal: 'Era una volea, no un globo' },
  { id: 'remate', t: 'Remate', que: 'Bolas altas para rematar.', como: 'Levanta el brazo para cargar y bájalo cuando se cierre el aro, sin esperar al bote.', solo: 'volea', z: 3.6, alta: true, bola: az => ({ tipo: 'globo', aim: r(az) * .4, pot: 0, corta: .68 + az() * .1 }), vale: d => d.tipo === 'remate', mal: 'Era un remate: brazo arriba y abajo' }];
export const leccion = id => LECCIONES.find(l => l.id === id);
/* peloteo libre: de todo un poco, para practicar también el bote y el cristal */
export const LIBRE = { z: 6.4, bola(az) { const q = az(); this.solo = q < .45 ? 'bote' : q < .65 ? 'cristal' : 'volea'; this.alta = q > .8; this.baja = q > .65 && q <= .8; return this.alta ? leccion('remate').bola(az) : q > .65 ? leccion('volea').bola(az) : leccion(this.solo === 'bote' ? 'derecha' : 'cristal').bola(az) } };
export const estrellas = n => n >= 85 ? 3 : n >= 65 ? 2 : n >= 40 ? 1 : 0;
/* cada bola vale 100: el golpe pedido 40, a tiempo hasta 40 y que entre 20 */
export class Clase {
  constructor(l) { this.l = l; this.p = []; this.g = null; this.n = { pronto: 0, tarde: 0, otro: 0, fuera: 0, escapa: 0 } }
  golpe(d) { const e = Math.abs(d.err), ok = !!this.l.vale(d); if (e >= .13) this.n[d.err < 0 ? 'pronto' : 'tarde']++; if (!ok) this.n.otro++; this.g = { ok, v: (ok ? 40 : 0) + Math.round(40 * Math.max(0, Math.min(1, 1 - (e - .09) / .29))) }; return ok }
  aire(err) { if (Math.abs(err) < .75) this.n[err < 0 ? 'pronto' : 'tarde']++ }
  entro(si) { if (!this.g) return; if (!si) this.n.fuera++; this.p.push(this.g.v + (si ? 20 : 0)); this.g = null }
  fallo() { this.n.escapa++; this.g = null; this.p.push(0) }
  get nota() { return this.p.length ? Math.round(this.p.reduce((a, b) => a + b, 0) / this.p.length) : 0 }
  consejo() {
    const n = this.n, [k, v] = Object.entries(n).sort((a, b) => b[1] - a[1])[0]; if (v < 2) return 'Muy bien. Prueba la siguiente lección.';
    return { pronto: 'Te adelantas: espera a que el aro se cierre del todo.', tarde: 'Llegas tarde: empieza el gesto un poco antes.', otro: 'El golpe no era el de la lección. ' + this.l.como, fuera: 'Muchas se van fuera o a la red: a tiempo y con menos fuerza entran más.', escapa: 'Se te escapan varias: mira el aro, no la bola.' }[k] }
}
