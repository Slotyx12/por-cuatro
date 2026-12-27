// Física de la bola. Solo sumas, productos y raíces: dado el mismo golpe, todos los navegadores calculan la misma trayectoria.
// Ejes en metros: x a lo ancho (-5..5), y altura, z a lo largo (-10..10). El equipo 0 juega en z<0 y el equipo 1 en z>0.
export const G = 9.8, R = .034, DT = 1 / 120, ANCHO = 5, LARGO = 10, SAQUE = 6.95, RED = .92, VEL = 4.3, PUERTA = 1.15, DINTEL = 2.2; // a cada lado de la red hay un hueco de paso
export const CORRE = 5.6, BRAZO = 1.15; // lo que corre de verdad un jugador lanzado, en m/s, y hasta dónde llega de pie con la pala
export const ESTIRA = .7; // lo tarde que se puede llegar a una bola y tocarla todavía estirándose, en segundos
export const lado = e => e ? 1 : -1, equipo = s => s >> 1, pareja = s => s ^ 1;
const abs = Math.abs, max = Math.max, min = Math.min, hyp = (a, b) => Math.sqrt(a * a + b * b);
const altoLateral = z => abs(z) > 8 ? 4 : 3;
/* dónde hay valla en vez de cristal, igual que en el dibujo; en la valla la bola sale rara, según el punto exacto donde pega */
const esValla = (y, z) => abs(z) < 6 || y > (abs(z) < 8 ? 2 : 3), raro = (a, b, k) => { const v = abs(a * 12.9898 + b * 78.233) * k; return v - Math.floor(v) };

/* El aire frena la bola con el cuadrado de la velocidad. Al botar pierde altura (más cuanto más fuerte cae) y el roce con la arena le quita avance. */
export const AIRE = .019; const frena = (vn, vt, mu, tope) => vt > 1e-6 ? 1 - min(mu * vn / vt, tope) : 1;
const SUELO = { liftada: [.84, .4, .24], picada: [.62, .5, .3], bandeja: [.62, .5, .3], vibora: [.6, .42, .26], dejada: [.5, .65, .5] }, PLANA = [.8, .55, .34]; // rebote en parado, roce y lo más que frena

