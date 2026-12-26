// Sonidos y voces. Golpes, público y ambiente son grabaciones (assets/sonidos); si no llegan, se generan aquí mismo. Los de la pista suenan desde donde pasan: a un lado u otro y más flojos si están lejos.
let ac = null, sal, eco, ruido; export const son = { on: true, voz: true }; const az = Math.random;
export function abre() {
  if (!ac) try {
    ac = new (window.AudioContext || window.webkitAudioContext)(); sal = ac.createDynamicsCompressor(); sal.connect(ac.destination); ruido = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = az() * 2 - 1;
    // eco corto de una pista rodeada de cristal
    const n = ac.sampleRate * .42 | 0, b = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const q = b.getChannelData(c); for (let i = 0; i < n; i++) q[i] = (az() * 2 - 1) * (1 - i / n) ** 3.2 * (i < 500 ? 0 : 1) } eco = ac.createConvolver(); eco.buffer = b; const g = ac.createGain(); g.gain.value = .16; eco.connect(g); g.connect(sal)
    trae()
  } catch (e) { ac = null } if (ac) ac.resume()
}
/* ---- grabaciones ---- */
/* dónde empieza cada golpe dentro de golpes.mp3 y cuánto dura */
const fila = (t0, n, dur) => Array.from({ length: n }, (_, i) => [t0 + i * (dur + .08), dur]), CLIPS = { golpe: fila(.1, 6, .16), suelo: fila(1.54, 5, .17), cristal: fila(2.79, 5, .34), valla: fila(4.89, 5, .42), pisa: fila(7.39, 7, .13), frena: fila(8.86, 3, .34), quejido: fila(10.12, 5, .32) };
/* los bucles llevan .25 s de margen a cada lado: aquí, lo que dura la vuelta */
const VUELTA = { murmullo: 5.8, pajaros: 18.4, grillos: 11 }, G = {}, ult = {}; let golpes = null, traido = false;
async function trae() {
  const baja = async n => { const r = await fetch(new URL(`../assets/sonidos/${n}.mp3`, import.meta.url)); if (!r.ok) throw new Error(n); return ac.decodeAudioData(await r.arrayBuffer()) };
  await Promise.all([baja('golpes').then(b => { // cada navegador añade un retraso distinto al abrir el mp3: se busca dónde arranca de verdad cada golpe
    const d = b.getChannelData(0), sr = b.sampleRate; for (const k in CLIPS) CLIPS[k] = CLIPS[k].map(([t, dur]) => { const a = Math.max(0, (t - .03) * sr | 0), z = (t + .1) * sr | 0; let p = 0, i = a; for (let j = a; j < z; j++) p = Math.max(p, Math.abs(d[j])); while (i < z && Math.abs(d[i]) < p * .1) i++; return [Math.max(0, i / sr - .001), dur] }); golpes = b
  }), ...['murmullo', 'pajaros', 'grillos', 'aplauso', 'vitores'].map(n => baja(n).then(b => { const d = b.getChannelData(0); let s = 0; for (let i = 0; i < d.length; i += 7) s += d[i] * d[i]; b.nivel = Math.sqrt(s / (d.length / 7)) || 1; G[n] = b }))].map(p => p.catch(() => { }))); traido = true
}
/* toca una de las tomas grabadas, sin repetir la última. false si no han llegado */
function toma(k, v, d, tono_ = 1) { if (!golpes) return false; const L = CLIPS[k]; let i = az() * L.length | 0; if (i === ult[k]) i = (i + 1) % L.length; ult[k] = i; const s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime, r = tono_ * (.95 + az() * .1), [o, dur] = L[i], fin = dur / r; s.buffer = golpes; s.playbackRate.value = r; g.gain.setValueAtTime(v, t); g.gain.setValueAtTime(v, t + fin * .8); g.gain.linearRampToValueAtTime(0, t + fin); s.connect(g); g.connect(d); s.start(t, o, dur); return true }
const pon3 = (o, n, v) => { ['X', 'Y', 'Z'].forEach((k, i) => o[n + k] ? o[n + k].value = v[i] : 0) };
/* quien escucha es la cámara: p, dónde está; f, hacia dónde mira */
export function oye(p, f) { if (!ac) return; const l = ac.listener; if (l.positionX) { pon3(l, 'position', p); pon3(l, 'forward', f); pon3(l, 'up', [0, 1, 0]) } else { l.setPosition(...p); l.setOrientation(...f, 0, 1, 0) } }
/* salida para un sonido en el punto p; sin punto, al centro */
function desde(p, ref = 8, mojado = true) { if (!p) return sal; const n = ac.createPanner(); n.panningModel = 'equalpower'; n.distanceModel = 'inverse'; n.refDistance = ref; n.rolloffFactor = 1.15; if (n.positionX) pon3(n, 'position', p); else n.setPosition(...p); n.connect(sal); if (mojado) n.connect(eco); return n }
function tono(f, f2, dur, v, tipo = 'sine', en = 0, d = sal) { const t = ac.currentTime + en, o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + dur); o.connect(g); g.connect(d); o.start(t); o.stop(t + dur) }
function golpeRuido(f, q, dur, v, en = 0, d = sal, sube = 0) { const t = ac.currentTime + en, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = ruido; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; if (sube) { g.gain.setValueAtTime(.0005, t); g.gain.linearRampToValueAtTime(v, t + sube) } else g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + dur); s.connect(b); b.connect(g); g.connect(d); s.start(t, az() * .5, dur + .05) }
/* k: qué suena · v: fuerza · p: [x, y, z] en la pista */
export function suena(k, v = 1, p = null, mujer = false) {
  if (!ac || !son.on) return; const r = .94 + az() * .12; if (k === 'publico') return aplauso(v); const d = desde(p);
  if (golpes) { // la grabación pone el timbre y un poco de sonido generado, el cuerpo
    if (k === 'golpe') { toma(k, .95 * (.4 + v * .6), d, .92 + v * .1); return tono((215 + 50 * v) * r, 130, .08, .22 * (.4 + v * .6), 'triangle', 0, d) }
    if (k === 'suelo') { toma(k, .5 * v, d, 1.5); return golpeRuido(4200, .8, .09, .04 * v, .008, d) }
    if (k === 'cristal') { toma(k, .85 * v, d, 1.05); return golpeRuido(2300 * r, 4, .08, .16 * v, 0, d) }
    if (k === 'valla') { toma(k, .5 * v, d, 1.05); return tono(190, 130, .09, .16 * v, 'triangle', 0, d) }
    if (k === 'pisa') return toma(k, .15 * v, d, 1.1); if (k === 'frena') return toma(k, .2 * v, d);
    if (k === 'esfuerzo') return !mujer && v > .55 && toma('quejido', .2 + .3 * v, d)
  }
  if (k === 'fuego') { golpeRuido(260, .5, 1.1, .5 * v, 0, d, .12); golpeRuido(900, .6, .8, .3 * v, .03, d, .1); for (let i = 0; i < 9; i++) golpeRuido(2200 + az() * 2600, 2, .03, .22 * v, .12 + az() * .8, d); return tono(95, 42, .5, .4 * v, 'sine', 0, d) }
  if (k === 'golpe') { tono((250 + 70 * v) * r, 140, .1, .55 * (.45 + v * .55), 'triangle', 0, d); tono((880 + 260 * v) * r, 620, .035, .2 * v, 'sine', 0, d); golpeRuido(1700 * r, 1.1, .045, .75 * (.4 + v * .6), 0, d) }
  else if (k === 'suelo') { tono(165 * r, 85, .07, .26 * v, 'sine', 0, d); golpeRuido(750 * r, .9, .045, .2 * v, 0, d); golpeRuido(4200, .8, .09, .05 * v, .008, d) }
  else if (k === 'cristal') { tono(118 * r, 92, .2, .34 * v, 'sine', 0, d); tono(410 * r, 372, .15, .13 * v, 'sine', 0, d); golpeRuido(2300 * r, 4, .1, .34 * v, 0, d); golpeRuido(5200, 7, .06, .1 * v, 0, d) }
  else if (k === 'valla') { golpeRuido(3600 * r, 9, .3, .4 * v, 0, d); golpeRuido(1900 * r, 6, .22, .3 * v, 0, d); for (let i = 1; i < 5; i++) golpeRuido((2600 + az() * 2600), 12, .12, .13 * v, i * .035 + az() * .02, d); tono(210, 150, .1, .1 * v, 'triangle', 0, d) }
  else if (k === 'cinta') { golpeRuido(1100 * r, 1.6, .06, .5, 0, d); golpeRuido(420, .8, .16, .3, .01, d); tono(190 * r, 120, .12, .22, 'triangle', 0, d) }
  else if (k === 'red') { golpeRuido(420, .8, .18, .5, 0, d); golpeRuido(1500, .7, .14, .12, .02, d) } else if (k === 'aire') golpeRuido(900, .7, .16, .28, 0, d, .05);
  else if (k === 'pisa') { golpeRuido((520 + az() * 260), .8, .06, .1 * v, 0, d); golpeRuido(2600 + az() * 1600, .7, .08, .06 * v, .012, d) }
  else if (k === 'frena') { golpeRuido(1500 * r, .9, .26, .17 * v, 0, d, .03); golpeRuido(3800 * r, .8, .22, .09 * v, .02, d, .04) }
  else if (k === 'rompe') { tono(150 * r, 70, .12, .3 * v, 'triangle', 0, d); golpeRuido(1300 * r, .8, .12, .5 * v, 0, d); for (let i = 0; i < 9; i++) { const e = .02 + az() * .42; golpeRuido(1500 + az() * 2600, 9, .05, .2 * v, e, d); tono(900 + az() * 1300, 700, .05, .05 * v, 'triangle', e, d) } }
  else if (k === 'quiebra') { golpeRuido(5200, 2, .06, .35 * v, 0, d); for (let i = 0; i < 12; i++) { const f = 2600 + az() * 4200; tono(f, f * .97, .09, .05 * v, 'sine', .01 + az() * .35, d) } }
  else if (k === 'bien') { tono(660, 660, .12, .14); tono(990, 990, .2, .14, 'sine', .1) } else if (k === 'mal') tono(240, 150, .3, .16, 'triangle')
}
/* las cuatro gradas */
const GRADAS = [[-9.8, 1.6, -5.7], [-9.8, 1.6, 5.7], [9.8, 1.6, -5.7], [9.8, 1.6, 5.7]];
/* v de 0 a 1 según lo largo que ha sido el punto: más gente, más fuerte, más rato, y en los mejores, gritos y silbidos. Llega de las cuatro gradas */
function aplauso(v) {
  if (G.aplauso) { const pon = (n, p, vol, dur, en) => { const b = G[n], s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime + en, o = az() * Math.max(0, b.duration - 2.6 - dur); s.buffer = b; s.playbackRate.value = .94 + az() * .12; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol / b.nivel, t + .18); g.gain.setValueAtTime(vol / b.nivel, t + dur * .45); g.gain.exponentialRampToValueAtTime(.0005, t + dur); s.connect(g); g.connect(desde(p, 14, false)); s.start(t, o); s.stop(t + dur + .05) }, dura = 1.8 + 4 * v; GRADAS.forEach((p, i) => pon('aplauso', p, .02 + .055 * v, dura, .05 + i * .06)); if (v > .45 && G.vitores) for (const p of [GRADAS[az() * 2 | 0], GRADAS[2 + az() * 2 | 0]]) pon('vitores', p, .065 * v, 1.5 + 1.8 * v, .1 + az() * .2); return }
  const S = GRADAS.map(p => desde(p, 14, false)), n = 24 + 190 * v, dura = 1.2 + 3 * v; for (let i = 0; i < n; i++) golpeRuido(900 + az() * 1700, 1.6, .05, (.2 + .34 * v) * (.6 + az() * .6), .08 + az() ** 1.35 * dura, S[i & 3]); if (v < .35) return;
  const t = ac.currentTime; for (const d of S) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = ruido; s.loop = true; b.type = 'bandpass'; const k = .85 + az() * .3; b.frequency.setValueAtTime(520 * k, t); b.frequency.linearRampToValueAtTime(860 * k, t + .5); b.frequency.linearRampToValueAtTime(600 * k, t + dura); b.Q.value = 1.1; g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(.3 * v, t + .3 + az() * .2); g.gain.exponentialRampToValueAtTime(.001, t + dura); s.connect(b); b.connect(g); g.connect(d); s.start(t, az() * .5); s.stop(t + dura) }
  if (v > .65) for (let i = 0; i < 3; i++) { const en = .4 + i * .7 + az() * .3, d = S[az() * 4 | 0]; tono(1900, 2700, .16, .06, 'sine', en, d); tono(2700, 1700, .26, .06, 'sine', en + .16, d) }
}
/* ---- ambiente: viento, pájaros de día, grillos de noche y el murmullo de la grada, que calla antes de sacar ---- */
const AMBIENTE = .5; let am = null; const lazo = (s, f) => { const n = ac.sampleRate * s | 0, b = ac.createBuffer(1, n, ac.sampleRate); f(b.getChannelData(0), n, ac.sampleRate); return b };
function creaAmbiente() {
  // bucle grabado: g es su volumen real, ya compensado
  const cinta = (n, d, r = 1) => { const b = G[n], s = ac.createBufferSource(), g = ac.createGain(), k = ac.createGain(); s.buffer = b; s.loop = true; s.loopStart = .25; s.loopEnd = .25 + VUELTA[n]; s.playbackRate.value = r; k.gain.value = 1 / b.nivel; g.gain.value = 0; s.connect(k); k.connect(g); g.connect(d); s.start(0, .25 + az() * VUELTA[n]); return g.gain };
  const pista = (buf, filtro, frec, Q, d) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = buf; s.loop = true; b.type = filtro; b.frequency.value = frec; b.Q.value = Q; g.gain.value = 0; s.connect(b); b.connect(g); for (const q of d) g.connect(q); s.start(0, az() * buf.duration); return g.gain };
  // murmullo: voces sueltas hechas de sílabas, sin palabras
  const habla = !G.murmullo && lazo(7, (d, n, sr) => { for (let v = 0; v < 9; v++) { let i = az() * n * .1 | 0; const f0 = 95 + az() * 130; while (i < n) { const L = sr * (.09 + az() * .13) | 0, f = f0 * (.85 + az() * .4), a = .05 + az() * .1, h = 2 + az() * 5 | 0; for (let k = 0; k < L && i + k < n; k++) { const w = 6.2832 * f * k / sr, e = Math.sin(Math.PI * k / L); d[i + k] += a * e * (Math.sin(w) * .5 + Math.sin(w * h) * .5 + Math.sin(w * (h + 1)) * .3) } i += L + sr * (az() < .16 ? .3 + az() * .9 : .02) | 0 } } }), grillo = !G.grillos && lazo(5, (d, n, sr) => { for (const [f, p, a, q] of [[4350, .62, .5, 0], [4720, .81, .3, .3], [3980, 1.13, .22, .1]]) for (let k = 0; k * p + q < 4.8; k++) for (let j = 0; j < 3; j++) { const i0 = (k * p + q + j * .045) * sr | 0, L = sr * .03 | 0; for (let i = 0; i < L && i0 + i < n; i++) d[i0 + i] += a * Math.sin(Math.PI * i / L) * Math.sin(6.2832 * f * i / sr) } });
  const izq = desde([-9.8, 1.6, 0], 12, false), der = desde([9.8, 1.6, 0], 12, false); return { h: -1, pio: 1, kg: habla ? .3 : .06, gente: habla ? [pista(habla, 'lowpass', 900, .5, [izq]), pista(habla, 'lowpass', 1050, .5, [der])] : [cinta('murmullo', izq, .97), cinta('murmullo', der, 1.04)], pajaros: G.pajaros ? [cinta('pajaros', desde([-22, 7, -8], 18, false)), cinta('pajaros', desde([20, 7, 14], 18, false), 1.06)] : null, kr: grillo ? .07 : .02, viento: pista(ruido, 'lowpass', 260, .3, [sal]), grillos: [[-20, 1, -14], [19, 1, 16]].map((p, i) => { const d = desde(p, 20, false); return grillo ? pista(grillo, 'bandpass', 4300 + i * 200, 1, [d]) : cinta('grillos', d, 1 + i * .05) }) };
}
/* h: 0 mañana, 1 tarde, 2 noche · gente: de 0 (silencio) a 1 */
export function ambiente(dt, h, gente) {
  if (!ac || ac.state !== 'running') return; if (!am) { if (!traido) return; am = creaAmbiente() } const si = son.on && !document.hidden ? 1 : 0, t = ac.currentTime, a = (g, v, s) => g.setTargetAtTime(v * si * AMBIENTE, t, s);
  am.reloj = (am.reloj || 0) - dt; if (am.reloj <= 0) { am.reloj = .25; am.gente.forEach((g, i) => a(g, am.kg * gente * (i ? .9 : 1), gente < .3 ? .25 : .9)); a(am.viento, .05 + .03 * Math.sin(t * .31), 1.5); am.grillos.forEach((g, i) => a(g, h === 2 ? am.kr * (1 - i * .3) : 0, 1.2)); if (am.pajaros) am.pajaros.forEach((g, i) => a(g, h === 0 ? .022 - i * .008 : h === 1 ? .009 : 0, 1.5)) }
  if (!si || h === 2 || am.pajaros) return; am.pio -= dt; if (am.pio > 0) return; am.pio = h ? 2.5 + az() * 7 : .7 + az() * 3.2; const d = desde([(az() - .5) * 46, 6 + az() * 5, (az() - .5) * 50], 16, false), f = 2300 + az() * 2300, n = 2 + az() * 5 | 0, paso = .09 + az() * .09, sube = az() < .5 ? 1.35 : .72, v = .05 + az() * .05; for (let i = 0; i < n; i++) tono(f * (1 + (az() - .5) * .12), f * sube, paso * .75, v, 'sine', i * paso, d)
}
/* ---- voces ---- */
const voces = () => speechSynthesis.getVoices().filter(v => v.lang.startsWith('es'));
export function dice(t) { if (!son.on || !son.voz || !window.speechSynthesis) return; const u = new SpeechSynthesisUtterance(t); u.lang = 'es-ES'; u.rate = 1.05; const v = speechSynthesis.getVoices().find(v => v.lang === 'es-ES'); if (v) u.voice = v; speechSynthesis.cancel(); speechSynthesis.speak(u) }
/* lo que te grita tu pareja: corto, rápido y sin pisar al juez */
export function grita(t, mujer) { if (!son.on || !son.voz || !window.speechSynthesis || speechSynthesis.speaking) return false; const u = new SpeechSynthesisUtterance(t), V = voces(), v = V.find(q => (mujer ? /elena|laura|helena|elvira|m[oó]nica|paulina|female|mujer/i : /pablo|jorge|[aá]lvaro|diego|juan|\bmale|hombre/i).test(q.name)) || V[0]; u.lang = 'es-ES'; if (v) u.voice = v; u.rate = 1.35; u.pitch = mujer ? 1.25 : .9; speechSynthesis.speak(u); return true }
