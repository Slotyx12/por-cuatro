// Perfil en varios dispositivos: medallas, cifras y ropa guardadas bajo un código. Sin nombre ni cuenta: quien tiene el código, tiene el perfil.
import { createHmac, randomInt } from 'node:crypto'; import { URL_, TOK, redis, veces, cuerpo } from './_redis.js';
const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', LARGO = 10, VIDA = 400 * 86400, TOPE = 6000;
const clave = c => 'porcuatro:p:' + createHmac('sha256', TOK()).update('perfil:' + c).digest('hex').slice(0, 40); // en la base de datos no queda el código, solo su huella
const num = v => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v < 1e15, id = k => /^[a-zA-Z0-9]{1,20}$/.test(k), corto = v => typeof v === 'string' && v.length <= 20;
/* solo pasan números y textos cortos: no sirve para guardar otra cosa */
export function limpia(d) { const obj = (o, f) => { const s = {}; if (o && typeof o === 'object' && !Array.isArray(o)) for (const k of Object.keys(o).slice(0, 60)) if (id(k) && f(o[k])) s[k] = o[k]; return s }; if (!d || typeof d !== 'object') return null; const r = { c: obj(d.c, v => num(v) || (Array.isArray(v) && v.length <= 10 && v.every(x => num(x) || (corto(x) && id(x))))), ok: obj(d.ok, num), lec: obj(d.lec, v => num(v) && v <= 100), look: obj(d.look, v => corto(v) && id(v)) }; return JSON.stringify(r).length <= TOPE ? r : null }
export default async function handler(req, res) {
  res.setHeader('cache-control', 'no-store'); const di = (n, o) => res.status(n).json(o); if (!URL_() || !TOK()) return di(503, { apagado: true }); if (req.method !== 'POST') return di(405, { error: 'metodo' });
  const b = cuerpo(req); if (!b) return di(400, { error: 'datos' }); const cod = String(b.codigo || '').toUpperCase().replace(/[^A-Z0-9]/g, ''), ok = cod.length === LARGO;
  try {
    if (b.op === 'crear') { if (await veces(req, 'pc') > 10) return di(429, { error: 'espera' }); const d = limpia(b.datos); if (!d) return di(400, { error: 'datos' }); for (let i = 0; i < 5; i++) { const c = Array.from({ length: LARGO }, () => LETRAS[randomInt(LETRAS.length)]).join(''), [r] = await redis(['SET', clave(c), JSON.stringify(d), 'NX', 'EX', VIDA]); if (r) return di(200, { codigo: c }) } return di(503, { error: 'servidor' }) }
    if (!['cargar', 'guardar', 'borrar'].includes(b.op)) return di(400, { error: 'op' }); if (!ok) return di(400, { error: 'codigo' }); if (await veces(req, 'pu') > 120) return di(429, { error: 'espera' });
    const k = clave(cod), [v] = await redis(['GET', k]); if (!v) return di(404, { error: 'noexiste' }); // para que nadie pruebe códigos al azar, también cuentan los fallos
    if (b.op === 'cargar') return di(200, { datos: JSON.parse(v) }); if (b.op === 'borrar') { await redis(['DEL', k]); return di(200, { ok: 1 }) }
    const d = limpia(b.datos); if (!d) return di(400, { error: 'datos' }); await redis(['SET', k, JSON.stringify(d), 'EX', VIDA]); return di(200, { ok: 1 });
  } catch (e) { console.error(e.message); return di(502, { error: 'servidor' }) }
}
