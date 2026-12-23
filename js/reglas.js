// Puntuación de pádel con punto de oro. Funciones puras.
import { ORDEN, equipo } from './fisica.js';
export const nuevo = (juegos = 3, primero = 0) => ({ meta: juegos, p: [0, 0], j: [0, 0], turno: primero, n: 0, intento: 1, tie: false, gana: null });
export const saca = m => m.tie ? ORDEN[(m.turno + Math.floor((m.n + 1) / 2)) % 4] : ORDEN[m.turno % 4];
export const par = m => m.n % 2 === 0;
export function falta(m) { return m.intento === 1 ? { ...m, intento: 2 } : punto(m, 1 - equipo(saca(m))) }
export function punto(m, e) {
  if (m.gana !== null) return m; const p = m.p.slice(); p[e]++; const o = p[1 - e], q = { ...m, p, n: m.n + 1, intento: 1 }; if (m.tie ? !(p[e] >= 7 && p[e] - o >= 2) : p[e] < 4) return q;
  const j = m.j.slice(); j[e]++; const a = j[e], b = j[1 - e], largo = m.meta >= 6, gana = m.tie || (largo ? a >= 6 && a - b >= 2 : a >= m.meta); return { ...q, p: [0, 0], j, n: 0, turno: m.turno + 1, tie: !gana && largo && a === 6 && b === 6, gana: gana ? e : null };
}
const N = ['0', '15', '30', '40'];
export const texto = m => m.tie ? m.p.map(String) : m.p.map(v => N[Math.min(v, 3)]);
const VOZ = ['nada', 'quince', 'treinta', 'cuarenta'];
export function canta(m, antes) { // lo que dice el juez, con el que saca primero
  if (m.gana !== null) return 'Juego y partido'; if (m.j[0] + m.j[1] !== antes.j[0] + antes.j[1]) return 'Juego'; if (m.intento === 2) return 'Falta. Segundo saque'; const e = equipo(saca(m)), a = m.p[e], b = m.p[1 - e]; if (m.tie) return a + ' a ' + b; if (a === 3 && b === 3) return 'Cuarenta iguales. Punto de oro'; return a === b ? VOZ[a] + ' iguales' : VOZ[Math.min(3, a)] + ' ' + VOZ[Math.min(3, b)];
}
