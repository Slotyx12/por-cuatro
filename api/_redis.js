// Base de datos compartida por las funciones (Upstash Redis por REST). El guion bajo evita que Vercel la publique como ruta.
import { createHash } from 'node:crypto';
export const URL_ = () => process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL, TOK = () => process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
export async function redis(...c) { const r = await fetch(URL_() + '/pipeline', { method: 'POST', headers: { authorization: 'Bearer ' + TOK() }, body: JSON.stringify(c) }); if (!r.ok) throw new Error('redis ' + r.status); const d = await r.json(); const e = d.find(x => x.error); if (e) throw new Error(e.error); return d.map(x => x.result) }
/* cuántas veces ha llamado esta conexión en los últimos 10 minutos. La IP no se guarda, solo una huella */
export async function veces(req, clase) { const ip = createHash('sha256').update(TOK() + String(req.headers['x-forwarded-for'] || '').split(',')[0]).digest('hex').slice(0, 16), k = 'porcuatro:' + clase + ':' + ip, [n] = await redis(['INCR', k], ['EXPIRE', k, 600, 'NX']); return n }
export function cuerpo(req) { let b = req.body; try { if (typeof b === 'string') b = JSON.parse(b) } catch (e) { b = null } return b && typeof b === 'object' && !Array.isArray(b) ? b : null }
