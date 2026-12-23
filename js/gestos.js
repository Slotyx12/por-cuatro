// Cámara → postura → golpes. La imagen se analiza aquí mismo: ni se graba ni se envía.
/* Convierte los puntos del cuerpo en golpes. Sin DOM, para poder probarlo. */
export class Detector {
  constructor(o = {}) { this.zurdo = !!o.zurdo; this.umbral = o.umbral || 3; this.centro = o.centro ?? null; this.esc = 0; this.h = []; this.g = null; this.libre = true; this.mano = null; this.aim = 0; this.vel = 0; this.visto = false; this.arriba = false }
  /* lm: 33 puntos de MediaPipe {x,y,visibility}; asp: ancho/alto; t en segundos. Devuelve un golpe o null */
  procesa(lm, t, asp = 4 / 3) {
    const p = i => ({ x: (1 - lm[i].x) * asp, y: lm[i].y, v: lm[i].visibility ?? 1 }), a = p(11), b = p(12); if (a.v < .5 || b.v < .5) { this.visto = this.arriba = false; return null } this.visto = true; // en espejo: tu derecha queda a la derecha
    const [H, C, M] = this.zurdo ? [11, 13, 15] : [12, 14, 16], c = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, cad = [p(23), p(24)], tor = cad[0].v > .5 && cad[1].v > .5 ? (cad[0].y + cad[1].y) / 2 - c.y : 0, s = Math.max(Math.hypot(a.x - b.x, a.y - b.y) * 1.35, tor); this.esc = this.esc ? this.esc + (s - this.esc) * (s > this.esc ? .12 : .015) : s; if (this.esc < .04) return null;
    // brazo en alto: vale con que se vea la mano o el codo, aunque la mano se salga por arriba de la imagen
    const alza = (h, k, m) => { const o = p(h), e = p(k), u = p(m), d = q => (o.y - q.y) / this.esc; return (u.v > .35 && d(u) > .3) || (e.v > .3 && d(e) > .08) || (d(u) > .45 && d(e) > -.1) }; this.arriba = alza(H, C, M) || alza(...(this.zurdo ? [12, 14, 16] : [11, 13, 15]));
    let w = p(M); if (w.v < .35) { const e = p(C), q = p(H); if (e.v < .4) { this.h.length = 0; this.mano = null; return null } w = { x: e.x + (e.x - q.x) * .9, y: e.y + (e.y - q.y) * .9 } } // muñeca borrosa: se prolonga el brazo
    if (this.centro === null) this.centro = c.x; this.x = c.x; const des = (c.x - this.centro) / this.esc; this.aim += (Math.max(-1, Math.min(1, des / .75)) - this.aim) * .35;
    const m = this.mano = { x: (w.x - c.x) / this.esc, y: (c.y - w.y) / this.esc }; this.h.push({ t, ...m }); while (this.h.length > 2 && t - this.h[1].t > .075) this.h.shift(); const o = this.h[0], dt = t - o.t; if (dt < .012 || dt > .3) return null; const vx = (m.x - o.x) / dt, vy = (m.y - o.y) / dt, v = this.vel = Math.hypot(vx, vy);
    const sg = this.zurdo ? -1 : 1, rev = vx * sg > Math.abs(vy) * .5, um = this.umbral * (rev ? 1.3 : 1);
    if (!this.g) { if (!this.libre && v < this.umbral * .55) this.libre = true; if (this.libre && v > um && t - (this.ult || -9) > .45) this.g = { ini: t, t, max: v, vx, vy, o: { ...o }, y0: o.y }; return null }
    const g = this.g; if (v > g.max) Object.assign(g, { max: v, vx, vy, t }); if (v > g.max * .94 && t - g.ini < .065) return null; if (Math.hypot(m.x - g.o.x, m.y - g.o.y) < .3 && t - g.ini < .12) return null; this.g = null; if (Math.hypot(m.x - g.o.x, m.y - g.o.y) < .3) return null; this.libre = false; this.ult = t;
    return { t: g.t, pot: Math.max(0, Math.min(1, (g.max / this.umbral - 1) / 1.9)), tipo: g.vy > Math.abs(g.vx) * .85 && g.o.y < .15 ? 'globo' : 'drive', reves: g.vx * sg > 0, aim: this.aim, vel: g.max, alto: g.o.y > .15 };
  }
}
let lector = null;
async function modelo() {
  if (lector) return lector; const { PoseLandmarker } = await import('../vendor/mediapipe/vision_bundle.mjs'), b = new URL('../vendor/mediapipe/', import.meta.url).href, f = { wasmLoaderPath: b + 'vision_wasm_internal.js', wasmBinaryPath: b + 'vision_wasm_internal.wasm' }, o = d => ({ baseOptions: { modelAssetPath: b + 'pose_landmarker_lite.task', delegate: d }, runningMode: 'VIDEO', numPoses: 1, minPoseDetectionConfidence: .5, minTrackingConfidence: .5 });
  try { lector = await PoseLandmarker.createFromOptions(f, o('GPU')) } catch (e) { lector = await PoseLandmarker.createFromOptions(f, o('CPU')) } return lector;
}
const UNE = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24]];
export class Camara {
  constructor(video, lienzo) { this.v = video; this.c = lienzo; this.det = new Detector(); this.lat = .14; this.alGolpe = null; this.alVer = null; this.on = false; this.fps = 0 }
  async abre(flujo) {
    if (this.on) return; if (!flujo && !navigator.mediaDevices) throw Object.assign(new Error('sin cámara'), { name: 'NotFoundError' }); this.s = flujo || await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 60, min: 15 } } });
    this.v.srcObject = this.s; this.v.muted = true; this.v.playsInline = true; await this.v.play(); const m = await modelo(); this.on = true; let u = -1, f0 = performance.now(), n = 0;
    const paso = (ah, meta) => { if (!this.on) return; if (this.v.readyState >= 2 && this.v.currentTime !== u) { u = this.v.currentTime; const t = performance.now(), foto = meta && meta.captureTime > t - 400 && meta.captureTime <= t ? meta.captureTime : t - 45; let r = null; try { r = m.detectForVideo(this.v, t) } catch (e) { } n++; if (t - f0 > 1000) { this.fps = Math.round(n * 1000 / (t - f0)); f0 = t; n = 0 } const lm = r && r.landmarks[0]; if (lm) { const g = this.det.procesa(lm, foto / 1000, this.v.videoWidth / this.v.videoHeight); if (g) { this.lat += (Math.max(.05, Math.min(.35, performance.now() / 1000 - g.t)) - this.lat) * .3; if (this.alGolpe) this.alGolpe(g) } } else this.det.visto = this.det.arriba = false; this.pinta(lm); if (this.alVer) this.alVer(lm, this.det) } this.v.requestVideoFrameCallback && !document.hidden ? this.v.requestVideoFrameCallback(paso) : setTimeout(paso, 16) }; paso();
  }
  pinta(lm) { const c = this.c, x = c.getContext('2d'), W = c.width = this.v.videoWidth || 640, H = c.height = this.v.videoHeight || 480; x.save(); x.translate(W, 0); x.scale(-1, 1); x.drawImage(this.v, 0, 0, W, H); x.restore(); if (!lm) return; const P = i => [(1 - lm[i].x) * W, lm[i].y * H]; x.lineCap = 'round'; x.lineWidth = W / 90; x.strokeStyle = '#ffffffcc'; for (const [a, b] of UNE) { if ((lm[a].visibility ?? 1) < .4 || (lm[b].visibility ?? 1) < .4) continue; x.beginPath(); x.moveTo(...P(a)); x.lineTo(...P(b)); x.stroke() } const m = this.det.zurdo ? 15 : 16; if ((lm[m].visibility ?? 1) > .35) { x.fillStyle = '#e9ff3a'; x.beginPath(); x.arc(...P(m), W / 32, 0, 7); x.fill() } }
  cierra() { this.on = false; if (this.s) this.s.getTracks().forEach(t => t.stop()); this.v.srcObject = null }
}
