// Premios que se desbloquean con cada medalla. Solo datos: escena.js los pinta. reto: medalla que lo da.
import { limpiaAspecto, DE_SERIE } from './aspecto.js';
export const SERIE = DE_SERIE, NADA = 'nada'; // sin gorra ni cinta: es gratis
export const PALAS = [
  { id: 'mandarina', t: 'Mandarina', reto: 'calentar', a: '#ff8a2a', b: '#ffd9a0', m: 0x2a1a10 }, { id: 'menta', t: 'Menta', reto: 'reves', a: '#5fd6ae', b: '#f6f1e4', m: 0x14453a }, { id: 'rayo', t: 'Rayo', reto: 'volea', a: '#15191a', b: '#e9f23c', m: 0xe9f23c }, { id: 'hielo', t: 'Hielo', reto: 'cristal', a: '#cfe9f5', b: '#4fc3e8', m: 0x5c7c8c },
  { id: 'volcan', t: 'Volcán', reto: 'canon', a: '#1a0f0d', b: '#ff4a22', m: 0xb52a12 }, { id: 'cobra', t: 'Cobra', reto: 'rematador', a: '#1d5b2c', b: '#c8f04a', m: 0x0c1f10 }, { id: 'ola', t: 'Ola', reto: 'directo', a: '#0f6f86', b: '#7fe3ea', m: 0x0a3440 }, { id: 'oro', t: 'Oro negro', reto: 'maraton', a: '#121212', b: '#f5c93a', m: 0xd9a92a }, { id: 'cometa', t: 'Cometa', reto: 'fuera', a: '#23408f', b: '#f2f5fa', m: 0xe8edf5 }];
export const ROPA = [
  { id: 'marino', t: 'Marino', reto: 'reloj', cami: 0x1d3f73, rib: 0xf6f1e4, pan: 0x14284a, num: '#f6f1e4' }, { id: 'ladrillo', t: 'Ladrillo', reto: 'muro', cami: 0xb3432b, rib: 0x2a1512, pan: 0x2a1512, num: '#fbe3d0' }, { id: 'cielo', t: 'Cielo', reto: 'globo', cami: 0x9fd8ef, rib: 0xffffff, pan: 0xf4f7f8, num: '#1d3f73' }, { id: 'blanco', t: 'Blanco club', reto: 'club', cami: 0xfafaf5, rib: 0x1d7a63, pan: 0xf4f4ee, num: '#1d7a63' },
  { id: 'noche', t: 'Noche', reto: 'torneo', cami: 0x1b1e24, rib: 0x4fc3e8, pan: 0x14161a, num: '#4fc3e8' }, { id: 'dorada', t: 'Dorada', reto: 'rosco', cami: 0xe0ac2b, rib: 0x15191a, pan: 0x15191a, num: '#15191a' }, { id: 'coral', t: 'Coral', reto: 'online', cami: 0xff7d72, rib: 0x5b2333, pan: 0x5b2333, num: '#fff4ec' }, { id: 'campeon', t: 'Campeón', reto: 'copa4', cami: 0xfbf8ee, rib: 0xd9a92a, pan: 0x14453a, num: '#b98608' }];
export const GORRAS = [
  { id: 'gorraroja', t: 'Gorra roja', reto: 'efecto', q: 'gorra', c: 0xc2342b }, { id: 'bandablanca', t: 'Cinta blanca', reto: 'victoria', q: 'banda', c: 0xfafaf5 }, { id: 'gorranegra', t: 'Gorra negra', reto: 'repertorio', q: 'gorra', c: 0x17191c }, { id: 'bandafuego', t: 'Cinta de fuego', reto: 'remontada', q: 'banda', c: 0xff5a2a }, { id: 'gorrablanca', t: 'Gorra blanca', reto: 'blanco', q: 'gorra', c: 0xf6f1e4 }, { id: 'gorraoro', t: 'Gorra dorada', reto: 'copa', q: 'gorra', c: 0xe0ac2b }];
/* las pistas son siempre verdes o azules; n: número de pista en escena.js */
export const PISTAS = [{ id: 'noche', t: 'Azul noche', reto: 'dia', n: 2, a: '#173a78', b: '#8fb4e8' }, { id: 'hierba', t: 'Verde nueva', reto: 'rival', n: 4, a: '#2f8a3c', b: '#8fd67a' }];
export const GRUPOS = [['pala', 'Pala', PALAS], ['ropa', 'Ropa', ROPA], ['gorra', 'Gorra o cinta', GORRAS]];
const TODO = [...GRUPOS.flatMap(([k, t, L]) => L.map(p => ({ ...p, clase: k }))), ...PISTAS.map(p => ({ ...p, clase: 'pista' }))];
export const premio = reto => TODO.find(p => p.reto === reto) || null;
export const nombre = p => ({ pala: 'Pala ', ropa: 'Ropa ', gorra: '', pista: 'Pista ' }[p.clase] + p.t).trim();
export const busca = (k, id) => (GRUPOS.find(g => g[0] === k) || [0, 0, []])[2].find(p => p.id === id) || null;
/* deja solo lo que existe (y, si se pasa ok, lo que está ganado) */
export const limpia = (l, ok) => { const s = {}; for (const [k] of GRUPOS) { const p = l && typeof l === 'object' && busca(k, l[k]); s[k] = p && (!ok || ok[p.reto]) ? p.id : k === 'gorra' && l && l[k] === NADA ? NADA : SERIE } return { ...s, ...limpiaAspecto(l) } };