/* trayectoria completa de un golpe {by, t0, P, V, saque} hasta que muere el punto. mo: pista mojada, la bola bota menos y resbala */
export function trayecto(t) {
  const e = equipo(t.by), mio = lado(e), [px, py, pz] = t.P, pos = [px, py, pz], ev = []; let [ax, gx] = t.E || [0, 0], x = px, y = py, z = pz, [vx, vy, vz] = t.V, n = 0, bote1 = null, fin = null, tocoRed = false, cinta = null, cola = 1e9;
  const acaba = (i, gana, por) => { if (!fin) { fin = { t: t.t0 + i * DT, gana, por }; cola = i + 110 } };
  for (let i = 1; i < 1100 && i < cola; i++) {
    const x0 = x, z0 = z, g = G + gx, k = 1 - AIRE * Math.sqrt(vx * vx + vy * vy + vz * vz) * DT; vx = vx * k + ax * DT; vy = vy * k - g * DT; vz *= k; x += vx * DT; y += vy * DT; z += vz * DT; const T = t.t0 + i * DT;
    if (t.ci && !n && !cinta && z0 * z < 0 && abs(x) < ANCHO && y > RED - .12 && y < RED + .22) { const a = raro(x, vy, 5.17), b = raro(vy, x, 2.71); y = RED + R + .005; cinta = T; vz = (vz > 0 ? 1 : -1) * max(1.7, min(4.2, abs(vz) * (.17 + .11 * a))); vx *= .35; vy = 1.1 + 1.1 * b; ax = gx = 0; ev.push({ k: 'cinta', t: T, x, y, z }) } // roza la cinta: salta y pasa frenada
    else if (z0 * z < 0 && abs(x) < ANCHO + .1 && y < RED + R) { z = z0 < 0 ? -.04 : .04; vz *= -.06; vx *= .25; vy *= .3; ax = gx = 0; tocoRed = true; ev.push({ k: 'red', t: T, x, y, z }) }
    if (y <= R && vy < 0 && abs(x) < ANCHO && abs(z) < LARGO) {
      y = R; if (t.pc && !n) { vy = 4.4 + 7.4 * t.pc; vz *= .43; vx *= .36 } else { const [e0, mu, tope] = !n && SUELO[t.tipo] || PLANA, e = max(.5, e0 - .013 * -vy) * (t.mo ? t.saque && !n ? .95 : .88 : 1), q = frena((1 + e) * -vy, hyp(vx, vz), t.mo ? mu * .7 : mu, tope); vy *= -e; vx = vx * q + (n ? 0 : ax * .2); vz *= q } ax = gx = 0; n++; ev.push({ k: 'suelo', t: T, x, y, z, n });
      if (n === 1) { bote1 = T; if (z * mio > 0) acaba(i, 1 - e, tocoRed ? 'red' : 'propio'); else if (t.saque && (abs(z) > SAQUE || x * t.saque.sx < 0)) acaba(i, 1 - e, 'saque') } else if (n === 2) acaba(i, e, 'doble');
    }
    if (y <= R && vy < 0) { y = R; vy *= -.5 } // rueda fuera de la pista
    if (abs(z) < LARGO + .3 && abs(x) > ANCHO - R && abs(x0) <= ANCHO - R + 1e-9) { const hueco = y < DINTEL && abs(z) > .1 && abs(z) < PUERTA; if (y < altoLateral(z) && !hueco) { x = x > 0 ? ANCHO - R : R - ANCHO; const va = esValla(y, z); if (va) { const a = raro(y, z, 7.31), b = raro(z, y, 3.17); vx *= -.26 - .2 * a; vz *= .5 + .3 * b; vy = vy * .8 + (a - b) * 1.6 } else { const q = frena(1.7 * abs(vx), hyp(vy, vz), .16, .25); vx *= -.7; vy *= q; vz *= q } ax = 0; ev.push({ k: va ? 'valla' : 'cristal', t: T, x, y, z }); if (!n && z * mio < 0) acaba(i, 1 - e, va ? 'valla' : 'cristal') } else acaba(i, n ? e : 1 - e, n ? hueco ? 'por la puerta' : 'por tres' : 'fuera') }
    if (abs(x) < ANCHO + .3 && abs(z) > LARGO - R && abs(z0) <= LARGO - R + 1e-9) { if (y < 4) { z = z > 0 ? LARGO - R : R - LARGO; const va = y > 3; if (va) { const a = raro(x, y, 7.31), b = raro(y, x, 3.17); vz *= -.28 - .2 * a; vx = vx * .6 + (b - .5) * 1.6; vy *= .7 } else { const q = frena(1.72 * abs(vz), hyp(vx, vy), .16, .25); vz *= -.72; vx *= q; vy *= q } ax = 0; ev.push({ k: va ? 'valla' : 'cristal', t: T, x, y, z }); if (!n && z * mio < 0) acaba(i, 1 - e, va ? 'valla' : 'cristal') } else acaba(i, n ? e : 1 - e, n ? 'por cuatro' : 'fuera') }
    pos.push(x, y, z);
  }
  if (!fin) fin = { t: t.t0 + pos.length / 3 * DT, gana: n ? e : 1 - e, por: 'doble' };
  const N = pos.length / 3; return { t0: t.t0, pos, N, ev, fin, bote1, cinta, buena: bote1 !== null && fin.gana === e };
}
export function enTiempo(c, T) { const f = max(0, min(c.N - 1.001, (T - c.t0) / DT)), i = Math.floor(f), k = f - i, p = c.pos, j = i * 3; return [p[j] + (p[j + 3] - p[j]) * k, p[j + 1] + (p[j + 4] - p[j + 1]) * k, p[j + 2] + (p[j + 5] - p[j + 2]) * k] }

