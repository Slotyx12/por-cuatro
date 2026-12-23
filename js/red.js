// Partidas online: conexión directa entre navegadores (WebRTC). El que crea la partida es el centro de la estrella.
const STUN = { urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }; let pase = null;
/* si el servidor ofrece un relevo (TURN) se añade; si tarda o falla, solo conexión directa */
const ICE = async () => { if (!pase || pase.hasta < Date.now()) { const ice = await Promise.race([pide('ice').then(r => Array.isArray(r.ice) ? r.ice : [], () => []), new Promise(f => setTimeout(() => f(null), 5000))]); if (ice === null) return { iceServers: [STUN] }; pase = { ice, hasta: Date.now() + 3600e3 } } return { iceServers: [STUN, ...pase.ice], ...(new URLSearchParams(location.search).has('relevo') ? { iceTransportPolicy: 'relay' } : {}) } };
export async function pide(op, d = {}) { let r; try { r = await fetch('/api/sala', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ op, ...d }) }) } catch (e) { throw new Error('red') } const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.apagado || r.status === 404 && !j.error ? 'apagado' : j.error || 'servidor'); return j }
const listo = pc => pc.iceGatheringState === 'complete' ? Promise.resolve() : new Promise(f => { const t = setTimeout(f, 2500); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); f() } }) });
const lee = f => e => { let d; try { d = JSON.parse(e.data) } catch (x) { return } if (d && typeof d === 'object') f(d) };
export class Anfitrion { // alLlegar(id,nombre) → true si hay sitio · alMsg(id,d) · alIrse(id)
  constructor(o) { Object.assign(this, o); this.pares = new Map(); this.info = { n: 1, jugando: false } }
  async abre(nombre, publica) { this.nombre = nombre; this.publica = publica; const r = await pide('crear', { nombre, publica }); this.c = r; this.on = true; ICE(); this.bucle(); return r.codigo }
  async bucle() { let mal = 0; while (this.on) { const lleno = this.info.n >= 4; try { const { msgs } = await pide('leer', { ...this.c, nombre: this.nombre, publica: this.publica, ...this.info }); mal = 0; for (const m of msgs) this.admite(m).catch(() => { }) } catch (e) { if (++mal === 4 && this.alError) this.alError(e.message) } await new Promise(f => setTimeout(f, lleno ? 30000 : this.info.jugando ? 5000 : 2000)) } }
  async admite(m) {
    if (this.pares.size >= 3) return pide('responde', { ...this.c, para: m.de, no: 1 }); const pc = new RTCPeerConnection(await ICE()), p = { pc, dc: null, dentro: false, visto: performance.now() }; this.pares.set(m.de, p); const fuera = () => { if (this.pares.get(m.de) !== p) return; this.pares.delete(m.de); pc.close(); if (p.dentro) this.alIrse(m.de) }; p.fuera = fuera;
    pc.ondatachannel = e => { const dc = p.dc = e.channel; dc.onopen = () => { p.dentro = true; p.visto = performance.now(); if (!this.alLlegar(m.de, m.nombre)) { dc.send('{"k":"llena"}'); setTimeout(fuera, 300) } }; dc.onmessage = lee(d => { p.visto = performance.now(); d.k === 'ping' ? dc.send(JSON.stringify({ k: 'pong', a: d.a, h: performance.now() })) : d.k === 'adios' ? fuera() : this.alMsg(m.de, d) }); dc.onclose = fuera };
    pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed') fuera() }; setTimeout(() => { if (!p.dentro) fuera() }, 25000); p.vig = setInterval(() => { if (!this.pares.has(m.de)) clearInterval(p.vig); else if (p.dentro && performance.now() - p.visto > 12000) fuera() }, 2000);
    await pc.setRemoteDescription({ type: 'offer', sdp: m.sdp }); await pc.setLocalDescription(await pc.createAnswer()); await listo(pc); await pide('responde', { ...this.c, para: m.de, sdp: pc.localDescription.sdp });
  }
  a(id, d) { const p = this.pares.get(id); if (p && p.dc && p.dc.readyState === 'open') p.dc.send(JSON.stringify(d)) }
  todos(d, menos) { for (const id of this.pares.keys()) if (id !== menos) this.a(id, d) }
  cierra() { this.on = false; this.alIrse = this.alMsg = () => { }; this.alLlegar = () => false; this.todos({ k: 'adios' }); setTimeout(() => { for (const p of this.pares.values()) p.pc.close(); this.pares.clear() }, 200); if (this.c) pide('cerrar', this.c).catch(() => { }) }
}
export class Invitado { // alMsg(d) · alIrse(motivo)
  constructor(o) { Object.assign(this, o); this.off = 0; this.rtt = 1e9; this.hist = [] }
  async entra(codigo, nombre) {
    const pc = this.pc = new RTCPeerConnection(await ICE()), dc = this.dc = pc.createDataChannel('juego'); this.on = true; const abierto = new Promise((f, r) => { dc.onopen = f; this.corta = r; setTimeout(() => r(new Error('directa')), 24000); pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed') { r(new Error('directa')); this.fuera('corte') } } }); abierto.catch(() => { });
    dc.onmessage = lee(d => { this.visto = performance.now(); if (d.k === 'pong') this.reloj(d); else if (d.k === 'adios') this.fuera('cerrada'); else if (d.k === 'llena') { this.corta(new Error('llena')); this.fuera('llena') } else this.alMsg(d) }); dc.onclose = () => this.fuera('corte');
    try { await pc.setLocalDescription(await pc.createOffer()); await listo(pc); const c = { codigo, ...await pide('entrar', { codigo, nombre, sdp: pc.localDescription.sdp }) }; let r = null; for (let i = 0; i < 18 && !r && this.on; i++) { await new Promise(f => setTimeout(f, i ? 1000 : 700)); r = (await pide('leer', c)).msgs[0] } if (!r) throw new Error('nocontesta'); if (r.no) throw new Error('llena'); await pc.setRemoteDescription({ type: 'answer', sdp: r.sdp }); await abierto } catch (e) { this.on = false; pc.close(); throw e }
    this.dentro = true; this.visto = performance.now(); const ping = () => { if (!this.on) return; if (performance.now() - this.visto > 12000) return this.fuera('corte'); this.envia({ k: 'ping', a: performance.now() }); setTimeout(ping, this.hist.length < 8 ? 120 : 1500) }; ping();
  }
  reloj(d) { const n = performance.now(), r = n - d.a; this.hist.push({ r, o: d.h + r / 2 - n }); if (this.hist.length > 20) this.hist.shift(); const m = this.hist.reduce((a, b) => b.r < a.r ? b : a); this.rtt = m.r; this.off = this.hist.length < 9 ? m.o : this.off + (m.o - this.off) * .2 }
  envia(d) { if (this.dc && this.dc.readyState === 'open') this.dc.send(JSON.stringify(d)) }
  fuera(por) { if (!this.on) return; this.on = false; this.pc.close(); if (this.dentro) this.alIrse(por) }
  cierra() { this.envia({ k: 'adios' }); this.on = false; setTimeout(() => this.pc && this.pc.close(), 200) }
}
