// Realización de televisión: repeticiones a cámara lenta y planos entre puntos. Solo guarda lo dibujado y elige la cámara.
const lim = (v, a, b) => Math.min(b, Math.max(a, v)), mez = (a, b, k) => a + (b - a) * k, S = v => v * v * (3 - 2 * v);
export const LARGA = 7.7; // segundos hasta el siguiente saque cuando hay repetición
export class Tele {
  constructor(az = Math.random) { this.az = az; this.limpia() }
  limpia() { this.f = []; this.r = null; this.p = null; this.ult = -99; this.golpe = null }
  graba(T, jug, bola, fu) { const f = this.f; if (f.length && T < f[f.length - 1].T) f.length = 0; if (f.length && T - f[f.length - 1].T < .012) return; f.push({ T, jug, bola, fu }); while (f.length && T - f[0].T > 7) f.shift() }
  punto(d, T, si, pel = 0) { // d: aviso de punto; si: quiere ver repeticiones
    this.r = this.p = null; if (d.gana === null) return; const t = d.tiro && d.tiro.t, ini = Math.max(T - 3.4, Math.min(T - 2.2, (t ? t.t0 : T) - 1.15)); if (d.rep && si) this.r = { T, ini, fin: T + .3, lado: this.az() < .5 ? -1 : 1, tipo: this.az() * 3 | 0, e: t ? t.by < 2 ? -1 : 1 : 1, quien: t ? t.by : 0, m: null };
    if (d.rep || T - this.ult > 11) { this.ult = T; this.p = { T, gana: d.gana, tipo: pel >= 10 ? 1 : (q => q < .55 ? 0 : q < .78 ? 1 : 2)(this.az()), hasta: d.rep ? si ? 0 : 6.5 : 2.35, a: this.az() * 2 - 1, i: this.az() < .5 ? 0 : 1 } }
  }
  corta() { this.r = this.p = null }
  /* qué enseñar en el instante T: null es el juego normal */
  toma(T) {
    const r = this.r, A0 = 1, D = 5.4; if (r) { const k = (T - r.T - A0) / D; if (k >= 1) this.r = null; else if (k >= 0 && this.f.length > 5) { const t = mez(r.ini, r.fin, k), q = this.en(t); if (!q) return null; return { ...q, cam: this.plano(r, q, k), rep: true, corte: !r.ya && (r.ya = true) } } return null }
    const p = this.p; if (!p) return null; const t = T - p.T; if (t > p.hasta) { this.p = null; return null } if (t < .75) return null; return { celebra: p, corte: !p.ya && (p.ya = true) };
  }
  en(t) { // mezcla los dos fotogramas guardados más cercanos
    const f = this.f; if (!f.length || t < f[0].T - .3) return null; let i = f.findIndex(q => q.T >= t); if (i < 0) i = f.length - 1; if (!i) i = 1; const a = f[i - 1], b = f[i]; if (!b) return null; const k = lim((t - a.T) / (b.T - a.T || 1), 0, 1), num = (u, v) => mez(u, v, k), cerca = a.bola && b.bola && Math.hypot(a.bola[0] - b.bola[0], a.bola[2] - b.bola[2]) < 3;
    return { fuego: !!b.fu, bola: cerca ? a.bola.map((v, j) => num(v, b.bola[j])) : b.bola, jug: b.jug.map((q, j) => { const p = a.jug[j]; if (!q || !p) return q; const g = Math.atan2(Math.sin(q.mira - p.mira), Math.cos(q.mira - p.mira)); return { ...q, x: num(p.x, q.x), z: num(p.z, q.z), salto: num(p.salto || 0, q.salto || 0), tira: q.tira ? { ...q.tira, k: num(p.tira ? p.tira.k : 0, q.tira.k), f: p.tira ? num(p.tira.f, q.tira.f) : q.tira.f } : p.tira ? { ...p.tira, k: num(p.tira.k, 0) } : null, mira: p.mira + g * k, mano: { x: num(p.mano.x, q.mano.x), y: num(p.mano.y, q.mano.y), z: num(p.mano.z, q.mano.z), p: num(p.mano.p || 0, q.mano.p || 0), s: num(p.mano.s || 0, q.mano.s || 0), g: num(p.mano.g ?? p.mano.x * .3, q.mano.g ?? q.mano.x * .3), a: q.mano.a, l: q.mano.l, vo: q.mano.vo, c: q.mano.c, t: p.mano.t !== undefined && q.mano.t !== undefined && Math.abs(q.mano.t - p.mano.t) < .3 ? num(p.mano.t, q.mano.t) : q.mano.t } } }) };
  }
  plano(r, q, k) {
    const b = q.bola || r.m || [0, 1, 0], l = r.m = r.m ? r.m.map((v, i) => mez(v, b[i], .16)) : b.slice(); if (r.tipo === 0) return { p: [r.lado * 4.55, 1.55, r.e * mez(1.4, .2, S(k))], l: [l[0] * .9, mez(1, l[1], .6), l[2]], f: 46 }; // junto al poste de la red
    if (r.tipo === 1) return { p: [r.lado * -3.9, 3.3, r.e * 9.5], l: [l[0] * .7, mez(.8, l[1], .5), mez(l[2], -r.e * 2, .35)], f: 50 }; // esquina, a la espalda de quien pega
    const j = q.jug[r.quien] || q.jug[0] || { x: 0, z: 0 }; r.j = r.j ? [mez(r.j[0], j.x, .12), mez(r.j[1], j.z, .12)] : [j.x, j.z]; const a = r.lado * mez(.5, 1.1, k), R = 3.6; return { p: [lim(r.j[0] + Math.sin(a) * R, -4.6, 4.6), 1.15, lim(r.j[1] - r.e * Math.cos(a) * R, -9.5, 9.5)], l: [mez(r.j[0], l[0], .35), mez(1.15, l[1], .35), mez(r.j[1], l[2], .35)], f: 48 }; // a ras de suelo, girando alrededor del jugador
  }
}
/* planos entre puntos: la pareja que celebra o la grada */
export function celebra(p, t, jug) {
  if (p.tipo === 1) { const s = p.a < 0 ? -1 : 1, z = (p.i ? 1 : -1) * 5.7; return { p: [s * 4.4, 1.9, z - 2.6 + t * .35], l: [s * 9.6, 1.35, z + t * .12], f: 40 } }
  if (p.tipo === 2) { const k = S(Math.min(1, t / 2.4)), s = p.a < 0 ? -1 : 1; return { p: [s * mez(5.5, 7.6, k), mez(5, 7.4, k), (p.i ? 1 : -1) * mez(9, 12, k)], l: [0, .4, 0], f: 46 } } // grúa: la pista entera, subiendo
  const i = p.gana * 2 + p.i, q = jug[i] || jug[p.gana * 2], s = p.gana ? 1 : -1; if (!q) return null; const a = p.a * .7 + t * .12, R = 2.9, x = q.x + Math.sin(a) * R, z = q.z - s * Math.cos(a) * R; return { p: [lim(x, -4.7, 4.7), 1.45, z], l: [q.x, 1.25, q.z], f: 42 };
}
/* presentación de un partido (6 s): vuelo sobre el club, los rivales y tu pareja. e: tu pareja, 0 o 1. Al final, null: entra la cámara de juego */
export function entrada(t, jug, e = 0, alta = false) {
  if (t < 0 || t > 5.8) return null; const s = e ? 1 : -1; if (t < 2.4) { const k = S(t / 2.4), a = mez(.95, .4, k); return { p: [Math.sin(a) * mez(17, 11, k), mez(10.5, 6.2, k), s * Math.cos(a) * mez(21, 15, k)], l: [0, mez(1.5, .6, k), -s * mez(0, 2, k)], f: mez(54, 46, k), quien: null } }
  const mia = t >= 4.1, g = mia ? e : 1 - e, u = t - (mia ? 4.1 : 2.4), w = g ? 1 : -1, a = jug[g * 2], b = jug[g * 2 + 1]; if (!a || !b) return null; const x = lim((a.x + b.x) / 2, -1.4, 1.4), z = (a.z + b.z) / 2, d = Math.max(3.4, Math.abs(a.x - b.x) * .62 + 1.9) + (alta ? 1.5 : 0); return { p: [lim(x + mez(-.9, .9, u / 1.7), -4.4, 4.4), 1.35, z - w * d], l: [x, 1.15, z], f: 50, quien: g };
}
