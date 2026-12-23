// El partido. Lo dirige quien crea la partida (host); los demás reproducen lo que les llega.
// Cada golpe viaja como un único mensaje y cada navegador calcula la misma trayectoria.
import { LARGA } from './tele.js'; import * as F from './fisica.js'; import * as M from './reglas.js';
export const FUERTE = .5, CANSADO = .2; // energía para sacar la bola de la pista y para empezar a notar el cansancio
const TIPOS = ['drive', 'liftada', 'picada', 'globo', 'remate'];
const { lado, equipo, pareja, VENTANA } = F, lim = (v, a, b) => Math.min(b, Math.max(a, v)), num = v => typeof v === 'number' && isFinite(v);
export const NIVEL = [{ ritmo: .74, cal: [.3, .85], falla: .13, pot: .25 }, { ritmo: .85, cal: [.5, 1], falla: .08, pot: .45 }, { ritmo: .96, cal: [.72, 1], falla: .045, pot: .7 }];
export class Partido {
  /* gente: 4 de {tipo:'yo'|'bot'|'red', nombre, zurdo, camara} o null · manda(msg): a los demás · avisa(k,datos): a la pantalla */
  constructor(o) { Object.assign(this, { mn: [], ld: [], host: true, yo: 0, modo: 'partido', nivel: 1, meta: 3, manda() { }, avisa() { }, az: Math.random }, o); this.m = M.nuevo(this.meta); this.fase = 'espera'; this.id = 0; this.tiro = null; this.cola = null; this.T = null; this.pos = [[2.5, -7], [-2.5, -7], [-2.5, 7], [2.5, 7]].map(p => p.slice()); this.pos[0][0] = -2.5; this.pos[1][0] = 2.5; this.vel = [0, 0, 0, 0].map(() => [0, 0]); this.sw = [null, null, null, null]; this.vivas = {}; this.lis = [1, 1, 1, 1]; this.en = [.7, .7, .7, .7]; this.cansado = [false, false, false, false]; this.mira = [0, 0, Math.PI, Math.PI]; if (this.modo === 'partido') this.pos = [0, 1, 2, 3].map(i => [Math.sign(this.casa(i)) * (6.7 + (i & 1) * .3), lado(equipo(i)) * .65]); this.stats = { golpes: 0, racha: 0, mejor: 0, bolas: 0 } }
  casa(i) { return ((i & 1) ? 1 : -1) * 2.5 * lado(equipo(i)) }
  busca(c, t, desde) { return F.intercepta(c, t, this.pos.map((p, i) => this.gente[i] ? p : [99, 99]), { desde, vel: this.cansado.map(x => x ? .8 : 1), alto: this.gente.map((g, i) => !!g && (g.tipo !== 'bot' || (this.en[i] >= FUERTE && this.nivel > 0 && this.az() < .15))) }) }
  get n() { return NIVEL[this.nivel] }
  /* ---- host: punto a punto ---- */
  empieza(T) { this.T = T; this.modo === 'entreno' ? this.lanzador(T + 1.5) : this.entra(T) }
  entra(T) { this.fase = 'entrada'; this.Tn = T + 3; this.manda(this.foto()) }
  coloca(T) { const s = M.saca(this.m), q = F.sitios(s, M.par(this.m)); this.id++; this.pon({ k: 'saque', id: this.id, m: this.m, s, q, T }); this.manda(this.foto()) }
  foto() { return { k: 'foto', fase: this.fase, id: this.id, m: this.m, s: this.sq && this.sq.s, q: this.sq && this.sq.q, T: this.Ts, en: this.en, tiro: this.fase === 'juego' && this.tiro ? { t: this.tiro.t, m: this.tiro.m } : null, pos: this.pos, gana: this.gana, por: this.por } }
  pon(d) { this.m = d.m; this.fase = 'saque'; this.id = d.id; this.sq = { s: d.s, q: d.q }; this.Ts = d.T; this.tiro = this.cola = null; this.botT = d.T + 1.6 + this.az() * .7; this.avisa('saque', d) }
  lanzador(T) { this.fase = 'pausa'; this.Tn = T }
  bolaMaquina(T) { const r = this.az(), alto = r < .3, x = (this.az() * 2 - 1); this.id++; this.stats.bolas++; const t = F.golpe({ P: [x * 2, 1.1, 6.5], by: 2, t0: T, tipo: alto ? 'globo' : 'drive', aim: lim(this.az() * 1.3 - .65, -1, 1), pot: alto ? 0 : .05 + this.az() * .3, cal: 1, az: this.az }); if (alto) { t.V = [t.V[0] * .9, t.V[1], t.V[2] * .72] } this.aplica(t) }
  /* golpe de un jugador de aquí. g: {t, aim, pot, tipo}, t en tiempo de partido */
  golpear(s, g, T = this.T) {
    { const p = this.pos[s], w = this.mira[s] + (g.reves ? 1.2 : -1.2) * (this.gente[s].zurdo ? -1 : 1); this.sw[s] = { T, P: [p[0] + Math.sin(w) * .7, 1, p[1] + Math.cos(w) * .7] } }
    if (this.fase === 'saque' && this.sq.s === s && T > this.Ts + .5 && !this.cola) { const { q } = this.sq, cal = g.cal ?? 1 - Math.max(0, g.pot - .72) * 1.9 * this.az(); return this.lanza(F.golpe({ P: q.P, by: s, t0: T + .02, aim: g.aim, pot: g.pot, cal, az: this.az, saque: { sx: q.sx, rec: q.rec } })), 'saque' }
    const c = this.tiro; let m = c && c.m; if (c && c.previa && c.previa.rec === s && T < c.previa.ti + VENTANA + .12) m = c.previa; if (this.fase !== 'juego' || !m || m.rec !== s || this.cola) return 'aire'; const err = g.t - m.ti; if (err < -VENTANA) { this.avisa('aire', { s, err }); return 'pronto' } if (err > VENTANA + .06) { this.avisa('aire', { s, err }); return 'tarde' }
    const t0 = Math.max(T + .005, m.ti), P = F.enTiempo(c.c, t0); if (t0 > c.c.fin.t - .01) return 'tarde'; const can = this.cansado[s], baja = g.tipo === 'picada' && c.c && F.enTiempo(c.c, Math.max(T, m.ti))[1] < .75 ? .85 : 1, cal = baja * F.calidad(err, m.ap) * (can ? .88 : 1) * (this.modo === 'entreno' ? 1 : 1 - lim((this.pel - 9) * .03, 0, .6)), tipo = g.tipo === 'globo' ? 'globo' : P[1] > 1.6 && !g.plano ? 'remate' : TIPOS.includes(g.tipo) && g.tipo !== 'remate' ? g.tipo : 'drive', fuerza = Math.min(can ? .5 : 1, tipo === 'remate' ? g.pot + .1 : g.pot), fuerte = this.en[s] >= FUERTE; P[1] = Math.max(P[1], .25);
    this.lanza(F.golpe({ P, by: s, t0, tipo, aim: g.aim, pot: fuerza, cal, az: this.az, fuerte, efecto: g.efecto || 0 })); this.avisa('nota', { s, err, cal, tipo, aim: g.aim, reves: g.reves ?? this.ladoDe(s, P[0]) < 0, cristal: c.c.ev.some(e => e.t < t0 && (e.k === 'cristal' || e.k === 'valla')), volea: !c.t.saque && !c.c.ev.some(e => e.t < t0 && e.k === 'suelo'), V: this.cola ? this.cola.t.V : null, corto: tipo === 'remate' && fuerza > .7 && !fuerte }); if (Math.abs(err) < .11) this.en[s] = Math.min(1, this.en[s] + .03); if (this.modo === 'entreno') { const e = this.stats; e.golpes++; e.racha++; e.mejor = Math.max(e.mejor, e.racha) } return 'bien';
  }
  lanza(t) { if (!this.host) this.manda({ k: 'golpe', id: this.id, t }); this.acepta(t) }
  acepta(t) { const id = ++this.id, m = null; this.cola = { t, id, m }; if (this.host) { const c = F.trayecto(t); this.cola.c = c; this.cola.m = this.busca(c, t); this.manda({ k: 'tiro', id, t, m: this.cola.m, pos: this.pos, en: this.en }) } }
  aplica(t, m, c, id) { c = c || F.trayecto(t); if (id) this.id = id; if (m === undefined) m = this.busca(c, t); this.fase = 'juego'; this.tiro = { t, c, m, ie: 0 }; this.cola = null; this.pel = t.saque || this.modo === 'entreno' ? 1 : (this.pel || 0) + 1; const s = t.by; this.sw[s] = { T: t.t0, P: t.P, tipo: t.tipo, saque: !!t.saque }; this.en[s] = Math.max(0, this.en[s] - (t.pc ? .5 : .025 + .08 * (t.pot || 0) ** 2 + (t.tipo === 'remate' ? .04 : 0))); this.avisa('golpe', t); if (this.host && m && this.gente[m.rec] && this.gente[m.rec].tipo === 'bot') this.piensa(m) }
  piensa(m, otra) { const n = this.n, a = this.az, r = m.rec, rival = this.pos.filter((p, i) => equipo(i) !== equipo(r)), red = rival.every(p => Math.abs(p[1]) < 5), dif = n.falla + Math.max(0, this.pel - 4) * .018 + m.ap * .9 + (this.tiro.t.tipo === 'remate' ? .12 : 0) + (this.tiro.t.pot || 0) * .05 + (otra ? .25 : 0) + (this.cansado[r] ? .08 : 0), saca = m.y > 1.6 && this.en[r] >= FUERTE && this.nivel > 0 && a() < .22; this.bot = a() < dif ? null : { tipo: m.y < 1.7 && (red ? a() < .42 : a() < .13) ? 'globo' : a() < .25 + this.nivel * .12 ? 'liftada' : m.y > .85 && a() < .1 + this.nivel * .12 ? 'picada' : 'drive', efecto: a() * 1.6 - .8, aim: a() * 1.7 - .85, pot: lim(n.pot * (.5 + a() * .9), 0, 1), cal: (n.cal[0] + a() * (n.cal[1] - n.cal[0])) * (1 - Math.min(.5, m.ap)) }; if (saca && this.bot) Object.assign(this.bot, { tipo: 'drive', pot: 1, cal: Math.max(.6, this.bot.cal), fuerte: true }) }
  /* ---- mensajes ---- */
  recibe(d, de) {
    if (this.host) { if (d.k !== 'golpe') return; const t = limpia(d.t, de); if (!t || d.id !== this.id || this.cola) return; if (this.fase === 'saque') { if (this.sq.s !== de) return; t.saque = { sx: this.sq.q.sx, rec: this.sq.q.rec }; t.P = this.sq.q.P } else if (this.fase !== 'juego' || !this.tiro.m || (this.tiro.m.rec !== de && this.tiro.antes !== de) || Math.abs(t.t0 - this.T) > 1.2 || t.t0 > this.tiro.c.fin.t) return; else { t.saque = null; if (t.pc && this.en[de] < FUERTE - .2) delete t.pc; const P = F.enTiempo(this.tiro.c, t.t0); if (Math.hypot(P[0] - t.P[0], P[2] - t.P[2]) > .5) return } this.acepta(t); return }
    if (d.k === 'otra') { if (this.tiro && this.id === d.id && !this.cola) { this.tiro.previa = this.tiro.m; this.tiro.m = d.m; this.avisa('otra', d.m) } } else if (d.k === 'tiro') { this.corrige(d.pos, d.en); if (this.tiro && this.id === d.id && !this.cola && this.tiro.t.t0 === d.t.t0) this.tiro.m = d.m; else { this.cola = { t: d.t, m: d.m, id: d.id }; this.id = d.id } }
    else if (d.k === 'foto') { if (d.fase === 'saque') this.pon({ ...d }); else { this.m = d.m; this.id = d.id; this.fase = d.fase; this.cola = null; this.sq = { s: d.s, q: d.q }; if (d.tiro) this.aplica(d.tiro.t, d.tiro.m, null, d.id) } this.corrige(d.pos, d.en) } else if (d.k === 'punto') this.cierra(d);
  }
  corrige(p, en) { if (en) en.forEach((v, i) => { if (num(v)) this.en[i] += (v - this.en[i]) * (i === this.yo ? .25 : 1) }); if (p) p.forEach((q, i) => { const a = this.pos[i], k = Math.hypot(a[0] - q[0], a[1] - q[1]) > 1.6 ? 1 : .5; a[0] += (q[0] - a[0]) * k; a[1] += (q[1] - a[1]) * k }) }
  cierra(d) { const antes = this.m; this.m = d.m; this.fase = d.m.gana !== null ? 'fin' : 'punto'; this.gana = d.gana; this.por = d.por; this.Tc = this.T ?? d.T; this.Tn = d.T + (d.rep ? LARGA - 2.6 : 0); this.avisa('punto', { ...d, antes, tiro: this.tiro }) }
  /* ---- un paso ---- */
  paso(T) {
    const dt = lim(this.T === null ? 0 : T - this.T, 0, .25); this.T = T; const c = this.cola; if (c && T >= c.t.t0) this.aplica(c.t, c.m, c.c, c.id);
    if (this.fase === 'juego') { const o = this.tiro; for (; o.ie < o.c.ev.length && o.c.ev[o.ie].t <= T; o.ie++) if (T - o.c.ev[o.ie].t < .3) this.avisa('bote', o.c.ev[o.ie]); if (this.host) this.dirige(T, o) }
    else if (this.host) { if (this.fase === 'entrada') { if (T > this.Tn) this.coloca(T) } else if (this.fase === 'saque' && !this.cola) { const s = this.sq.s, g = this.gente[s]; if (g.tipo === 'bot' ? T > this.botT : T > this.Ts + 25) this.golpear(s, { t: T, aim: this.az() * 1.6 - .8, pot: g.tipo === 'bot' ? this.n.pot * (.6 + this.az() * .6) : .3, cal: g.tipo === 'bot' ? .35 + this.n.cal[0] * .8 + this.az() * .2 : 1 }) } else if (this.fase === 'punto' && T > this.Tn + 2.6) this.coloca(T); else if (this.fase === 'pausa' && T > this.Tn) this.bolaMaquina(T) }
    this.mueve(T, dt); this.suaviza(dt);
  }
  dirige(T, o) {
    const m = o.m, g = m && this.gente[m.rec]; if (g && g.tipo === 'bot' && this.bot && !this.cola && T > m.ti - .12) { const b = this.bot, P = F.enTiempo(o.c, m.ti); this.bot = null; this.acepta(F.golpe({ P, by: m.rec, t0: Math.max(T, m.ti), tipo: b.tipo === 'globo' ? 'globo' : P[1] > 1.6 ? 'remate' : b.tipo, efecto: b.efecto, aim: b.aim, pot: b.pot, cal: b.cal, fuerte: b.fuerte, az: this.az })); return }
    // la bola ha pasado: si tras el cristal aún se puede jugar, segunda oportunidad
    if (m && !o.seg && !this.cola && T > m.ti + .26 + (g && g.tipo === 'red' ? .14 : 0)) { o.seg = true; const q = this.busca(o.c, o.t, T); if (q) { o.antes = m.rec; o.previa = m; o.m = q; this.manda({ k: 'otra', id: this.id, m: q }); this.avisa('otra', q); if (this.gente[q.rec].tipo === 'bot') this.piensa(q, true); return } }
    if (this.cola || T < o.c.fin.t + (g && g.tipo === 'red' ? .35 : 0)) return; const f = o.c.fin;
    if (this.modo === 'entreno') { if (o.t.by === 2) { this.stats.racha = 0; this.avisa('fallo') } else this.avisa('entro', f); return this.lanzador(T + .9) }
    const falta = f.por === 'saque' || (o.t.saque && f.gana !== equipo(o.t.by)); const d = { k: 'punto', m: falta ? M.falta(this.m) : M.punto(this.m, f.gana), gana: falta && this.m.intento === 1 ? null : f.gana, por: falta ? 'saque' : f.por, T }; if (!falta && this.repite && T - (this.Tr ?? -99) > 30 && ((this.pel || 0) >= 9 || /^por (tres|cuatro)$/.test(f.por) || (o.t.tipo === 'remate' && f.gana === equipo(o.t.by)))) { d.rep = true; this.Tr = T } this.cierra(d); this.manda(d);
  }
  ladoDe(s, x) { const zur = this.gente[s] && this.gente[s].zurdo ? -1 : 1; return (x - this.pos[s][0]) * lado(equipo(s)) * zur >= 0 ? 1 : -1 } // 1: lado de la derecha
  /* corre a su sitio; con cámara, se coloca de derecha o de revés según dónde tengas la mano */
  mueve(T, dt) {
    const o = this.tiro, juego = this.fase === 'juego' && o, B = this.bola(); for (let i = 0; i < 4; i++) {
      if (!this.gente[i]) continue; const e = equipo(i), s = lado(e), p = this.pos[i], casa = this.casa(i), sx = Math.sign(casa), m = juego && o.m && o.m.rec === i ? o.m : null; let x = casa, z = s * 6.8, v = 3.6, sigue = false;
      if (this.fase === 'saque' && this.sq) { [x, z] = this.sq.q.pos[i]; v = 4.4 }
      else if (this.fase === 'entrada') v = 3.2;
      else if (this.fase === 'fin') { v = 2.2; if (T < this.Tn + 1.8) { x = p[0]; z = p[1] } else if (Math.abs(p[0]) > 4.3 && Math.abs(p[1]) < .95) { x = sx * 7.4; z = s * .65 } else { x = sx * 4.5; z = s * .65 } } // salen por la puerta
      else if (juego) {
        if (m && !this.cola) {
          if (T < m.ti + .06) { const dom = (this.gente[i].zurdo ? -1 : 1) * s, vi = this.vivas[i]; let l = Math.abs(m.x - p[0]) < .25 ? dom : Math.sign(m.x - p[0]); if (vi && T - vi.T < .5 && Math.abs(vi.x) > .2 && m.ti - T > .4) l = vi.x > 0 ? dom : -dom; x = lim(m.x - l * .62, -4.7, 4.7); z = s * lim(Math.abs(m.z) + .2, .7, 9.6); const d = Math.hypot(x - p[0], z - p[1]), q = m.ti - T - .05; v = lim(d / Math.max(.05, q), 2.4, 7.5) }
          else { const f = F.enTiempo(o.c, T + .4); x = lim(f[0] - Math.sign(f[0] - p[0]) * .6, -4.6, 4.6); z = s * lim(Math.abs(f[2]), .8, 9.4); v = 4.6 } // se le ha pasado: va tras ella
          sigue = true }
        else if (equipo(o.t.by) === e) z = s * (o.t.tipo === 'globo' || o.t.tipo === 'remate' ? 3.2 : Math.abs(p[1]) < 5 ? 3.4 : 5.8);
        else { const k = o.m; z = s * (o.t.tipo === 'globo' ? 7.4 : k && Math.abs(k.z) < 5 ? 3.5 : 6.9); if (k) x += lim((k.x - casa) * .22, -1, 1) }
      } else if (this.modo === 'entreno') { x = i ? casa : -.6; z = s * (i ? 7 : 6.4) } else { x = p[0]; z = p[1] }
      if (Math.abs(p[0]) > 4.75 && this.fase !== 'fin') { x = sx * 4.4; z = s * .65 } // entra por la puerta
      const turno = (m && !this.cola && T < m.ti + .3) || (this.fase === 'saque' && this.sq && this.sq.s === i); this.lis[i] = lim(this.lis[i] + (turno ? -dt : dt) * 5, 0, 1);
      if (this.cansado[i]) v *= .8;
      const dx = x - p[0], dz = z - p[1], d = Math.hypot(dx, dz), q = Math.min(d, v * dt), w = this.vel[i], k = Math.min(1, dt * 9), ux = d > .02 ? dx / d * Math.min(v, d * 7) : 0, uz = d > .02 ? dz / d * Math.min(v, d * 7) : 0; w[0] += (ux - w[0]) * k; w[1] += (uz - w[1]) * k; if (d > .02) { p[0] += dx / d * q; p[1] += dz / d * q }
      // energía: correr gasta, parar recupera
      const vel = Math.hypot(...w), des = juego ? (vel < .6 ? .031 : .007) : .056; this.en[i] = lim(this.en[i] + dt * des * (this.modo === 'entreno' ? 2.6 : 1) - (juego ? q * .0162 : 0), 0, 1); if (this.en[i] < CANSADO) this.cansado[i] = true; else if (this.en[i] > .36) this.cansado[i] = false;
      // hacia dónde mira: a la red, algo hacia la bola, y se gira del todo si la tiene detrás
      const red = e ? Math.PI : 0, giro = a => Math.atan2(Math.sin(a), Math.cos(a)); let quiere = red; if ((this.fase === 'entrada' || this.fase === 'fin' || Math.abs(p[0]) > 4.75) && vel > .5) quiere = Math.atan2(w[0], w[1]); else if (juego && B) { const df = giro(Math.atan2(B[0] - p[0], B[2] - p[1]) - red), atras = B[2] * s > Math.abs(p[1]) + .15; quiere = red + (sigue && atras ? (m.ti - T < .16 && T < m.ti + .05 ? lim(df, -1.5, 1.5) : df) : lim(df, -.55, .55)) }
      this.mira[i] = giro(this.mira[i] + giro(quiere - this.mira[i]) * Math.min(1, dt * (sigue ? 11 : 7)));
    }
  }
  bola() { const T = this.T; if (this.tiro && (this.fase === 'juego' || this.fase === 'punto' || this.fase === 'fin' || this.fase === 'pausa')) return T < this.tiro.c.t0 + this.tiro.c.N * F.DT ? F.enTiempo(this.tiro.c, T) : null; if (this.fase === 'saque' && this.sq) { const P = this.sq.q.P, h = Math.abs(Math.sin(T * 4.2)); return [P[0], this.cola ? P[1] : .06 + h * .85, P[2]] } return null }
  salto(i) { const o = this.tiro, m = o && this.fase === 'juego' && o.m && o.m.rec === i ? o.m : null, w = this.sw[i], [y, t] = m ? [m.y, m.ti] : w ? [w.P[1], w.T] : [0, 0], f = Math.abs(this.T - t) / .24; return y > 1.95 && f < 1 ? Math.min(.38, (y - 1.9) * .75) * (1 - f * f) : 0 }
  /* mano de cada jugador para dibujarlo. viva: mano real vista por la cámara. p: 1 en espera, con la pala vertical delante del cuerpo */
  mano(i) { return this.mn[i] || this.manoYa(i) }
  /* la mano no puede ir más deprisa que un brazo: suaviza los cambios de golpe a última hora */
  suaviza(dt) { for (let i = 0; i < 4; i++) { if (!this.gente[i]) { this.mn[i] = null; continue } const q = this.manoYa(i), a = this.mn[i]; if (a) { const d = Math.hypot((q.x - a.x) * .55, (q.y - a.y) * .55, q.z - a.z), k = d > 13 * dt ? 13 * dt / d : 1, u = 9 * dt, h = (v, w) => v + lim(w - v, -u, u), g = b => b.g ?? lim(b.x * .3, -.42, .42); this.mn[i] = { x: mez(a.x, q.x, k), y: mez(a.y, q.y, k), z: mez(a.z, q.z, k), p: h(a.p || 0, q.p || 0), s: h(a.s || 0, q.s || 0), g: h(g(a), g(q)), a: q.a || 0 } } else this.mn[i] = q } }
  manoYa(i) {
    const T = this.T, o = this.tiro, m = o && this.fase === 'juego' && o.m && o.m.rec === i ? o.m : null, S = v => { v = lim(v, 0, 1); return v * v * (3 - 2 * v) }, giraDe = a => a.g ?? lim(a.x * .3, -.42, .42), z = (a, b, k) => ({ x: mez(a.x, b.x, k), y: mez(a.y, b.y, k), z: mez(a.z, b.z, k), p: mez(a.p || 0, b.p || 0, k), s: mez(a.s || 0, b.s || 0, k), g: mez(giraDe(a), giraDe(b), k), a: (k < .5 ? a.a : b.a) || 0 });
    const can = this.cansado[i], listo = can ? { x: .2, y: -.95, z: .3, p: .75 } : { x: .1, y: -.72, z: .36, p: 1 }, w = this.sw[i], v = this.vivas[i], real = v && T - v.T < .6, r = real ? z({ x: v.x, y: v.y, z: .3 }, listo, S(this.lis[i])) : listo;
    // de derecha o de revés se decide una vez por bola, medio segundo antes
    let la = 0; const lado_ = (ob, X, Y, Z) => { const L = this.ld[i]; if (L && L.o === ob) la = L.s; else { la = cont(X, Y, Z).x < 0 ? -1 : 1; this.ld[i] = { o: ob, s: la } } };
    // punto de contacto visto desde el cuerpo, que puede estar girado
    const cont = (X, Y, Z) => { const a = this.mira[i], dx = X - this.pos[i][0], dz = Z - this.pos[i][1], l = (dx * Math.cos(a) - dz * Math.sin(a)) * (this.gente[i].zurdo ? 1 : -1), f = dx * Math.sin(a) + dz * Math.cos(a); const x = lim(l * 1.15, -1.1, 1.1); return { x: la ? la * Math.max(.25, x * la) : x, y: lim((Y - 1.42) / .55 - (Y > 1.7 ? .5 : 0), -1.9, 1.2), z: lim(f * .6, -.35, .45) } };
    if (m && T < m.ti + .3 && !(w && T >= w.T && T - w.T < SIGUE + .2 && m.ti - T > IDA + .2)) { const f = m.ti - T; if (f > .55) return r; lado_(m, m.x, m.y, m.z); Object.assign(this.ld[i], { m, T }); const c = cont(m.x, m.y, m.z), q = gesto(c, m.y > 1.6, 'drive'); if (f > IDA) return z(r, q(-1), S((.55 - f) / .29)); return f > 0 ? q(-S2(f / IDA)) : z(q(0), r, S((-f - .1) / .2)) }
    if (w && T >= w.T && T - w.T < SIGUE + .55) { const f = T - w.T; if (w.saque) la = 1; else if (this.ld[i] && this.ld[i].w === w) la = this.ld[i].s; else { const L = this.ld[i], c = cont(...w.P); la = L && L.m && T - L.T < .6 ? L.s : c.x < 0 ? -1 : 1; this.ld[i] = { w, s: la } } const q = gesto(cont(...w.P), w.P[1] > 1.6 || w.tipo === 'remate', w.tipo); if (f >= SIGUE) return z(q(1), r, S((f - SIGUE - .08) / .45)); return w.saque ? q(mez(-1, 1, S(f / SIGUE))) : q(1 - (1 - f / SIGUE) ** 2) }
    if (this.fase === 'saque' && this.sq && this.sq.s === i) { la = 1; return z(r, gesto(cont(...this.sq.q.P), false, 'drive')(-1), S((T - this.Ts) / .6)) }; return r;
  }
}
/* gesto completo de un golpe, de −1 (brazo atrás, al lado del cuerpo) a 1 (brazo cruzado por delante), con la bola en 0.
   La mano da media vuelta alrededor del cuerpo y el tronco la acompaña; en el remate, por encima de la cabeza. s: peso del gesto, g: giro del tronco, a: remate */
