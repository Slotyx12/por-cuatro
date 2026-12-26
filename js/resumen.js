// Lo que has hecho en un partido: se apunta con los avisos del juego y se enseña al acabar. Sin DOM.
import { equipo } from './fisica.js';
const GOLPE = { fuego: ['bola de fuego', 'bolas de fuego'], remate: ['remate', 'remates'], globo: ['globo', 'globos'], bandeja: ['bandeja', 'bandejas'], vibora: ['víbora', 'víboras'], dejada: ['dejada', 'dejadas'], contra: ['contrapared', 'contraparedes'], bajada: ['bajada tras el cristal', 'bajadas tras el cristal'], liftada: ['liftada', 'liftadas'], picada: ['picada', 'picadas'], drive: ['bola plana', 'bolas planas'], saque: ['saque directo', 'saques directos'] };
const FALLO = { escapa: ['bola que no devolviste', 'bolas que no devolviste'], red: ['bola a la red', 'bolas a la red'], fuera: ['bola fuera', 'bolas fuera'], cristal: ['bola directa al cristal o a la valla', 'bolas directas al cristal o a la valla'], saque: ['doble falta', 'dobles faltas'] };
export class Resumen {
  constructor(yo = 0) { this.yo = yo; this.bien = this.pronto = this.tarde = 0; this.vel = 0; this.gana = {}; this.falla = {}; this.pts = [0, 0]; this.largo = 0 }
  golpe(d) { const e = d.err; this[Math.abs(e) < .13 ? 'bien' : e < 0 ? 'pronto' : 'tarde']++; if (d.V) this.vel = Math.max(this.vel, Math.round(Math.hypot(...d.V) * 3.6)) }
  aire(err) { if (Math.abs(err) < .75) this[err < 0 ? 'pronto' : 'tarde']++ }
  punto(d, pel) {
    if (d.gana === null) return; const mio = equipo(this.yo), o = d.tiro, t = o && o.t, suma = (q, k) => q[k] = (q[k] || 0) + 1; this.pts[d.gana === mio ? 0 : 1]++; this.largo = Math.max(this.largo, pel || 0); if (!t) return;
    if (d.gana === mio) { if (t.by === this.yo && d.por !== 'saque') suma(this.gana, t.fu ? 'fuego' : t.saque ? 'saque' : t.tipo in GOLPE ? t.tipo : 'drive') }
    else if (t.by === this.yo) suma(this.falla, d.por === 'saque' ? 'saque' : d.por === 'red' || d.por === 'propio' ? 'red' : d.por === 'cristal' || d.por === 'valla' ? 'cristal' : 'fuera'); else if (o.m && o.m.rec === this.yo) suma(this.falla, 'escapa');
  }
  get golpes() { return this.bien + this.pronto + this.tarde }
  lista(q, T) { return Object.entries(q).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${n} ${T[k][n === 1 ? 0 : 1]}`) }
  get ganados() { return this.lista(this.gana, GOLPE) } get fallados() { return this.lista(this.falla, FALLO) }
  consejo() {
    const n = this.golpes, f = this.falla, m = Math.max(0, ...Object.values(f)), k = Object.keys(f).find(q => f[q] === m); if (n < 5) return '';
    if (this.tarde / n > .3 && this.tarde >= this.pronto) return 'Llegas tarde a muchas bolas: empieza el gesto antes de que el aro se cierre del todo.'; if (this.pronto / n > .3) return 'Te adelantas a menudo: espera a que el aro se cierre.';
    if (m >= 2) return { escapa: 'Se te escapan bolas. Si una te pasa, espera: suele volver del cristal.', red: 'Varias se quedan en la red. Prueba con golpes liftados o globos cuando llegues justo.', fuera: 'Se te van largas: baja un poco la fuerza.', cristal: 'Pegas demasiado fuerte para tan poca pista: la bola tiene que botar antes del cristal.', saque: 'En el saque, espera a que la bola esté arriba y la barra llena.' }[k];
    return this.bien / n > .75 ? 'Muy buen ritmo: casi todo a tiempo. Atrévete con un nivel más.' : 'Buen partido. Busca los lados para ganar más puntos directos.';
  }
}
