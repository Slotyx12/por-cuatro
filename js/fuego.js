// Pala en llamas: cada cuatro toques seguidos hay una posibilidad de que se caliente; se enciende cuando te llega la siguiente bola y se apaga sola. Sin DOM, para poder probarlo.
export const TOQUES = 4, SUERTE = .3, DURA = 3;
export class Racha {
  constructor(az = Math.random) { this.az = az; this.n = 0; this.hasta = -1; this.lista = false }
  /* un toque tuyo que no sea saque. true si la pala se calienta: arderá con la próxima bola que te llegue */
  toque() { if (this.lista || ++this.n % TOQUES || this.az() >= SUERTE) return false; return this.lista = true }
  /* te viene una bola. T: segundos de reloj real. true si se enciende: los tres segundos empiezan aquí */
  viene(T) { if (!this.lista) return false; this.lista = false; this.hasta = T + DURA; return true }
  arde(T) { return T < this.hasta }
  /* has golpeado con ella: se gasta y se empieza a contar otra vez */
  usa() { this.n = 0; this.hasta = -1 }
  /* has perdido el punto: los toques dejan de ser seguidos */
  corta() { this.n = 0; this.lista = false }
}