/* quién llega, cuándo y dónde: pos = [[x,z]×4] */
/* op.solo: bote, cristal o volea, el único momento que vale (lecciones) · op.sitio[q]: 1 juega en la red, −1 en el fondo, 0 según venga */
/* op.desde: solo a partir de ese momento (segunda oportunidad) · op.alto[q]: prefiere la bola alta · op.vel[q]: 1 fresco, menos cansado */
export function intercepta(c, t, pos, op = {}) {
  const e = 1 - equipo(t.by), s = lado(e), sale = c.cinta ? c.cinta + .12 : c.t0; if (!c.buena || t.fu) return null; // si toca la cinta, nadie sabe adónde va hasta que la toca
  const lista = t.saque ? [t.saque.rec] : [e * 2, e * 2 + 1], cris = c.ev.find(v => (v.k === 'cristal' || v.k === 'valla') && v.t > (c.bote1 ?? 0)), tc = cris ? cris.t : 1e9; let m = null, propia = null, lan = null;
  for (const q of lista) for (let i = op.desde ? Math.max(30, Math.ceil((op.desde + .14 - c.t0) / DT)) : 30; i < c.N; i += 3) {
    const T = c.t0 + i * DT; if (T > c.fin.t - .06) break; if (c.cinta && T < sale + .1) continue; const x = c.pos[i * 3], y = c.pos[i * 3 + 1], z = c.pos[i * 3 + 2]; if (z * s < .35 || abs(x) > 4.95 || y < (t.mo ? .22 : .3) || y > 2.6) continue; const vol = c.bote1 === null || T < c.bote1; if (vol && t.saque) continue; if (op.solo && (op.solo === 'volea' ? !vol : vol || (op.solo === 'cristal') !== T > tc)) continue; if (t.pc && (vol || (T < tc + .05 && T < c.bote1 + .7))) continue; // un remate a tope solo se alcanza cuando vuelve de la pared
   
    const dist = hyp(x - pos[q][0], z - pos[q][1]), falta = max(0, dist - .8) / (VEL * (op.vel ? op.vel[q] : 1)) - (op.desde ? T - op.desde : T - sale - ({ remate: .4, vibora: .2, bajada: .2 }[t.tipo] || .1)), queda = c.fin.t - T, kv = op.vel ? op.vel[q] : 1, da = op.desde ? T - op.desde : T - sale - .1, llega = dist <= BRAZO + CORRE * kv * da, est = !op.solo && !t.saque && !t.pc && y < 1.7 && !llega ? 1 : 0; let k = max(0, falta) * 7 + dist * .22 + abs(y - 1) * .8 + (T - c.t0) * .12 + max(0, .35 - queda) * 4; if (vol) k += abs(z) > 6 ? 1.6 : .15; const si = op.sitio ? op.sitio[q] : 0; if (si) k += vol ? si > 0 ? -.6 : 1.3 : si < 0 && T > tc ? -.6 : 0; if (op.alto && op.alto[q] && y > 1.8 && y < 2.5 && abs(z) < 8.8) k -= vol ? (abs(z) > 6 ? 1.6 : .15) + 2.4 : 1.7; // bola alta: mejor al vuelo, sin esperar al bote
     else if (y > 1.75) k += vol && abs(z) < 6.5 ? -.75 : .5; if (abs(z) > 9.2) k += .5; if (T > tc && !op.desde && !t.pc) k += .55; // primero, antes del cristal; si se escapa, después
    const huye = T < tc && i + 6 < c.N && (c.pos[i * 3 + 8] - z) * s > 0, tras = (z - pos[q][1]) * s, pasada = huye && !vol && tras > .3 && hyp(x - pos[q][0], tras + .35) - .5 > VEL * kv * da, cp = pasada && !op.solo && llega && y < 1.6 && abs(z) > 6.3 && queda > .12 ? 1 : 0; if (op.desde && !cp && (pasada || T < op.desde + .24)) continue; if (cp) k -= op.desde ? 1.1 : .6; // le ha pasado y no le da tiempo a ponerse detrás: la juega contra su cristal
    if (!op.desde && !op.solo && !t.saque && !t.pc && falta >= .35 && falta < ESTIRA && y < 1.7 && queda > .06 && !pasada) { const kl = falta * 4 + abs(y - .8) * .5; if (!lan || kl < lan.k) lan = { k: kl, rec: q, ti: T, ap: .3, x, y, z, vol, ...(llega ? {} : { est: 1 }) } }
    if (!m || k < m.k) m = { k, rec: q, ti: T, ap: cp ? min(.12, max(0, falta)) : max(0, falta), x, y, z, vol, ...(cp ? { cp } : {}), ...(est && !cp ? { est } : {}) }
    if (op.casa && falta < .35 && x * op.casa[q] > -.25 && (!propia || k < propia.k)) propia = { k, rec: q, ti: T, ap: cp ? min(.12, max(0, falta)) : max(0, falta), x, y, z, vol, ...(cp ? { cp } : {}), ...(est && !cp ? { est } : {}) } }
  if (propia) return propia; // cada uno en su lado: solo se cruza al del compañero si este no llega
  return m && m.ap < .35 ? m : lan; // nadie llega corriendo: quizá estirándose
}

