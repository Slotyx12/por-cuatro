// Salas online. Aquí solo se presentan los jugadores (código, nombre y datos de conexión); el partido va directo entre navegadores.
import { createHmac, randomInt, randomBytes, timingSafeEqual } from 'node:crypto';
import { URL_, TOK, redis, veces, cuerpo } from './_redis.js';
const K = 'porcuatro:', LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ', VIDA = 90; // segundos sin latido: la sala desaparece
const firma = (c, id) => createHmac('sha256', TOK()).update(c + ':' + id).digest('hex').slice(0, 32);
const vale = (c, id, k) => { const a = Buffer.from(firma(c, id)), b = Buffer.from(String(k || '')); return a.length === b.length && timingSafeEqual(a, b) };
export const nombre = v => String(v || '').normalize('NFC').replace(/[^\p{L}\p{N} ._-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14) || 'Jugador';
/* servidores de paso (TURN) para redes que no dejan conectar directamente. Opcional: sin claves en Vercel devuelve una lista vacía.
   Cloudflare: TURN_KEY_ID y TURN_KEY_API_TOKEN, credenciales de 3 horas. Otro proveedor: TURN_URLS (separadas por comas), TURN_USERNAME y TURN_CREDENTIAL */
let guard = null;
export async function relevo() {
  const E = process.env; if (E.TURN_URLS) return [{ urls: E.TURN_URLS.split(',').map(u => u.trim()).filter(u => /^turns?:/.test(u)), username: E.TURN_USERNAME || '', credential: E.TURN_CREDENTIAL || '' }]; if (!E.TURN_KEY_ID || !E.TURN_KEY_API_TOKEN) return []; if (guard && guard.hasta > Date.now()) return guard.ice;
  try { const r = await fetch(`${E.TURN_API || 'https://rtc.live.cloudflare.com'}/v1/turn/keys/${encodeURIComponent(E.TURN_KEY_ID)}/credentials/generate-ice-servers`, { method: 'POST', headers: { authorization: 'Bearer ' + E.TURN_KEY_API_TOKEN, 'content-type': 'application/json' }, body: '{"ttl":10800}', signal: AbortSignal.timeout(4000) }); if (!r.ok) throw new Error('turn ' + r.status); const ice = [].concat((await r.json()).iceServers || []).filter(s => s && s.username); guard = { ice, hasta: Date.now() + 1800e3 }; return ice } catch (e) { console.error(e.message); return [] } // sin relevo se sigue intentando la conexión directa
}
const lista = async () => { const ahora = Math.floor(Date.now() / 1000), [, cs] = await redis(['ZREMRANGEBYSCORE', K + 'salas', '-inf', ahora - VIDA], ['ZRANGE', K + 'salas', 0, 29, 'REV']); if (!cs.length) return []; const [v] = await redis(['MGET', ...cs.map(c => K + 's:' + c)]); return v.map((x, i) => x && { codigo: cs[i], ...JSON.parse(x) }).filter(x => x && x.n < 4) };
export default async function handler(req, res) {
  res.setHeader('cache-control', 'no-store'); const di = (n, o) => res.status(n).json(o); if (!URL_() || !TOK()) return di(503, { apagado: true }); if (req.method !== 'POST') return di(405, { error: 'metodo' });
  const b = cuerpo(req); if (!b) return di(400, { error: 'datos' });
  const cod = String(b.codigo || '').toUpperCase(), ok = /^[A-Z]{4}$/.test(cod), sdp = v => typeof v === 'string' && v.length > 20 && v.length < 12000;
  try {
    if (b.op === 'crear' || b.op === 'entrar') { const n = await veces(req, 'ip'); if (n > 60) return di(429, { error: 'espera' }) }
    if (b.op === 'ice') return di(200, { ice: await veces(req, 'ice') > 40 ? [] : await relevo() });
    if (b.op === 'lista') return di(200, { salas: await lista() });
    if (b.op === 'crear') { const s = JSON.stringify({ nombre: nombre(b.nombre), n: 1, jugando: false }); for (let i = 0; i < 8; i++) { const c = Array.from({ length: 4 }, () => LETRAS[randomInt(LETRAS.length)]).join(''), [r] = await redis(['SET', K + 's:' + c, s, 'NX', 'EX', VIDA]); if (r) { await redis(['DEL', K + 'b:' + c + ':host']); if (b.publica) await redis(['ZADD', K + 'salas', Math.floor(Date.now() / 1000), c]); return di(200, { codigo: c, id: 'host', clave: firma(c, 'host') }) } } return di(503, { error: 'lleno' }) }
    if (!ok) return di(400, { error: 'codigo' });
    if (b.op === 'entrar') { if (!sdp(b.sdp)) return di(400, { error: 'datos' }); const [s] = await redis(['GET', K + 's:' + cod]); if (!s) return di(404, { error: 'noexiste' }); if (JSON.parse(s).n >= 4) return di(409, { error: 'llena' }); const id = randomBytes(6).toString('hex'), q = K + 'b:' + cod + ':host'; await redis(['RPUSH', q, JSON.stringify({ de: id, nombre: nombre(b.nombre), sdp: b.sdp })], ['LTRIM', q, -12, -1], ['EXPIRE', q, 60]); return di(200, { id, clave: firma(cod, id) }) }
    const id = String(b.id || ''); if (!vale(cod, id, b.clave)) return di(403, { error: 'clave' });
    if (b.op === 'leer') { const cmd = [['LPOP', K + 'b:' + cod + ':' + id, 8]]; if (id === 'host') { cmd.push(['SET', K + 's:' + cod, JSON.stringify({ nombre: nombre(b.nombre), n: Math.max(1, Math.min(4, b.n | 0)), jugando: !!b.jugando }), 'EX', VIDA]); if (b.publica) cmd.push(['ZADD', K + 'salas', Math.floor(Date.now() / 1000), cod]) } const [m] = await redis(...cmd); return di(200, { msgs: (m || []).map(x => JSON.parse(x)) }) }
    if (id !== 'host') return di(403, { error: 'clave' });
    if (b.op === 'responde') { if (!/^[0-9a-f]{12}$/.test(b.para || '') || !(b.no || sdp(b.sdp))) return di(400, { error: 'datos' }); const q = K + 'b:' + cod + ':' + b.para; await redis(['RPUSH', q, JSON.stringify(b.no ? { no: 1 } : { sdp: b.sdp })], ['EXPIRE', q, 60]); return di(200, { ok: 1 }) }
    if (b.op === 'cerrar') { await redis(['DEL', K + 's:' + cod, K + 'b:' + cod + ':host'], ['ZREM', K + 'salas', cod]); return di(200, { ok: 1 }) }
    return di(400, { error: 'op' });
  } catch (e) { console.error(e.message); return di(502, { error: 'servidor' }) }
}
