// Pala en llamas: cada cuatro toques seguidos hay una posibilidad de que se encienda, y se apaga sola. Sin DOM, para poder probarlo.
export const TOQUES = 4, SUERTE = .3, DURA = 3;
export class Racha {
  constructor(az = Math.random) { this.az = az; this.n = 0; this.hasta = -1 }
  /* un toque tuyo que no sea saque. T: segundos de reloj real. true si se enciende */
  toque(T) { if (++this.n % TOQUES || this.az() >= SUERTE) return false; this.hasta = T + DURA; return true }
  arde(T) { return T < this.hasta }
  /* has golpeado con ella: se gasta y se empieza a contar otra vez */
  usa() { this.n = 0; this.hasta = -1 }
  /* has perdido el punto: los toques dejan de ser seguidos */
  corta() { this.n = 0 }
}