/* riesgo de fallar un remate: sube con la fuerza, al pegarle lejos de la red, a destiempo o muy esquinado */
export const riesgo = (pot, cal, z, aim = 0) => min(.75, .03 + .05 * pot * pot + (1 - cal) * .36 + max(0, abs(z) - 3) * .05 + max(0, abs(aim) - .6) * .12);
/* velocidad para que la bola pase por el punto D justo T segundos después, contando con el aire; h: altura al cruzar la red */
function apunta(P, D, T, ax = 0, gx = 0) {
  const g = G + gx, n = max(4, Math.round(T / DT)), S = n * DT, V = [(D[0] - P[0]) / S - .5 * ax * S, (D[1] - P[1]) / S + .5 * g * S, (D[2] - P[2]) / S]; let h = 0;
  for (let v = 0; v < 7; v++) { let [x, y, z] = P, [a, b, c] = V; for (let i = 0; i < n; i++) { const k = 1 - AIRE * Math.sqrt(a * a + b * b + c * c) * DT, z0 = z; a = a * k + ax * DT; b = b * k - g * DT; c *= k; x += a * DT; y += b * DT; z += c * DT; if (z0 * z <= 0 && z0 !== 0) h = y } const X = D[0] - x, Y = D[1] - y, Z = D[2] - z; if (abs(X) + abs(Y) + abs(Z) < .004) break; V[0] += X / S * 1.15; V[1] += Y / S * 1.15; V[2] += Z / S * 1.15 }
  return { V, h };
}
/* lo mismo, subiendo la bola lo justo para pasar la red */
const pasaRed = (P, D, T, libre, ax, gx) => { let q; for (let i = 0; i < 50; i++) { q = apunta(P, D, T, ax, gx); if (q.h >= libre) break; T *= 1.035 } return q.V };
/* ---- el saque: manda la barra (f, de 0 a 1) y a qué altura le das a la bola (y, en metros) ---- */
export const altoSaque = y => max(0, min(1, (y - .12) / .7)), notaSaque = (f, y) => .5 * f + .5 * altoSaque(y);
export const riesgoSaque = (f, y) => { const h = 1 - altoSaque(y); return .03 + .5 * h * Math.sqrt(h) * (.6 + .4 * h) + .3 * (1 - f) * (1 - f) };
function sirve(P, by, t0, aim, f, saque, az) {
  const d = -lado(equipo(by)), r = () => az() * 2 - 1, q = notaSaque(f, P[1]), h = altoSaque(P[1]), sx = saque.sx, fin = V => ({ by, t0, tipo: q > .7 ? 'picada' : 'drive', saque: { ...saque, q }, pot: f, P: P.slice(), V });
  if (az() < riesgoSaque(f, P[1])) {
    if (az() < .15 + (1 - f) * .75) { const x = P[0] + (sx * 2.4 - P[0]) * .5 + r() * .5; return fin(apunta(P, [x, .3 + .45 * az(), 0], abs(P[2]) / (10 + 8 * f)).V) } // floja: se queda en la red
    if (az() < .5) return fin(pasaRed(P, [sx * (1 + 3 * az()), R, d * (7.5 + 2 * az())], (abs(P[2]) + 8.5) / (13 + 8 * f), RED + .15)); // larga
    return fin(pasaRed(P, [sx * (ANCHO + .1), .5 + 1.2 * az(), d * (2.5 + 4 * az())], (abs(P[2]) + 4.5) / (13 + 8 * f), RED + .15)) // directa a la pared lateral
  }
  const x = max(.45, min(4.7, 2.6 + sx * -d * aim * (1.5 + .55 * q) + r() * (.65 - .5 * q))), z = min(6.75, 4.5 + 2 * f + r() * (.7 - .5 * q));
  return fin(pasaRed(P, [sx * x, R, d * z], (abs(P[2]) + z) / (10.5 + 11 * f * (.7 + .3 * h)), RED + .1 + .12 * (1 - q)));
}
/* pc: remate a plena energía (fuerte). De 0 a 1, cuánto salta tras el bote: alto se va de la pista («por cuatro» o «por tres»); si no, pega en la valla o el cristal y se puede devolver.
   Un remate fallido se queda en la red o va directo al fondo.
   construye un golpe: aim −1..1 (derecha del que golpea positiva), pot 0..1, cal 0..1 calidad, az() azar */
