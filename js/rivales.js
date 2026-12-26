// Forma de jugar de las parejas rivales en la competición. Solo cambia las decisiones de la máquina.
/* globo, efecto: probabilidad de cada golpe · pot, falla: multiplican los del nivel · saca: remate a plena fuerza · alto: va a por las bolas altas · sitio: 1 red, −1 fondo · ropa: premio que visten */
export const ESTILOS = [
  { id: 'globeros', n: 'Los globeros', que: 'Tiran globos sin parar.', truco: 'Guarda energía y remata los que queden cortos.', globo: .62, falla: .85, sitio: -1, ropa: 'cielo' },
  { id: 'canon', n: 'Los cañoneros', que: 'Pegan fuerte y rematan todo lo que sube.', truco: 'No les des bolas altas: hazles correr y tíralas abajo.', pot: 1.6, falla: 1.05, saca: .5, alto: .75, globo: .06, ropa: 'ladrillo' },
  { id: 'muro', n: 'El muro', que: 'No fallan casi nunca, pero pegan flojo.', truco: 'Ten paciencia y busca los ángulos: el punto lo tienes que ganar tú.', pot: .55, falla: .62, sitio: -1, ropa: 'noche' },
  { id: 'artistas', n: 'Los artistas', que: 'Todo con efecto: la bola se curva o bota muy bajo.', truco: 'Fíjate en el aro y no en la bola: ya cuenta con el efecto.', efecto: .85, falla: 1.05, ropa: 'coral' },
  { id: 'red', n: 'Los de la red', que: 'Viven pegados a la red.', truco: 'Tira globos por encima de sus cabezas.', sitio: 1, globo: .05, pot: 1.15, falla: .75, ropa: 'marino' },
  { id: 'angulos', n: 'Los de los ángulos', que: 'Buscan siempre las esquinas.', truco: 'Vuelve al centro de tu lado después de cada golpe.', angulo: true, falla: 1.15, ropa: 'blanco' }];
export const estilo = id => ESTILOS.find(e => e.id === id) || null;
