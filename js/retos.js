// Retos y medallas. Solo cuenta y decide: no dibuja nada. El progreso se guarda en el navegador.
import { equipo } from './fisica.js';
export const METAL = { b: 'Bronce', p: 'Plata', o: 'Oro' };
/* k: contador que mira; n: cuánto hace falta */
export const RETOS = [
  ['Primeros golpes', [
    { id: 'calentar', m: 'b', t: 'Calentamiento', k: 'golpes', n: 50, que: 'Dale a la bola 50 veces.', truco: 'Valen los golpes de entrenamiento y los de partido. En Entrenar la máquina te lanza bolas sin parar.' },
    { id: 'reloj', m: 'b', t: 'Como un reloj', k: 'atiempo', n: 10, que: 'Da 10 golpes seguidos a tiempo.', truco: 'Golpea justo cuando el aro se cierra sobre la bola y se pone amarillo. Si vas pronto, tarde o fallas, la cuenta vuelve a cero.' },
    { id: 'muro', m: 'p', t: 'El muro', k: 'racha', n: 20, que: 'Devuelve 20 bolas seguidas en Entrenar.', truco: 'No busques fuerza: un golpe suave y a tiempo entra casi siempre.' },
    { id: 'repertorio', m: 'p', t: 'Repertorio completo', k: 'repertorio', n: 6, que: 'En una misma sesión, da los seis golpes: plana, liftada, picada, globo, remate y uno de revés.', truco: 'Mano de lado, liftada. Hacia abajo, picada. Hacia arriba, globo. En diagonal, plana. Con el aro naranja, sube el brazo y bájalo: remate.' }]],
  ['Técnica', [
    { id: 'reves', m: 'b', t: 'Buen revés', k: 'reves', n: 25, que: 'Da 25 golpes de revés.', truco: 'Empieza con la mano cruzada delante del cuerpo y llévala hacia fuera.' },
    { id: 'efecto', m: 'b', t: 'Con efecto', k: 'efecto', n: 30, que: 'Da 30 golpes liftados o picados.', truco: 'De lado a lado sale liftada, con curva. Hacia abajo sale picada y bota poco.' },
    { id: 'cristal', m: 'p', t: 'Amigo del cristal', k: 'cristal', n: 10, que: 'En partidos, devuelve 10 bolas después de que reboten en el cristal.', truco: 'Practícalo antes en Entrenar. Si la bola te pasa, espera: tu jugador se gira y el aro vuelve a salir cuando rebota.' },
    { id: 'volea', m: 'p', t: 'Mano rápida', k: 'volea', n: 40, que: 'En partidos, devuelve 40 bolas antes de que boten.', truco: 'Pasa cuando tu pareja y tú estáis cerca de la red. Prepárate pronto: llegan rápido.' },
    { id: 'canon', m: 'o', t: 'Cañonazo', k: 'vel', n: 105, u: 'km/h', que: 'Da un golpe a tiempo a 105 km/h o más.', truco: 'Tiene que ser un remate cerca de la red, con toda la fuerza.' }]],
  ['Puntos', [
    { id: 'rematador', m: 'p', t: 'Rematador', k: 'ptoRemate', n: 5, que: 'Gana 5 puntos con un remate.', truco: 'Remata cerca de la red: entra más y es más difícil de devolver. Baja la mano hacia el lado que quieras.' },
    { id: 'globo', m: 'p', t: 'Globo de oro', k: 'ptoGlobo', n: 3, que: 'Gana 3 puntos con un globo.', truco: 'Cuando los rivales suban a la red, mueve la mano hacia arriba.' },
    { id: 'directo', m: 'p', t: 'Saque directo', k: 'directo', n: 1, que: 'Gana un punto con el saque, sin que lo devuelvan.', truco: 'Dale con la bola arriba y la barra llena, y apunta hacia la pared lateral.' },
    { id: 'fuera', m: 'o', t: 'Por encima del cristal', k: 'fuera', n: 1, que: 'Saca la bola de la pista con un remate.', truco: 'Necesitas la energía por encima de la marca y una bola alta cerca de la red. Remata fuerte.' },
    { id: 'maraton', m: 'o', t: 'Punto eterno', k: 'largo', n: 20, u: 'golpes', que: 'Gana un punto de 20 golpes o más entre las dos parejas.', truco: 'Juega globos y golpes suaves, y cuida la energía. La paciencia gana estos puntos.' }]],
  ['Partidos', [
    { id: 'victoria', m: 'b', t: 'Primera victoria', k: 'ganados', n: 1, que: 'Gana un partido.', truco: 'Empieza en nivel Tranquilo y a 3 juegos.' },
    { id: 'club', m: 'p', t: 'Socio del club', k: 'club', n: 1, que: 'Gana un partido contra la máquina en nivel Club.', truco: 'Aquí ya saben volver del cristal. Busca los lados.' },
    { id: 'torneo', m: 'o', t: 'Rivales de élite', k: 'torneo', n: 1, que: 'Gana un partido contra la máquina en nivel Torneo.', truco: 'Fallan poco: súbete a la red y termina los puntos con remates.' },
    { id: 'blanco', m: 'b', t: 'Juego en blanco', k: 'blanco', n: 1, que: 'Gana un juego sin que los rivales sumen ningún punto.', truco: 'Con vuestro saque es más fácil.' },
    { id: 'rosco', m: 'o', t: 'Paliza', k: 'rosco', n: 1, que: 'Gana un partido sin perder ningún juego.', truco: 'Vale en cualquier nivel y también online.' },
    { id: 'remontada', m: 'o', t: 'Remontada', k: 'remontada', n: 1, que: 'Gana un partido después de ir perdiendo por 2 juegos.', truco: 'Con 0 a 2 aún hay partido. Recupera la energía entre puntos y no arriesgues.' },
    { id: 'copa', m: 'p', t: 'Primera copa', k: 'copas', n: 1, que: 'Gana una competición.', truco: 'La de 2 partidos es la más corta. En la final los rivales suben un nivel.' },
    { id: 'copa4', m: 'o', t: 'De octavos a la gloria', k: 'copaMax', n: 4, u: 'rondas', que: 'Gana una competición de 4 partidos.', truco: 'Puedes parar entre partidos y seguir otro día: se guarda.' },
    { id: 'dia', m: 'p', t: 'De sol a sol', k: 'horas', n: 3, que: 'Gana un partido empezado de mañana, otro de tarde y otro de noche.', truco: 'Puedes elegir la hora del día antes de jugar.' }]],
  ['Con más gente', [
    { id: 'online', m: 'b', t: 'Buena compañía', k: 'online', n: 1, que: 'Termina un partido online con otra persona.', truco: 'Crea una partida y comparte el código, o entra en una abierta.' },
    { id: 'rival', m: 'o', t: 'Rey de la pista', k: 'onlineG', n: 3, que: 'Gana 3 partidos online.', truco: 'Hace falta al menos otra persona en la pista cuando acabe el partido.' }]]];
