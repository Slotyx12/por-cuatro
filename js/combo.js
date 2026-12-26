// Combos de fuego: dianas que hay que tocar en orden y deprisa. Sin DOM, para poder probarlo.
/* x, y en anchos de cuerpo desde los hombros, vistos en el espejo: así la misma diana sirve para la mano ante la cámara y para la pantalla.
   Pensadas para diestros: la mano llega más lejos por su lado que cruzada por delante */
const ZONAS = [[.98, .05], [-.72, .05], [.16, .84], [.12, -.72]], lim = (v, a, b) => Math.min(b, Math.max(a, v));
export const RADIO = .3;
export const cuantas = nivel => nivel >= 1.5 ? 4 : 3, plazo = (nivel, camara) => (nivel >= 1.5 ? 3.3 : 3.4 - .5 * lim(nivel, 0, 1)) + (camara ? .8 : 0);
export class Combo {
  /* T: segundos de reloj real */
  constructor(T, { nivel = 1, zurdo = false, camara = false, az = Math.random } = {}) {
    const z = ZONAS.map(q => [az(), q]).sort((a, b) => a[0] - b[0]).slice(0, cuantas(nivel)), s = zurdo ? -1 : 1;
    this.dianas = z.map(([, [x, y]]) => ({ x: (x + (az() - .5) * .16) * s, y: y + (az() - .5) * .16, tecla: Math.abs(x) > .5 ? x * s > 0 ? 'ArrowRight' : 'ArrowLeft' : y > 0 ? 'ArrowUp' : 'ArrowDown' })); this.i = 0; this.T = T; this.dura = plazo(nivel, camara); this.fin = null; this.u = null;
  }
  get diana() { return this.dianas[this.i] }
  /* lo que queda, de 1 a 0 */
  queda(T) { return lim(1 - (T - this.T) / this.dura, 0, 1) }
  paso(T) { if (!this.fin && T - this.T >= this.dura) this.fin = 'tarde'; return this.fin }
  acierta(T) { if (this.paso(T)) return false; if (++this.i >= this.dianas.length) this.fin = 'bien'; return true }
  tecla(k, T) { return !this.fin && this.diana.tecla === k && this.acierta(T) }
  toca(x, y, T, r = RADIO) { return !this.fin && Math.hypot(x - this.diana.x, y - this.diana.y) <= r && this.acierta(T) }
  /* la mano va deprisa y la cámara la ve a saltos: cuenta también si pasa por encima entre dos imágenes */
  mano(x, y, T) { const u = this.u; this.u = [x, y]; if (this.fin) return false; const [a, b] = u || [x, y], d = this.diana, dx = x - a, dy = y - b, k = lim(((d.x - a) * dx + (d.y - b) * dy) / (dx * dx + dy * dy || 1), 0, 1); return this.toca(a + dx * k, b + dy * k, T) }
}
/* cuándo sale uno: al azar, tras un golpe de tu pareja, nunca dos muy seguidos */
export class Suerte { constructor(az = Math.random) { this.az = az; this.ult = null } sale(T) { if (this.ult === null) this.ult = T - 28; if (T - this.ult < 45 || this.az() > .35) return false; this.ult = T; return true } }
