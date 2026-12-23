// Física de la bola. Solo sumas, productos y raíces: dado el mismo golpe, todos los navegadores calculan la misma trayectoria.
// Ejes en metros: x a lo ancho (-5..5), y altura, z a lo largo (-10..10). El equipo 0 juega en z<0 y el equipo 1 en z>0.
export const G = 9.8, R = .034, DT = 1 / 120, ANCHO = 5, LARGO = 10, SAQUE = 6.95, RED = .92, VEL = 4.3, PUERTA = 1.15, DINTEL = 2.2; // a cada lado de la red hay un hueco de paso
export const lado = e => e ? 1 : -1, equipo = s => s >> 1, pareja = s => s ^ 1;
const abs = Math.abs, max = Math.max, min = Math.min, hyp = (a, b) => Math.sqrt(a * a + b * b);
const altoLateral = z => abs(z) > 8 ? 4 : 3;
/* dónde hay valla en vez de cristal, igual que en el dibujo; en la valla la bola sale rara, según el punto exacto donde pega */
const esValla = (y, z) => abs(z) < 6 || y > (abs(z) < 8 ? 2 : 3), raro = (a, b, k) => { const v = abs(a * 12.9898 + b * 78.233) * k; return v - Math.floor(v) };

/* trayectoria completa de un golpe {by, t0, P, V, saque} hasta que muere el punto */
export function trayecto(t) {
  const e = equipo(t.by), mio = lado(e), [px, py, pz] = t.P, pos = [px, py, pz], ev = []; let [ax, gx] = t.E || [0, 0], x = px, y = py, z = pz, [vx, vy, vz] = t.V, n = 0, bote1 = null, fin = null, tocoRed = false, cola = 1e9;
  const acaba = (i, gana, por) => { if (!fin) { fin = { t: t.t0 + i * DT, gana, por }; cola = i + 110 } };
  for (let i = 1; i < 1100 && i < cola; i++) {
    const x0 = x, z0 = z, g = G + gx; x += vx * DT + .5 * ax * DT * DT; y += vy * DT - .5 * g * DT * DT; z += vz * DT; vx += ax * DT; vy -= g * DT; const T = t.t0 + i * DT;
    if (z0 * z < 0 && abs(x) < ANCHO + .1 && y < RED + R) { z = z0 < 0 ? -.04 : .04; vz *= -.06; vx *= .25; vy *= .3; ax = gx = 0; tocoRed = true; ev.push({ k: 'red', t: T, x, y, z }) }
    if (y <= R && vy < 0 && abs(x) < ANCHO && abs(z) < LARGO) {
      y = R; if (t.pc && !n) { vy = 3.6 + 8.1 * t.pc; vz *= .44; vx *= .5 } else if (t.tipo === 'liftada' && !n) { vy *= -.9; vx = vx * .92 + ax * .32; vz *= .98 } else if (t.tipo === 'picada' && !n) { vy *= -.56; vx *= .9; vz *= .93 } else { vy *= -.78; vx *= .85; vz *= .87 } ax = gx = 0; n++; ev.push({ k: 'suelo', t: T, x, y, z, n });
      if (n === 1) { bote1 = T; if (z * mio > 0) acaba(i, 1 - e, tocoRed ? 'red' : 'propio'); else if (t.saque && (abs(z) > SAQUE || x * t.saque.sx < 0)) acaba(i, 1 - e, 'saque') } else if (n === 2) acaba(i, e, 'doble');
    }
    if (y <= R && vy < 0) { y = R; vy *= -.5 } // rueda fuera de la pista
    if (abs(z) < LARGO + .3 && abs(x) > ANCHO - R && abs(x0) <= ANCHO - R + 1e-9) { const hueco = y < DINTEL && abs(z) > .1 && abs(z) < PUERTA; if (y < altoLateral(z) && !hueco) { x = x > 0 ? ANCHO - R : R - ANCHO; const va = esValla(y, z); if (va) { const a = raro(y, z, 7.31), b = raro(z, y, 3.17); vx *= -.34 - .26 * a; vz *= .5 + .35 * b; vy += (a - b) * 2.4 } else { vx *= -.7; vz *= .92 } ax = 0; ev.push({ k: va ? 'valla' : 'cristal', t: T, x, y, z }); if (!n && z * mio < 0) acaba(i, 1 - e, va ? 'valla' : 'cristal') } else acaba(i, n ? e : 1 - e, n ? hueco ? 'por la puerta' : 'por tres' : 'fuera') }
    if (abs(x) < ANCHO + .3 && abs(z) > LARGO - R && abs(z0) <= LARGO - R + 1e-9) { if (y < 4) { z = z > 0 ? LARGO - R : R - LARGO; const va = y > 3; if (va) { const a = raro(x, y, 7.31), b = raro(y, x, 3.17); vz *= -.4 - .22 * a; vx = vx * .6 + (b - .5) * 2; vy *= .7 } else { vz *= -.8; vx *= .94 } ax = 0; ev.push({ k: va ? 'valla' : 'cristal', t: T, x, y, z }); if (!n && z * mio < 0) acaba(i, 1 - e, va ? 'valla' : 'cristal') } else acaba(i, n ? e : 1 - e, n ? 'por cuatro' : 'fuera') }
    pos.push(x, y, z);
  }
  if (!fin) fin = { t: t.t0 + pos.length / 3 * DT, gana: n ? e : 1 - e, por: 'doble' };
  const N = pos.length / 3; return { t0: t.t0, pos, N, ev, fin, bote1, buena: bote1 !== null && fin.gana === e };
}
export function enTiempo(c, T) { const f = max(0, min(c.N - 1.001, (T - c.t0) / DT)), i = Math.floor(f), k = f - i, p = c.pos, j = i * 3; return [p[j] + (p[j + 3] - p[j]) * k, p[j + 1] + (p[j + 4] - p[j + 1]) * k, p[j + 2] + (p[j + 5] - p[j + 2]) * k] }