export const TODOS = RETOS.flatMap(g => g[1]);
const LISTA = { repertorio: 6, horas: 3 }, num = v => typeof v === 'number' && Number.isFinite(v) && v >= 0;
export class Retos {
  constructor(datos, avisa = () => { }) { this.avisa = avisa; this.c = {}; this.ok = {}; const d = datos && typeof datos === 'object' ? datos : {}; for (const k in d.c || {}) if (LISTA[k] ? Array.isArray(d.c[k]) : num(d.c[k])) this.c[k] = d.c[k]; for (const r of TODOS) if (d.ok && num(d.ok[r.id])) this.ok[r.id] = d.ok[r.id]; this.empieza(); this.mira(true) }
  datos() { return { c: this.c, ok: this.ok } }
  pon(d) { const n = new Retos(d); this.c = n.c; this.ok = n.ok }
  valor(r) { const v = this.c[r.k]; return Math.min(r.n, Array.isArray(v) ? v.length : v || 0) }
  medallas(m) { return TODOS.filter(r => this.ok[r.id] && (!m || r.m === m)).length }
  suma(k, n = 1) { this.c[k] = (this.c[k] || 0) + n } mejor(k, v) { if (v > (this.c[k] || 0)) this.c[k] = v } junta(k, v) { const l = this.c[k] = this.c[k] || []; if (!l.includes(v)) l.push(v) }
  mira(callado) { for (const r of TODOS) if (!this.ok[r.id] && this.valor(r) >= r.n) { this.ok[r.id] = Date.now(); if (!callado) this.avisa(r) } }
  /* ---- lo que pasa en la pista ---- */
  empieza() { this.seg = 0; this.debajo = 0; this.vistos = [] }
  golpe(d) { // un golpe tuyo que llega a la bola
    this.suma('golpes'); const bien = Math.abs(d.err) < .13; this.seg = bien ? this.seg + 1 : 0; this.mejor('atiempo', this.seg); const alto = ['remate', 'bandeja', 'vibora'].includes(d.tipo), rev = d.reves && !alto; if (rev) this.suma('reves'); if (['liftada', 'picada', 'vibora', 'dejada'].includes(d.tipo)) this.suma('efecto'); if (d.cristal && !d.entreno) this.suma('cristal'); if (d.volea && !d.entreno) this.suma('volea'); if (bien && d.V) this.mejor('vel', Math.round(Math.hypot(...d.V) * 3.6));
    for (const v of [alto ? 'remate' : { dejada: 'picada', bajada: 'drive' }[d.tipo] || d.tipo, rev && 'reves']) if (v && !this.vistos.includes(v)) this.vistos.push(v); if (this.vistos.length > (this.c.repertorio || []).length) this.c.repertorio = this.vistos.slice(); this.mira() }
  falla() { this.seg = 0 }
  racha(n) { this.mejor('racha', n); this.mira() }
  punto(d, yo, pel) { // d: aviso de punto del partido
    if (d.gana === null) return; const e = equipo(yo), t = d.tiro && d.tiro.t; if (d.gana === e) { this.mejor('largo', pel || 0); if (t && t.by === yo && d.por !== 'saque') { if (t.saque) this.suma('directo'); else if (['remate', 'bandeja', 'vibora'].includes(t.tipo)) { this.suma('ptoRemate'); if (/^por (tres|cuatro)$/.test(d.por)) this.suma('fuera') } else if (t.tipo === 'globo') this.suma('ptoGlobo') } if (d.m.j[e] > d.antes.j[e] && !d.antes.tie && d.antes.p[1 - e] === 0) this.suma('blanco') }
    this.debajo = Math.max(this.debajo, d.m.j[1 - e] - d.m.j[e]); this.mira() }
  copa(n) { this.suma('copas'); this.mejor('copaMax', n); this.mira() }
  fin(d) { // d: { gano, contra (juegos del rival), nivel, hora, online }
    this.suma('partidos'); if (d.online) this.suma('online'); if (d.gano) { this.suma('ganados'); if (d.online) this.suma('onlineG'); else if (d.nivel === 1) this.suma('club'); else if (d.nivel === 2) this.suma('torneo'); if (!d.contra) this.suma('rosco'); if (this.debajo >= 2) this.suma('remontada'); this.junta('horas', d.hora) } this.mira() }
}
/* junta el progreso de dos dispositivos: de cada contador, el mayor; de cada medalla, la primera fecha */
export function junta(a, b) {
  const x = new Retos(a).datos(), y = new Retos(b).datos(), c = { ...x.c }, ok = { ...x.ok }; for (const k in y.c) c[k] = Array.isArray(y.c[k]) ? (c[k] || []).length >= y.c[k].length && !(k === 'horas') ? c[k] : k === 'horas' ? [...new Set([...(c[k] || []), ...y.c[k]])] : y.c[k] : Math.max(c[k] || 0, y.c[k]); for (const k in y.ok) ok[k] = Math.min(ok[k] || Infinity, y.ok[k]); return { c, ok };
}