export function golpe({ P, by, t0, tipo, aim, pot, cal, az = Math.random, saque = null, fuerte = false, efecto = 0 }) {
  const d = -lado(equipo(by)), r = () => az() * 2 - 1, mal = 1 - cal, pc = tipo === 'remate' && fuerte && pot > .7 && cal > .5 && abs(P[2]) < 9 && P[1] > 1.6 ? max(.3, min(1, .54 + .42 * pot * cal + .3 * r() - .085 * max(0, abs(P[2]) - 2.5))) : 0; let x, z, T; aim = max(-1, min(1, aim)); pot = max(0, min(1, pot));
  if (tipo === 'remate' && az() < riesgo(pot, cal, P[2], aim)) { // fallo: a la red o directa al cristal del fondo
    const red = az() < .5, v = 17 + 9 * pot, h = red ? .25 + .5 * az() : .7 + 1.7 * az(), D = red ? abs(P[2]) : LARGO + abs(P[2]); x = max(-4.4, min(4.4, -d * aim * 3 + r()));
    return { by, t0, tipo, saque, pot, P: P.slice(), V: red ? apunta(P, [P[0] + (x - P[0]) * D / (LARGO * .5 + D), h, 0], D / v).V : pasaRed(P, [x, h, d * LARGO], D / v, RED + .12) } }
  if (saque) return sirve(P, by, t0, aim, pot, saque, az);
  if (tipo === 'globo') { x = -d * aim * 3.3 + r() * (.4 + mal * 2); z = d * (7.6 + pot * .9 + r() * (.4 + mal * 4.6)); T = 1.75 + .35 * pot }
  else if (pc) { x = max(-4.3, min(4.3, -d * aim * 3.7 + r() * .4)); z = d * (4.6 - abs(aim) * 1.1); T = abs(z - P[2]) / 23 }
  else if (tipo === 'remate') { x = -d * aim * 4.1 + r() * (.3 + mal * 2.2); z = d * (5.4 + pot * 1.4 - abs(aim) * 1.6 + r() * (.4 + mal * 6)); T = abs(z - P[2]) / (19 + 11 * pot) }
  else if (tipo === 'picada') { x = -d * aim * 3.9 + r() * (.3 + mal * 3); z = d * (4.6 + 1.9 * pot + r() * (.4 + mal * 4.2)); T = abs(z - P[2]) / (11 + 14 * pot) }
  // golpes propios del pádel. Bandeja: alta y cortada, al fondo y segura. Víbora: con efecto hacia la pared lateral. Dejada: muere junto a la red. Bajada: tras el cristal, fuerte y hacia abajo
  else if (tipo === 'bandeja') { x = -d * aim * 3.6 + r() * (.3 + mal * 2); z = d * (7.2 + .9 * pot + r() * (.35 + mal * 3)); T = abs(z - P[2]) / (11 + 6 * pot) }
  else if (tipo === 'vibora') { x = -d * (abs(aim) < .35 ? (efecto < 0 ? -.75 : .75) : aim) * 3.7 + r() * (.3 + mal * 2.4); z = d * (6.3 + pot + r() * (.35 + mal * 3.4)); T = abs(z - P[2]) / (13 + 8 * pot) }
  else if (tipo === 'dejada') { x = -d * aim * 3.4 + r() * (.25 + mal * 1.5); z = d * (1.25 + 1.2 * pot + r() * (.12 + mal * 1.3)); T = .5 + abs(z - P[2]) * .07 }
  else if (tipo === 'bajada') { x = -d * aim * 3.9 + r() * (.3 + mal * 3); z = d * (5.6 + 1.6 * pot + r() * (.4 + mal * 4)); T = abs(z - P[2]) / (13 + 13 * pot) }
  else { x = -d * aim * 3.9 + r() * (.3 + mal * 3); z = d * (5.9 + 2.2 * pot + r() * (.4 + mal * 4.2)); T = abs(z - P[2]) / (9.5 + 12.5 * pot) }
  // efecto: la liftada cae antes y se curva hacia donde va la mano; la picada pasa rasante
  const lif = tipo === 'liftada', vib = tipo === 'vibora', ax = lif ? -d * max(-1, min(1, efecto)) * 6 : vib ? (x > P[0] ? 4 : -4) : 0, gx = lif ? 1.5 + 3 * pot : vib ? 1 : 0;
  const libre = RED + (tipo === 'picada' || tipo === 'dejada' ? .1 : .2) - mal * (tipo === 'remate' ? 1.5 : .75) * az();
  return { by, t0, tipo, saque, pot, ...(pc ? { pc } : {}), P: P.slice(), ...(lif || vib ? { E: [ax, gx] } : {}), V: pasaRed(P, [x, R, z], T, libre, ax, gx) };
}
/* contrapared: contra tu propio cristal para que vuelva por encima de la red. Se prueban salidas y se queda la que mejor cae; con poca calidad, a veces no llega */
export function contra({ P, by, t0, aim = 0, cal = 1, az = Math.random, mo }) {
  const s = lado(equipo(by)), r = () => az() * 2 - 1, mal = 1 - cal, xt = max(-4.2, min(4.2, s * max(-1, min(1, aim)) * 3.2 + r() * (.4 + mal * 1.8))), zt = s * -(5.6 + r() * (.8 + mal * 3)), pon = V => ({ by, t0, tipo: 'contra', saque: null, pot: .5, cp: 1, ...(mo ? { mo } : {}), P: P.slice(), V }); let mejor = null;
  for (let w = 12; w <= 27; w += 2.5) for (let u = 1.5; u <= 9; u += .75) { let t = pon([0, u, s * w]), c = trayecto(t), b = c.ev[0] && c.ev[0].k === 'cristal' && c.ev.find(e => e.k === 'suelo'); if (!b || !c.buena) continue; const q = abs(b.z - zt) + max(0, b.t - t0 - 2.1) * 3; if (!mejor || q < mejor.q) mejor = { q, w, u, T: b.t - t0 } }
  if (!mejor) return golpe({ P, by, t0, tipo: 'globo', aim, pot: .2, cal: cal * .6, az }); const f = az() < .06 + mal * .4 ? .74 : 1, V = [(xt - P[0]) / mejor.T * 1.25, mejor.u, s * mejor.w * f]; return pon(V);
}
/* el mismo golpe, pero justo a la altura de la cinta: la toca, salta y cae frenada al otro lado. Nada si ese golpe no puede (saques, globos, remates a tope) o si no iba a entrar */
export const CINTA = .035, PUEDEN = .71; // parte de los golpes que la tocan, y parte de los golpes que pueden tocarla
export function cinta(t) {
  if (t.saque || t.fu || t.pc || t.cp || t.tipo === 'globo' || abs(t.P[2]) < 1.2) return null; const c = trayecto(t); if (!c.buena) return null; let i = 1; while (i < c.N && c.pos[i * 3 + 2] * t.P[2] > 0) i++; if (i >= c.N) return null;
  const [ax, gx] = t.E || [0, 0], q = { ...t, ci: 1, V: apunta(t.P, [c.pos[i * 3], RED + .05, 0], i * DT, ax, gx).V }, d = trayecto(q); return d.cinta && d.buena ? q : null;
}
/* bola de fuego: la que sale de una pala en llamas. Vuela a más de 100 km/h, siempre entra y nadie llega (fu). Para ir tan deprisa y no salirse cae con más peso (E): el justo para salvar la red.
   La trayectoria se comprueba y, si no vale (muy baja y pegada a la red), sale más centrada y con más arco */