/* quién llega, cuándo y dónde: pos = [[x,z]×4] */
/* op.solo: bote, cristal o volea, el único momento que vale (lecciones) · op.sitio[q]: 1 juega en la red, −1 en el fondo, 0 según venga */
/* op.desde: solo a partir de ese momento (segunda oportunidad) · op.alto[q]: prefiere la bola alta · op.vel[q]: 1 fresco, menos cansado */
export function intercepta(c, t, pos, op = {}) {
  const e = 1 - equipo(t.by), s = lado(e); if (!c.buena) return null; const lista = t.saque ? [t.saque.rec] : [e * 2, e * 2 + 1], cris = c.ev.find(v => v.k === 'cristal' || v.k === 'valla'), tc = cris ? cris.t : 1e9; let m = null, propia = null;
  for (const q of lista) for (let i = op.desde ? Math.max(30, Math.ceil((op.desde + .24 - c.t0) / DT)) : 30; i < c.N; i += 3) {
    const T = c.t0 + i * DT; if (T > c.fin.t - .06) break; const x = c.pos[i * 3], y = c.pos[i * 3 + 1], z = c.pos[i * 3 + 2]; if (z * s < .35 || abs(x) > 4.95 || y < .3 || y > 2.6) continue; const vol = c.bote1 === null || T < c.bote1; if (vol && t.saque) continue; if (op.solo && (op.solo === 'volea' ? !vol : vol || (op.solo === 'cristal') !== T > tc)) continue; if (t.pc && (vol || (T < tc + .05 && T < c.bote1 + .7))) continue; // un remate a tope solo se alcanza cuando vuelve de la pared
   
    const dist = hyp(x - pos[q][0], z - pos[q][1]), falta = max(0, dist - .8) / (VEL * (op.vel ? op.vel[q] : 1)) - (op.desde ? T - op.desde : T - c.t0 - (t.tipo === 'remate' ? .4 : .1)), queda = c.fin.t - T; let k = max(0, falta) * 7 + dist * .22 + abs(y - 1) * .8 + (T - c.t0) * .12 + max(0, .35 - queda) * 4; if (vol) k += abs(z) > 6 ? 1.6 : .15; const si = op.sitio ? op.sitio[q] : 0; if (si) k += vol ? si > 0 ? -.6 : 1.3 : si < 0 && T > tc ? -.6 : 0; if (op.alto && op.alto[q] && y > 1.8 && y < 2.5 && abs(z) < 8.8) k -= vol ? (abs(z) > 6 ? 1.6 : .15) + 2.4 : 1.7; // bola alta: mejor al vuelo, sin esperar al bote
     else if (y > 1.75) k += vol && abs(z) < 6.5 ? -.75 : .5; if (abs(z) > 9.2) k += .5; if (T > tc && !op.desde && !t.pc) k += .55; // primero, antes del cristal; si se escapa, después
    if (!m || k < m.k) m = { k, rec: q, ti: T, ap: max(0, falta), x, y, z, vol }
    if (op.casa && falta < .35 && x * op.casa[q] > -.25 && (!propia || k < propia.k)) propia = { k, rec: q, ti: T, ap: max(0, falta), x, y, z, vol } }
  if (propia) return propia; // cada uno en su lado: solo se cruza al del compañero si este no llega
  return m && m.ap < .35 ? m : null;
}

/* riesgo de fallar un remate: sube con la fuerza, al pegarle lejos de la red, a destiempo o muy esquinado */
export const riesgo = (pot, cal, z, aim = 0) => min(.75, .03 + .05 * pot * pot + (1 - cal) * .36 + max(0, abs(z) - 3) * .05 + max(0, abs(aim) - .6) * .12);
/* pc: remate a plena energía (fuerte). De 0 a 1, cuánto salta tras el bote: alto se va de la pista («por cuatro» o «por tres»); si no, pega en la valla o el cristal y se puede devolver.
   Un remate fallido se queda en la red o va directo al fondo.
   construye un golpe: aim −1..1 (derecha del que golpea positiva), pot 0..1, cal 0..1 calidad, az() azar */
