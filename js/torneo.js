// Competición eliminatoria: cuadro, resultados del resto de parejas y avance. Solo datos: no dibuja nada. Tu pareja es siempre la 0.
export const RONDAS = ['Final', 'Semifinales', 'Cuartos de final', 'Octavos de final'], LA = ['la final', 'las semifinales', 'los cuartos de final', 'los octavos de final'];
import { ESTILOS } from './rivales.js';
export const LARGOS = [2, 3, 4];
const NOMBRES = ['Alma', 'Bruno', 'Carla', 'Dani', 'Elsa', 'Fidel', 'Gala', 'Hugo', 'Irene', 'Jon', 'Kira', 'Leo', 'Mar', 'Nico', 'Olga', 'Pau', 'Quim', 'Rita', 'Saúl', 'Tina', 'Unai', 'Vera', 'Xavi', 'Yago', 'Zoe', 'Abel', 'Berta', 'Ciro', 'Dora', 'Eloy'];
export const falta = (t, r = t.r) => t.n - 1 - r; // 0: la final
export const nivel = (t, r = t.r) => Math.min(2, t.nivel + (falta(t, r) === 0 ? 1 : 0)); // en la final los rivales suben un nivel
export function crea(n, niv, meta, az = Math.random) {
  const N = NOMBRES.slice(); for (let i = N.length - 1; i > 0; i--) { const j = Math.floor(az() * (i + 1));[N[i], N[j]] = [N[j], N[i]] }
  const k = 2 ** n, parejas = [null], fuerza = [0]; for (let i = 1; i < k; i++) { parejas.push([N[2 * i - 2], N[2 * i - 1]]); fuerza.push(az()) }
  const E = ESTILOS.map(e => e.id); for (let i = E.length - 1; i > 0; i--) { const j = Math.floor(az() * (i + 1));[E[i], E[j]] = [E[j], E[i]] }
  return { estilos: parejas.map((p, i) => E[i % E.length]), n, nivel: niv, meta, r: 0, fin: null, parejas, fuerza, rondas: [Array.from({ length: k / 2 }, (_, i) => [2 * i, 2 * i + 1, null])] };
}
export const rival = t => t.parejas[t.rondas[t.r][0][1]];
/* que tu siguiente rival no juegue como los que ya has tenido */
function distinto(t) { for (const i of t.humanas || [0]) { const q = contra(t, i); if (q === null || (t.humanas || []).includes(q)) continue; const vistos = []; for (let r = 0; r < t.r; r++) { const c = contra(t, i, r); if (c !== null) vistos.push(t.estilos[c]) } if (vistos.includes(t.estilos[q])) t.estilos[q] = ESTILOS.map(e => e.id).find(e => !vistos.includes(e)) || t.estilos[q] } }
const gana = ([a, b, j]) => j[0] > j[1] ? a : b;
function marca(meta, az) { if (meta < 6) return [meta, Math.floor(az() * meta)]; const p = Math.floor(az() * 7); return p < 5 ? [6, p] : [7, p] }
const juega = (t, m, az) => { const [g, p] = marca(t.meta, az), a = az() < .5 + (t.fuerza[m[0]] - t.fuerza[m[1]]) * .4; m[2] = a ? [g, p] : [p, g] };
/* apunta tu resultado, juega el resto de la ronda y prepara la siguiente. Si caes, el cuadro sigue sin ti hasta que hay campeón */
export function apunta(t, mios, suyos, az = Math.random) {
  if (t.fin) return t; t.rondas[t.r][0][2] = [mios, suyos]; if (mios < suyos) t.fin = 'fuera'; else if (t.r === t.n - 1) t.fin = 'campeon';
  for (let r = t.r; ; r++) { const R = t.rondas[r]; for (const m of R) if (!m[2]) juega(t, m, az); if (r === t.n - 1) return t; const g = R.map(gana); t.rondas.push(Array.from({ length: g.length / 2 }, (_, i) => [g[2 * i], g[2 * i + 1], null])); if (!t.fin) { t.r++; distinto(t); return t } }
}
export const campeona = t => t.fin ? gana(t.rondas[t.n - 1][0]) : null;
/* lo guardado en el navegador puede estar roto: solo se acepta un cuadro entero y coherente */
export function vale(t) {
  try {
    const k = 2 ** t.n, ent = (v, a, b) => Number.isInteger(v) && v >= a && v <= b; if (!LARGOS.includes(t.n) || !ent(t.nivel, 0, 2) || ![3, 6].includes(t.meta) || !ent(t.r, 0, t.n - 1) || ![null, 'fuera', 'campeon'].includes(t.fin) || t.parejas.length !== k || t.fuerza.length !== k || !t.fuerza.every(Number.isFinite) || !t.parejas.every((p, i) => i ? p.length === 2 && p.every(x => typeof x === 'string') : p === null)) return false;
    if (!Array.isArray(t.estilos) || t.estilos.length !== k || !t.estilos.every(e => ESTILOS.some(x => x.id === e))) t.estilos = t.parejas.map((p, i) => ESTILOS[i % ESTILOS.length].id); // cuadros guardados antes de que hubiera estilos
    return t.rondas.length === (t.fin ? t.n : t.r + 1) && t.rondas.every((R, r) => R.length === k / 2 ** (r + 1) && R.every(([a, b, j]) => ent(a, 0, k - 1) && ent(b, 0, k - 1) && (j === null ? !t.fin && r === t.r : j.length === 2 && j.every(v => ent(v, 0, 7)) && j[0] !== j[1]))) && (!!t.fin || t.rondas[t.r][0][0] === 0);
  } catch (e) { return false }
}
/* ---- con amigos: tu pareja es la 0 y la del amigo rival va en la otra mitad, para cruzaros en la final ---- */
export function creaRed(n, niv, meta, mia, otra = null, az = Math.random) { const t = crea(n, niv, meta, az), k = 2 ** (n - 1); t.red = true; t.humanas = [0]; t.parejas[0] = mia; t.fuerza[0] = .5; if (otra) { t.parejas[k] = otra; t.humanas.push(k) } return t }
export const partido = (t, i, r = t.r) => (t.rondas[r] || []).find(m => m[0] === i || m[1] === i) || null;
export const contra = (t, i, r = t.r) => { const m = partido(t, i, r); return m ? m[0] === i ? m[1] : m[0] : null };
export const viva = (t, i) => !t.fin && !!partido(t, i);
export function anota(t, i, mios, suyos) { const m = !t.fin && partido(t, i); if (!m || m[2] || !(mios >= 0 && suyos >= 0) || mios === suyos) return false; m[2] = m[0] === i ? [mios, suyos] : [suyos, mios]; return true }
export const pendientes = t => t.fin ? [] : t.humanas.filter(i => { const m = partido(t, i); return m && !m[2] });
/* con todos los partidos de personas jugados, completa la ronda y pasa a la siguiente. Si no queda nadie, el cuadro termina solo */
export function cierraRonda(t, az = Math.random) {
  while (!t.fin && !pendientes(t).length) { const R = t.rondas[t.r]; for (const m of R) if (!m[2]) juega(t, m, az); if (t.r === t.n - 1) { t.fin = 'hecho'; break } const g = R.map(gana); t.rondas.push(Array.from({ length: g.length / 2 }, (_, i) => [g[2 * i], g[2 * i + 1], null])); t.r++; distinto(t); if (t.humanas.some(i => partido(t, i))) break } return t;
}