export function fuego({ P, by, t0, aim = 0, az = Math.random }) {
  const d = -lado(equipo(by)), a = max(-1, min(1, aim)), x0 = -d * a * 3.6 + (az() * 2 - 1) * .3, libre = RED + .2, D = [x0, R, d * 6.6], T0 = max(.24, abs(D[2] - P[2]) / 33), pon = (V, gx) => ({ by, t0, tipo: P[1] > 1.6 ? 'remate' : 'drive', saque: null, pot: 1, fu: 1, P: P.slice(), ...(gx ? { E: [0, gx] } : {}), V }); let t;
  for (const k of [1, 1.2, 1.45]) for (let gx = 0; gx <= 36; gx += 2) { const q = apunta(P, D, T0 * k, 0, gx); if (q.h >= libre && trayecto(t = pon(q.V, gx)).buena) return t }
  for (let i = 0; i < 9; i++) { const z = d * (6.6 - i * .35); t = pon(pasaRed(P, [x0 * (1 - i / 9), R, z], max(abs(z - P[2]) / (34 - i * 2), i < 3 ? 0 : .3 + .1 * i), libre, 0, 0), 0); if (trayecto(t).buena) break } return t;
}
/* calidad según lo que te adelantas (−) o atrasas (+) */
export const VENTANA = .38; export function calidad(err, ap = 0) { const a = abs(err), c = a < .13 ? 1 : 1 - (a - .13) / (VENTANA - .13) * .75; return max(.05, min(1, c)) * (1 - min(.6, ap * 1.3)) }
/* sitio de cada jugador en el saque. Quien no saca se queda siempre en su mitad: junto a la línea del centro si su pareja viene a sacar a su lado, y pegado a la valla si saca desde el contrario */
export function sitios(saca, par, der = [0, 2]) { // par: saca desde su derecha · der: quién juega a la derecha en cada pareja
  const e = equipo(saca), s = lado(e), xs = s * (par ? 1 : -1), p = []; p[saca] = [xs * 2.4, s * 7.5]; const c = pareja(saca), cs = c === der[e] ? s : -s; p[c] = [cs * (cs * xs > 0 ? 1.1 : 4.3), s * 3]; const o = (1 - e) * 2, rs = -xs; for (const q of [o, o + 1]) p[q] = [(q === der[1 - e] ? 1 : -1) * 2.5 * -s, -s * 7.6]; const rec = [o, o + 1].find(q => p[q][0] * rs > 0); return { pos: p, rec, sx: rs, P: [xs * 2.1, .95, s * 7.3] };
}
