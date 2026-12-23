// El partido. Lo dirige quien crea la partida (host); los demás reproducen lo que les llega.
// Cada golpe viaja como un único mensaje y cada navegador calcula la misma trayectoria.
import * as F from './fisica.js'; import * as M from './reglas.js';
const { lado, equipo, pareja, VENTANA } = F, lim = (v, a, b) => Math.min(b, Math.max(a, v)), num = v => typeof v === 'number' && isFinite(v);
export const NIVEL = [{ ritmo: .74, cal: [.3, .85], falla: .13, pot: .25 }, { ritmo: .85, cal: [.5, 1], falla: .08, pot: .45 }, { ritmo: .96, cal: [.72, 1], falla: .045, pot: .7 }];
export class Partido {
  /* gente: 4 de {tipo:'yo'|'bot'|'red', nombre, zurdo, camara} o null · manda(msg): a los demás · avisa(k,datos): a la pantalla */
  constructor(o) { Object.assign(this, { host: true, yo: 0, modo: 'partido', nivel: 1, meta: 3, manda() { }, avisa() { }, az: Math.random }, o); this.m = M.nuevo(this.meta); this.fase = 'espera'; this.id = 0; this.tiro = null; this.cola = null; this.T = null; this.pos = [[2.5, -7], [-2.5, -7], [-2.5, 7], [2.5, 7]].map(p => p.slice()); this.pos[0][0] = -2.5; this.pos[1][0] = 2.5; this.vel = [0, 0, 0, 0].map(() => [0, 0]); this.sw = [null, null, null, null]; this.vivas = {}; this.stats = { golpes: 0, racha: 0, mejor: 0, bolas: 0 } }
  get n() { return NIVEL[this.nivel] }
  /* ---- host: punto a punto ---- */
  empieza(T) { this.T = T; this.modo === 'entreno' ? this.lanzador(T + 1.5) : this.coloca(T) }
  coloca(T) { const s = M.saca(this.m), q = F.sitios(s, M.par(this.m)); this.id++; this.pon({ k: 'saque', id: this.id, m: this.m, s, q, T }); this.manda(this.foto()) }
  foto() { return { k: 'foto', fase: this.fase, id: this.id, m: this.m, s: this.sq && this.sq.s, q: this.sq && this.sq.q, T: this.Ts, tiro: this.fase === 'juego' && this.tiro ? { t: this.tiro.t, m: this.tiro.m } : null, pos: this.pos, gana: this.gana, por: this.por } }
  pon(d) { this.m = d.m; this.fase = 'saque'; this.id = d.id; this.sq = { s: d.s, q: d.q }; this.Ts = d.T; this.tiro = this.cola = null; this.botT = d.T + 1.6 + this.az() * .7; this.avisa('saque', d) }
  lanzador(T) { this.fase = 'pausa'; this.Tn = T }
  bolaMaquina(T) { const r = this.az(), alto = r < .22, x = (this.az() * 2 - 1); this.id++; this.stats.bolas++; const t = F.golpe({ P: [x * 2, 1.1, 6.5], by: 2, t0: T, tipo: alto ? 'globo' : 'drive', aim: lim(this.az() * 1.3 - .65, -1, 1), pot: alto ? 0 : .05 + this.az() * .3, cal: 1, az: this.az }); if (alto) { t.V = [t.V[0] * .9, t.V[1], t.V[2] * .72] } this.aplica(t) }
  /* golpe de un jugador de aquí. g: {t, aim, pot, tipo}, t en tiempo de partido */
  golpear(s, g, T = this.T) {
    this.sw[s] = { T, lado: g.reves ? -1 : 1, y: 1 };
    if (this.fase === 'saque' && this.sq.s === s && T > this.Ts + .5 && !this.cola) { const { q } = this.sq, cal = g.cal ?? 1 - Math.max(0, g.pot - .72) * 1.9 * this.az(); return this.lanza(F.golpe({ P: q.P, by: s, t0: T + .02, aim: g.aim, pot: g.pot, cal, az: this.az, saque: { sx: q.sx, rec: q.rec } })), 'saque' }
    const c = this.tiro, m = c && c.m; if (this.fase !== 'juego' || !m || m.rec !== s || this.cola) return 'aire'; const err = g.t - m.ti; if (err < -VENTANA) { this.avisa('aire', { s, err }); return 'pronto' } if (err > VENTANA) { this.avisa('aire', { s, err }); return 'tarde' }
    const t0 = Math.max(T + .005, m.ti), P = F.enTiempo(c.c, t0); if (t0 > c.c.fin.t - .01) return 'tarde'; const cal = F.calidad(err, m.ap) * (this.modo === 'entreno' ? 1 : 1 - lim((this.pel - 9) * .03, 0, .6)), tipo = g.tipo === 'globo' ? 'globo' : P[1] > 1.7 ? 'remate' : 'drive'; P[1] = Math.max(P[1], .25);
    this.lanza(F.golpe({ P, by: s, t0, tipo, aim: g.aim, pot: tipo === 'remate' ? Math.min(1, g.pot + .2) : g.pot, cal, az: this.az })); this.avisa('nota', { s, err, cal, tipo }); if (this.modo === 'entreno') { const e = this.stats; e.golpes++; e.racha++; e.mejor = Math.max(e.mejor, e.racha) } return 'bien';
  }
  lanza(t) { if (!this.host) this.manda({ k: 'golpe', id: this.id, t }); this.acepta(t) }
  acepta(t) { const id = ++this.id, m = null; this.cola = { t, id, m }; if (this.host) { const c = F.trayecto(t); this.cola.c = c; this.cola.m = F.intercepta(c, t, this.pos.map((p, i) => this.gente[i] ? p : [99, 99])); this.manda({ k: 'tiro', id, t, m: this.cola.m, pos: this.pos }) } }
  aplica(t, m, c, id) { c = c || F.trayecto(t); if (id) this.id = id; if (m === undefined) m = F.intercepta(c, t, this.pos.map((p, i) => this.gente[i] ? p : [99, 99])); this.fase = 'juego'; this.tiro = { t, c, m, ie: 0 }; this.cola = null; this.pel = t.saque || this.modo === 'entreno' ? 1 : (this.pel || 0) + 1; const s = t.by; this.sw[s] = { T: t.t0, y: t.P[1], lado: this.ladoDe(s, t.P[0]) }; this.avisa('golpe', t); if (this.host && m && this.gente[m.rec] && this.gente[m.rec].tipo === 'bot') this.piensa(m) }
  piensa(m) { const n = this.n, a = this.az, r = m.rec, rival = this.pos.filter((p, i) => equipo(i) !== equipo(r)), red = rival.every(p => Math.abs(p[1]) < 5), dif = n.falla + Math.max(0, this.pel - 4) * .018 + m.ap * .9 + (this.tiro.t.tipo === 'remate' ? .12 : 0) + (this.tiro.t.pot || 0) * .1; this.bot = a() < dif ? null : { tipo: m.y < 1.7 && (red ? a() < .42 : a() < .13) ? 'globo' : 'drive', aim: a() * 1.7 - .85, pot: lim(n.pot * (.5 + a() * .9), 0, 1), cal: (n.cal[0] + a() * (n.cal[1] - n.cal[0])) * (1 - Math.min(.5, m.ap)) } }
  /* ---- mensajes ---- */
  recibe(d, de) {
    if (this.host) { if (d.k !== 'golpe') return; const t = limpia(d.t, de); if (!t || d.id !== this.id || this.cola) return; if (this.fase === 'saque') { if (this.sq.s !== de) return; t.saque = { sx: this.sq.q.sx, rec: this.sq.q.rec }; t.P = this.sq.q.P } else if (this.fase !== 'juego' || !this.tiro.m || this.tiro.m.rec !== de || Math.abs(t.t0 - this.tiro.m.ti) > VENTANA + .5 || t.t0 > this.tiro.c.fin.t) return; else { t.saque = null; const P = F.enTiempo(this.tiro.c, t.t0); if (Math.hypot(P[0] - t.P[0], P[2] - t.P[2]) > .5) return } this.acepta(t); return }
    if (d.k === 'tiro') { this.corrige(d.pos); if (this.tiro && this.id === d.id && !this.cola && this.tiro.t.t0 === d.t.t0) this.tiro.m = d.m; else { this.cola = { t: d.t, m: d.m, id: d.id }; this.id = d.id } }
    else if (d.k === 'foto') { if (d.fase === 'saque') this.pon({ ...d }); else { this.m = d.m; this.id = d.id; this.fase = d.fase; this.cola = null; this.sq = { s: d.s, q: d.q }; if (d.tiro) this.aplica(d.tiro.t, d.tiro.m, null, d.id) } this.corrige(d.pos) } else if (d.k === 'punto') this.cierra(d);
  }
  corrige(p) { if (p) p.forEach((q, i) => { const a = this.pos[i], k = Math.hypot(a[0] - q[0], a[1] - q[1]) > 1.6 ? 1 : .5; a[0] += (q[0] - a[0]) * k; a[1] += (q[1] - a[1]) * k }) }
  cierra(d) { const antes = this.m; this.m = d.m; this.fase = d.m.gana !== null ? 'fin' : 'punto'; this.gana = d.gana; this.por = d.por; this.Tn = d.T; this.avisa('punto', { ...d, antes, tiro: this.tiro }) }
  /* ---- un paso ---- */
  paso(T) {
    const dt = lim(this.T === null ? 0 : T - this.T, 0, .25); this.T = T; const c = this.cola; if (c && T >= c.t.t0) this.aplica(c.t, c.m, c.c, c.id);
    if (this.fase === 'juego') { const o = this.tiro; for (; o.ie < o.c.ev.length && o.c.ev[o.ie].t <= T; o.ie++) if (T - o.c.ev[o.ie].t < .3) this.avisa('bote', o.c.ev[o.ie]); if (this.host) this.dirige(T, o) }
    else if (this.host) { if (this.fase === 'saque' && !this.cola) { const s = this.sq.s, g = this.gente[s]; if (g.tipo === 'bot' ? T > this.botT : T > this.Ts + 25) this.golpear(s, { t: T, aim: this.az() * 1.6 - .8, pot: g.tipo === 'bot' ? this.n.pot * (.6 + this.az() * .6) : .3, cal: g.tipo === 'bot' ? .35 + this.n.cal[0] * .8 + this.az() * .2 : 1 }) } else if (this.fase === 'punto' && T > this.Tn + 2.6) this.coloca(T); else if (this.fase === 'pausa' && T > this.Tn) this.bolaMaquina(T) }
    this.mueve(T, dt);
  }
  dirige(T, o) {
    const m = o.m, g = m && this.gente[m.rec]; if (g && g.tipo === 'bot' && this.bot && !this.cola && T > m.ti - .12) { const b = this.bot, P = F.enTiempo(o.c, m.ti); this.bot = null; this.acepta(F.golpe({ P, by: m.rec, t0: Math.max(T, m.ti), tipo: b.tipo === 'globo' ? 'globo' : P[1] > 1.7 ? 'remate' : 'drive', aim: b.aim, pot: b.pot, cal: b.cal, az: this.az })); return }
    if (this.cola || T < o.c.fin.t + (g && g.tipo === 'red' ? .35 : 0)) return; const f = o.c.fin;
    if (this.modo === 'entreno') { if (o.t.by === 2) { this.stats.racha = 0; this.avisa('fallo') } else this.avisa('entro', f); return this.lanzador(T + .9) }
    const falta = f.por === 'saque' || (o.t.saque && f.gana !== equipo(o.t.by)); const d = { k: 'punto', m: falta ? M.falta(this.m) : M.punto(this.m, f.gana), gana: falta && this.m.intento === 1 ? null : f.gana, por: falta ? 'saque' : f.por, T }; this.cierra(d); this.manda(d);
  }
  ladoDe(s, x) { const zur = this.gente[s] && this.gente[s].zurdo ? -1 : 1; return (x - this.pos[s][0]) * lado(equipo(s)) * zur >= 0 ? 1 : -1 } // 1: lado de la derecha
  mueve(T, dt) {
    const o = this.tiro; for (let i = 0; i < 4; i++) { if (!this.gente[i]) continue; const e = equipo(i), s = lado(e), p = this.pos[i], casa = ((i & 1) ? 1 : -1) * 2.5 * s; let x = casa, z = s * 6.8, v = 3.6;
      if (this.fase === 'saque' && this.sq) { [x, z] = this.sq.q.pos[i]; v = 5 } else if (this.fase === 'juego' && o) { const m = o.m; if (m && m.rec === i && T < m.ti + .1) { const l = Math.abs(m.x - p[0]) < .25 ? (this.gente[i].zurdo ? -1 : 1) * s : Math.sign(m.x - p[0]); x = lim(m.x - l * .62, -4.7, 4.7); z = s * lim(Math.abs(m.z) + .2, .7, 9.7); const d = Math.hypot(x - p[0], z - p[1]), q = m.ti - T - .05; v = lim(d / Math.max(.05, q), 2.4, 7.5) } else if (equipo(o.t.by) === e) z = s * (o.t.tipo === 'globo' || o.t.tipo === 'remate' ? 3.2 : Math.abs(p[1]) < 5 ? 3.4 : 5.8); else { z = s * (o.t.tipo === 'globo' ? 7.4 : m && Math.abs(m.z) < 5 ? 3.5 : 6.9); if (m) x += lim((m.x - casa) * .22, -1, 1) } } else if (this.modo === 'entreno') { x = i ? casa : -.6; z = s * (i ? 7 : 6.4) } else { x = p[0]; z = p[1] }
      const dx = x - p[0], dz = z - p[1], d = Math.hypot(dx, dz), q = Math.min(d, v * dt), w = this.vel[i], k = Math.min(1, dt * 9); const ux = d > .02 ? dx / d * Math.min(v, d * 7) : 0, uz = d > .02 ? dz / d * Math.min(v, d * 7) : 0; w[0] += (ux - w[0]) * k; w[1] += (uz - w[1]) * k; if (d > .02) { p[0] += dx / d * q; p[1] += dz / d * q } }
  }
  bola() { const T = this.T; if (this.tiro && (this.fase === 'juego' || this.fase === 'punto' || this.fase === 'fin' || this.fase === 'pausa')) return T < this.tiro.c.t0 + this.tiro.c.N * F.DT ? F.enTiempo(this.tiro.c, T) : null; if (this.fase === 'saque' && this.sq) { const P = this.sq.q.P, h = Math.abs(Math.sin(T * 4.2)); return [P[0], this.cola ? P[1] : .06 + h * .85, P[2]] } return null }
  /* mano de cada jugador para dibujarlo. viva: mano real vista por la cámara */
  mano(i) {
    const T = this.T, o = this.tiro, m = o && this.fase === 'juego' && o.m && o.m.rec === i ? o.m : null, z = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k }), S = v => v * v * (3 - 2 * v), listo = { x: .45, y: -.45, z: .36 }, w = this.sw[i], v = this.vivas[i]; let r = v && T - v.T < .6 ? { x: v.x, y: v.y, z: .3 } : null; const real = !!r; r = r || listo; const cont = (l, y) => ({ x: .95 * l, y: lim((y - 1.42) / .55, -1.9, 1.5), z: .34 }), atras = l => ({ x: l > 0 ? 1.15 : -.55, y: .15, z: l > 0 ? -.32 : .05 });
    if (m && T < m.ti + .05) { const l = this.ladoDe(i, m.x), f = m.ti - T, c = cont(l, m.y); if (real) return f < .1 ? z(r, c, S(lim(1 - f / .1, 0, 1)) * .8) : r; if (m.y > 1.7) { const a = { x: .5, y: .75, z: -.3 }; return f > .16 ? z(listo, a, S(lim(1.25 - f / .5, 0, 1))) : z(a, { ...c, x: .35 }, S(lim(1 - f / .16, 0, 1))) } return f > .16 ? z(listo, atras(l), S(lim(1.4 - f / .55, 0, 1))) : z(atras(l), c, S(lim(1 - f / .16, 0, 1))) }
    if (w && T >= w.T && T - w.T < .6 && !real) { const f = T - w.T, c = cont(w.lado, w.y), fin = { x: -.5 * w.lado, y: .55, z: .32 }; return f < .2 ? z(c, fin, S(f / .2)) : z(fin, listo, S((f - .2) / .4)) } return r;
  }
}
function limpia(t, de) { if (!t || t.by !== de || !num(t.t0) || !Array.isArray(t.P) || !Array.isArray(t.V) || t.P.length !== 3 || t.V.length !== 3 || !t.P.every(num) || !t.V.every(num) || Math.hypot(...t.V) > 60) return null; return { by: de, t0: t.t0, tipo: ['drive', 'globo', 'remate'].includes(t.tipo) ? t.tipo : 'drive', P: t.P.slice(), V: t.V.slice(), saque: null, ...(t.pc ? { pc: 1 } : {}) } }