export const IDA = .24, SIGUE = .38; const mez = (a, b, k) => a + (b - a) * k, S2 = v => 1 - (1 - v) ** 2, G = Math.PI / 180;
export function gesto(c, alto, tipo) {
  if (alto) { const A = { x: .55, y: .55, z: -.4 }, M = { x: .25, y: .45, z: .62 }, B = { x: -.5, y: -1.05, z: .3 }; return k => { const d = k < 0 ? { x: mez(c.x, A.x, -k), y: mez(c.y, A.y, -k) + Math.sin(-k * Math.PI) * .12, z: mez(c.z, A.z, -k) } : Object.fromEntries(['x', 'y', 'z'].map(e => [e, (1 - k) ** 2 * c[e] + 2 * k * (1 - k) * M[e] + k * k * B[e]])); return { ...d, p: 0, s: 1, g: k < 0 ? .1 - k * .55 : .1 - k * .75, a: 1 } } }
  const reves = c.x < 0, R0 = Math.hypot(c.x * .55, c.z + .1); let t0 = Math.atan2(c.z + .1, c.x * .55); if (reves && t0 < 0) t0 += 2 * Math.PI; const ini = reves ? Math.max(185 * G, t0 + 40 * G) : Math.min(-40 * G, t0 - 40 * G), fin = ini + (reves ? -175 : 180) * G, yi = tipo === 'picada' ? .3 : tipo === 'liftada' || tipo === 'globo' ? -.95 : -.35, yf = { picada: -.75, globo: 1, liftada: .6 }[tipo] ?? .25;
  return k => { const n = Math.abs(k), t = mez(t0, k < 0 ? ini : fin, n), R = mez(R0, .54, S2(n)); return { x: Math.cos(t) * R / .55, y: mez(c.y, k < 0 ? yi : yf, n), z: Math.sin(t) * R - .1, p: 0, s: 1, g: (reves ? -1 : 1) * (k < 0 ? .12 + n * .7 : .12 - n * .85), a: 0 } };
}
function limpia(t, de) { if (!t || t.by !== de || !num(t.t0) || !Array.isArray(t.P) || !Array.isArray(t.V) || t.P.length !== 3 || t.V.length !== 3 || !t.P.every(num) || !t.V.every(num) || Math.hypot(...t.V) > 60) return null; return { by: de, t0: t.t0, tipo: TIPOS.includes(t.tipo) ? t.tipo : 'drive', P: t.P.slice(), V: t.V.slice(), pot: num(t.pot) ? lim(t.pot, 0, 1) : .5, saque: null, ...(t.pc ? { pc: num(t.pc) ? lim(t.pc, .3, 1) : .8 } : {}), ...(Array.isArray(t.E) && t.E.length === 2 && t.E.every(num) ? { E: [lim(t.E[0], -6, 6), lim(t.E[1], 0, 5)] } : {}) } }
