// Redis mínimo en memoria con la API REST de Upstash, solo para probar en local.
import http from 'node:http';
export function redisFalso(puerto) {
  const D = new Map(), X = new Map(), v = k => { if (X.has(k) && X.get(k) < Date.now()) { D.delete(k); X.delete(k) } return D.get(k) }, exp = (k, s) => X.set(k, Date.now() + s * 1000);
  const C = {
    SET(k, x, ...o) { if (o.includes('NX') && v(k) !== undefined) return null; D.set(k, x); X.delete(k); const i = o.indexOf('EX'); if (i >= 0) exp(k, +o[i + 1]); return 'OK' }, GET: k => v(k) ?? null, MGET: (...k) => k.map(q => v(q) ?? null), DEL: (...k) => k.filter(q => D.delete(q)).length,
    INCR(k) { const n = +(v(k) || 0) + 1; D.set(k, n); return n }, EXPIRE(k, s, m) { if (v(k) === undefined || m === 'NX' && X.has(k)) return 0; exp(k, +s); return 1 },
    RPUSH(k, ...x) { const l = v(k) || []; l.push(...x); D.set(k, l); return l.length }, LTRIM(k, a, b) { const l = v(k) || []; D.set(k, l.slice(+a, +b === -1 ? undefined : +b + 1)); return 'OK' }, LPOP(k, n) { const l = v(k); if (!l || !l.length) return null; const r = l.splice(0, +n); if (!l.length) D.delete(k); return r },
    ZADD(k, s, m) { const z = v(k) || new Map(); z.set(m, +s); D.set(k, z); return 1 }, ZREM(k, m) { const z = v(k); return z && z.delete(m) ? 1 : 0 }, ZREMRANGEBYSCORE(k, a, b) { const z = v(k) || new Map(); let n = 0; for (const [m, s] of z) if (s <= +b) { z.delete(m); n++ } return n }, ZRANGE(k, a, b) { return [...(v(k) || new Map())].sort((p, q) => q[1] - p[1]).slice(+a, +b + 1).map(p => p[0]) }
  };
  const s = http.createServer((q, r) => { let b = ''; q.on('data', d => b += d).on('end', () => r.end(JSON.stringify(JSON.parse(b).map(([c, ...a]) => C[c] ? { result: C[c](...a) } : { error: 'ERR ' + c })))) }); return new Promise(f => s.listen(puerto, '127.0.0.1', () => f(s)));
}