export function golpe({ P, by, t0, tipo, aim, pot, cal, az = Math.random, saque = null, fuerte = false, efecto = 0 }) {
  const d = -lado(equipo(by)), r = () => az() * 2 - 1, mal = 1 - cal, pc = tipo === 'remate' && fuerte && pot > .7 && cal > .5 && abs(P[2]) < 9 && P[1] > 1.6 ? max(.3, min(1, .54 + .42 * pot * cal + .3 * r() - .085 * max(0, abs(P[2]) - 2.5))) : 0; let x, z, T; aim = max(-1, min(1, aim)); pot = max(0, min(1, pot));
  if (tipo === 'remate' && az() < riesgo(pot, cal, P[2], aim)) { // fallo: a la red o directa al cristal del fondo
    const red = az() < .5, v = 17 + 9 * pot, h = red ? .25 + .5 * az() : .7 + 1.7 * az(), D = red ? abs(P[2]) : LARGO + abs(P[2]), t = D / v; x = max(-4.4, min(4.4, -d * aim * 3 + r()));
    let T1 = t, vy; for (let i = 0; i < 60; i++) { vy = (h - P[1]) / T1 + .5 * G * T1; const tn = T1 * abs(P[2]) / D; if (red || P[1] + vy * tn - .5 * G * tn * tn > RED + .12) break; T1 *= 1.04 }
    return { by, t0, tipo, saque, pot, P: P.slice(), V: [(x - P[0]) / (T1 * (red ? (LARGO * .5 + D) / D : 1)), vy, d * D / T1] } }
  if (saque) { x = saque.sx * (2.5 + saque.sx * -d * aim * 1.7) + r() * (.25 + mal * 1.6); z = d * (4.9 + pot * 1.3 + r() * (.25 + mal * 1.6)); T = abs(z - P[2]) / (12 + 6 * pot) }
  else if (tipo === 'globo') { x = -d * aim * 3.3 + r() * (.4 + mal * 2); z = d * (7.6 + pot * .9 + r() * (.4 + mal * 4.6)); T = 1.75 + .35 * pot }
  else if (pc) { x = max(-4.3, min(4.3, -d * aim * 3.7 + r() * .4)); z = d * (4.6 - abs(aim) * 1.1); T = abs(z - P[2]) / 23 }
  else if (tipo === 'remate') { x = -d * aim * 4.1 + r() * (.3 + mal * 2.2); z = d * (5.4 + pot * 1.4 - abs(aim) * 1.6 + r() * (.4 + mal * 6)); T = abs(z - P[2]) / (19 + 11 * pot) }
  else if (tipo === 'picada') { x = -d * aim * 3.9 + r() * (.3 + mal * 3); z = d * (4.6 + 1.9 * pot + r() * (.4 + mal * 4.2)); T = abs(z - P[2]) / (11 + 14 * pot) }
  else { x = -d * aim * 3.9 + r() * (.3 + mal * 3); z = d * (5.9 + 2.2 * pot + r() * (.4 + mal * 4.2)); T = abs(z - P[2]) / (9.5 + 12.5 * pot) }
  // efecto: la liftada cae antes y se curva hacia donde va la mano; la picada pasa rasante
  const lif = tipo === 'liftada', ax = lif && !saque ? -d * max(-1, min(1, efecto)) * 6 : 0, gx = lif && !saque ? 1.5 + 3 * pot : 0, g = G + gx;
  const libre = RED + (tipo === 'picada' ? .1 : .2) - mal * (tipo === 'remate' ? 1.5 : .75) * az(); let vy; for (let i = 0; i < 60; i++) { vy = (R - P[1]) / T + .5 * g * T; const tn = T * (0 - P[2]) / (z - P[2]); if (P[1] + vy * tn - .5 * g * tn * tn >= libre) break; T *= 1.035 }
  return { by, t0, tipo, saque, pot, ...(pc ? { pc } : {}), P: P.slice(), ...(lif && !saque ? { E: [ax, gx] } : {}), V: [(x - P[0]) / T - .5 * ax * T, vy, (z - P[2]) / T] };
}
/* calidad según lo que te adelantas (−) o atrasas (+) */
export const VENTANA = .38; export function calidad(err, ap = 0) { const a = abs(err), c = a < .13 ? 1 : 1 - (a - .13) / (VENTANA - .13) * .75; return max(.05, min(1, c)) * (1 - min(.6, ap * 1.3)) }
/* sitio de cada jugador en el saque y durante el peloteo */
export const ORDEN = [0, 2, 1, 3];
export function sitios(saca, par) { // par: saca desde su derecha
  const e = equipo(saca), s = lado(e), der = s, xs = der * (par ? 1 : -1), p = []; p[saca] = [xs * 2.4, s * 7.5]; p[pareja(saca)] = [-xs * 2.4, s * 3]; const o = (1 - e) * 2, rs = -xs; for (const q of [o, o + 1]) p[q] = [((q & 1) ? 1 : -1) * 2.5 * -s, -s * 7.6]; const rec = [o, o + 1].find(q => p[q][0] * rs > 0); return { pos: p, rec, sx: rs, P: [xs * 2.1, .95, s * 7.3] };
}
