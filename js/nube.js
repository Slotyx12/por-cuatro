// Lleva el perfil de un dispositivo a otro con un código. Solo viaja si el jugador lo pide.
import { junta } from './retos.js';
const pide = async (op, d) => { let r; try { r = await fetch('/api/perfil', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ op, ...d }) }) } catch (e) { throw new Error('red') } const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.apagado || r.status === 404 && !j.error ? 'apagado' : j.error || 'servidor'); return j };
export const bonito = c => c.slice(0, 5) + '-' + c.slice(5);
export const mezcla = (a, b) => { const r = junta(a, b), lec = { ...(a.lec || {}) }; for (const [k, v] of Object.entries((b && b.lec) || {})) if (typeof v === 'number') lec[k] = Math.max(lec[k] || 0, v); return { ...r, lec, look: a.look } };
export class Nube { // lee(): datos de aquí · pon(d): los cambia · codigo: '' si no hay
  constructor(codigo, lee, pon) { this.codigo = codigo; this.lee = lee; this.pon = pon; this.va = null }
  async crea() { const r = await pide('crear', { datos: this.lee() }); return this.codigo = r.codigo }
  async une(codigo) { const c = codigo.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (c.length !== 10) throw new Error('codigo'); const { datos } = await pide('cargar', { codigo: c }), aqui = this.lee(), vacio = !Object.keys(aqui.ok).length; this.codigo = c; this.pon({ ...mezcla(aqui, datos), look: vacio ? datos.look : aqui.look }); await pide('guardar', { codigo: c, datos: this.lee() }) }
  /* junta lo de aquí con lo guardado; si varias llamadas coinciden, van en fila */
  sincroniza() { if (!this.codigo) return Promise.resolve(); if (this.va) return this.otra = true, this.va; return this.va = (async () => { do { this.otra = false; const { datos } = await pide('cargar', { codigo: this.codigo }), a = this.lee(), m = mezcla(a, datos); if (JSON.stringify(m) !== JSON.stringify(a)) this.pon(m); if (JSON.stringify(this.lee()) !== JSON.stringify(datos)) await pide('guardar', { codigo: this.codigo, datos: this.lee() }) } while (this.otra) })().finally(() => this.va = null) }
}
export const borra = codigo => pide('borrar', { codigo });
