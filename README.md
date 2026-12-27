# Por cuatro

Pádel en el navegador que se juega con la cámara: tu brazo es la pala. Hay entrenamiento, partido contra la máquina y partidas online para hasta 4 personas (los sitios libres los ocupa la máquina).

## Jugar

- **Cámara:** la mano decide el golpe. De lado, liftada con curva; hacia abajo, picada; hacia arriba, globo; en diagonal, plana; bola alta, remate. Con poca fuerza el remate se queda en bandeja y hacia un lado sale víbora; hacia abajo, suave y cerca de la red, dejada; fuerte y alta tras el cristal, bajada. Si empieza cruzada, revés. La velocidad del gesto es la fuerza y ladear el cuerpo ayuda a dirigir.
- **Ratón o táctil:** mantener pulsado carga fuerza y soltar golpea. Arrastrar al soltar elige el golpe en la misma dirección que con la mano. Botón derecho, globo.
- **Pala en llamas:** cada cuatro toques seguidos sin perder un punto hay un 30 % de posibilidades de que la pala se caliente. Se enciende cuando te llega la siguiente bola y dura 3 segundos. Si golpeas antes de que se apague, la bola sale en llamas y gana el punto. Se puede quitar en Ajustes.
- **Teclado:** Espacio golpea y las flechas eligen: lados, liftada; abajo, picada; arriba, globo.

El jugador corre solo hacia la bola. Hay que golpear cuando el aro se cierra. Si la bola pasa, se gira y la sigue: se puede jugar después del cristal, hasta el segundo bote.

**Lados:** con la pala en la mano derecha juegas a la derecha, y con la izquierda, a la izquierda. En cada pareja saca primero quien juega a la derecha. Si en una partida online los dos sois diestros, o los dos zurdos, elige lado el primero de la pareja y el otro juega en el que queda.

**Saque:** la bola bota a tu lado y la barra de fuerza sube y baja. Cuentan los dos en el instante del golpe: con la bola arriba y la barra llena sale rápido, profundo y difícil de restar (puede ser punto directo); con la bola baja o poca fuerza aumenta el riesgo de red, de saque largo o de ir directo a la pared lateral. Con ratón o teclado se saca al pulsar; con cámara, al hacer el gesto, descontando su retraso. Quien no saca espera siempre en su mitad, cerca de la red: junto a la línea del centro si su pareja viene a sacar a su lado, y pegado a la valla si saca desde el contrario.

**Botes:** la bola se frena con el aire, pierde altura en cada bote y el roce con la arena y el cristal le quita velocidad.

**A la desesperada:** solo si no se llega corriendo, el jugador se estira o se tira en plancha. El golpe sale flojo y tarda un momento en levantarse. La máquina también lo hace.

**Contrapared:** si la bola ha pasado al jugador y queda entre él y su cristal, se gira, la golpea contra el cristal y vuelve por encima de la red. También sale si se golpea tarde con la bola ya detrás.

**La cinta:** un 3,5 % de los golpes toca lo alto de la red, salta y cae frenado en el otro campo. No pasa en los saques ni al entrenar.

**Tiempo:** cada partido puede tener buen tiempo, viento (solo se ve) o la pista mojada, donde la bola bota menos y resbala más. Online lo marca quien crea la partida. Se elige en Ajustes.

**Energía:** correr y pegar fuerte la gastan; parar y descansar la recuperan. Con la barra por encima de la marca, una bola alta (aro naranja) se puede intentar sacar de la pista: brazo arriba para cargar y abajo para rematar, sin esperar al bote. La bola va hacia donde baja la mano; puede salir, rebotar en la valla o el cristal y volver, o fallarse a la red o al fondo. Cerca de la red entra y sale de la pista mucho más que desde el fondo. Con ratón, manteniendo pulsado y soltando. Si baja mucho, el jugador se cansa.

**Retraso de la cámara:** el juego mide lo que tardan la cámara y el análisis y cierra el aro ese tiempo antes. Además aprende si el jugador suele ir pronto o tarde (`sesgo`, en los ajustes guardados).

## Probar en local

```
node tools/servidor.js     # http://localhost:6173, con una base de datos de mentira para las salas
npm test
```

Hace falta Node 20 o posterior. No hay dependencias que instalar ni paso de compilación.

## Publicar en Vercel

Se importa el repositorio tal cual (preajuste «Other», sin comando de compilación). Las partidas online necesitan una base de datos Redis de Upstash conectada al proyecto (Storage → Upstash → Redis). La función usa `KV_REST_API_URL` y `KV_REST_API_TOKEN`, o sus equivalentes `UPSTASH_REDIS_REST_*`. Sin ella, el resto del juego funciona y el online avisa de que no está activado.

### Conexión en redes difíciles (opcional)

Algunas redes de empresa o de móvil no dejan conectar dos navegadores directamente. Para esos casos hace falta un servicio intermedio (TURN). Sin él, todo lo demás funciona igual.

Con Cloudflare: en su panel, Realtime → TURN, se crea una clave y se añaden en Vercel (Settings → Environment Variables) `TURN_KEY_ID` y `TURN_KEY_API_TOKEN`. Después hay que volver a desplegar. Los precios y el tramo gratuito están en la documentación de Cloudflare. Con otro proveedor: `TURN_URLS` (separadas por comas), `TURN_USERNAME` y `TURN_CREDENTIAL`.

Para comprobarlo, se abre el juego con `?relevo` al final de la dirección en los dos dispositivos: así solo conecta a través del servicio intermedio.

## Cómo funciona

| Archivo | Qué hace |
| --- | --- |
| `js/fisica.js` | Trayectoria de la bola, rebotes, quién llega y construcción de cada golpe |
| `js/reglas.js` | Puntuación con punto de oro |
| `js/partido.js` | Desarrollo del partido, máquina y mensajes online |
| `js/gestos.js` | Cámara, MediaPipe y detección de golpes |
| `js/escena.js` | Pista, club, público, cámara y dibujo en 3D |
| `js/aspecto.js`, `js/adornos.js` | «Tu jugador»: opciones que se pueden elegir, complexión y adornos |
| `js/ropa.js` | Camiseta de tirantes o manga larga, pantalón corto o largo y falda: combina las prendas de los cuatro cuerpos |
| `js/atleta.js`, `tools/atletas/` | Jugadores: cuerpo, ropa, gorra y movimiento (carrera, golpes grabados y ajuste de la mano a la bola). La herramienta genera `assets/atletas.bin` y `assets/gente/` a partir de los originales |
| `js/publico.js`, `tools/publico.mjs` | Espectadores. La herramienta genera `assets/publico.bin` con fórmulas: `node tools/publico.mjs` |
| `js/fuego.js` | Pala en llamas: cuándo se calienta, se enciende y se apaga |
| `js/estadio.js` | Marcador gigante, confeti y focos de la final, hojas al viento y pista mojada |
| `js/efectos.js` | Reflejo en el cristal, arena, huellas, fuego y follaje |
| `js/luz.js` | Ruido, desgaste de los materiales, sombras de rincón, luz rebotada y sombras suaves |
| `js/imagen.js` | Pasada final de la calidad Alta: niebla con haces, enfoque, movimiento, brillo y ACES |
| `js/golpes.js` | Destello, estela, bola estirada y objetos del club que se rompen |
| `js/torneo.js` | Competición eliminatoria: cuadro, rondas y resultados |
| `js/rivales.js` | Estilos de juego de las parejas de la competición |
| `js/lecciones.js` | Lecciones del entrenamiento y su nota |
| `js/resumen.js` | Resumen y consejo al acabar un partido |
| `js/premios.js` | Palas, ropa, gorras y pistas que dan las medallas |
| `js/nube.js`, `api/perfil.js` | Perfil con código para varios dispositivos |
| `js/retos.js` | Retos, medallas y contadores del perfil |
| `js/tele.js` | Presentación de las parejas, repeticiones y planos entre puntos |
| `js/sonido.js` | Sonidos con posición, ambiente, grada y voces |
| `js/red.js`, `api/sala.js`, `api/_redis.js` | Conexión entre navegadores, salas y base de datos |
| `js/main.js` | Pantallas y controles |

Quien crea la partida la dirige. Cada golpe viaja como un único mensaje y todos calculan la misma trayectoria.

## Privacidad

La imagen de la cámara se analiza en el dispositivo; no se graba ni se envía. En las partidas online los navegadores se conectan directamente entre sí, por lo que los participantes pueden llegar a conocer la dirección IP de los demás. Para establecer la conexión se usan los servidores STUN públicos de Google. La base de datos guarda durante segundos o pocos minutos el código de la sala, los nombres y los datos de conexión.

Si se configura la conexión intermedia (TURN), en las redes que no permiten la directa los mensajes de la partida pasan cifrados por ese servicio.

Con el perfil con código se guardan en la base de datos las medallas, los contadores, las notas de las lecciones y la ropa elegida, sin nombre ni correo. El código no se guarda, solo su huella. Se borra desde el propio perfil o tras 400 días sin uso. Quien tenga el código puede ver y cambiar ese progreso.

## Componentes de terceros

- [MediaPipe Tasks Vision](https://www.npmjs.com/package/@mediapipe/tasks-vision) 1.5.0 y modelo Pose Landmarker Lite, de Google. Apache 2.0 (`vendor/mediapipe/LICENSE` y `NOTICE`).
- [three.js](https://threejs.org) r128. MIT.
- Cuerpos, texturas y carrera de los jugadores: [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox). MIT (`assets/gente/LICENSE-Rocketbox.txt`). Se han quitado los logotipos y la ropa toma el color del equipo.
- Golpes de derecha, revés y volea: movimientos adaptados a partir de 3DTennisDS. *The used tennis motion capture dataset was obtained from https://tennisdb.cs.pollub.pl at the Lublin University of Technology.* El conjunto no tiene una licencia formal: pide citar su origen. El repositorio no incluye las grabaciones originales, solo los giros ya adaptados. Para un uso comercial, pide antes permiso por escrito a la universidad.
- Sonidos, recortados y filtrados a partir de grabaciones de [archive.org](https://archive.org):
  - Valla: [«Wire Fence and a stick»](https://archive.org/details/aporee_39994_45688), de Dan Fox / Sound Intervention, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Modificada.
  - Pala y cristal: Designer's Choice Collection ([Toys](https://archive.org/details/Designers-Choice-Collection-Toys), [Windows](https://archive.org/details/Designers-Choice-Collection-Windows)), de Nicholas A. Judy. CC0.
  - Botes, pisadas, derrapes, público, quejidos, pájaros y grillos: USC Cinema / Sunset Editorial Collection ([SSE_Library_SPORTS](https://archive.org/details/SSE_Library_SPORTS), [Red_Library_Footsteps_1](https://archive.org/details/Red_Library_Footsteps_1) y [_3](https://archive.org/details/Red_Library_Footsteps_3), [Crowds_Applause](https://archive.org/details/Red_Library_Crowds_Applause), [Crowds_Indoor_2](https://archive.org/details/Red_Library_Crowds_Indoor_2), [Voices_Men_2](https://archive.org/details/Red_Library_Voices_Men_2), [Animals_Birds](https://archive.org/details/Red_Library_Animals_Birds), [Animals_Misc](https://archive.org/details/Red_Library_Animals_Misc)). CC0.
- Cielos y texturas de [Poly Haven](https://polyhaven.com). CC0.

**Pista:** verde con arena o azul, a elegir en Ajustes.

**Hora del día:** cada partido empieza de mañana, de tarde o de noche con los focos encendidos, y la luz avanza con los juegos. En Ajustes se puede fijar. Online la marca quien crea la partida.

**Gráficos:** en Normal tiene prioridad la rapidez. Alta añade sombras suaves, niebla con haces de luz, desenfoque de lo lejano y de movimiento, el brillo de los focos y la pista reflejada en el cristal del fondo; si el equipo no puede con ello, el juego vuelve solo a Normal.

**Repeticiones:** los mejores puntos se repiten a cámara lenta. Se saltan tocando la pantalla y se quitan en Ajustes.

**Tu jugador:** sexo, dos aspectos por sexo, complexión, piel, pelo, ojos, gorra puesta o quitada, camiseta de tirantes o de manga larga, pantalón corto o largo (y falda en los cuerpos de mujer), zapatillas, calcetines, muñequeras, manguito, rodillera, gafas, pendientes, collar y reloj o pulsera. Es gratis y no cambia cómo se juega: todos corren y llegan igual. Los adornos se apoyan en la malla con los mismos pesos que la piel que tocan, y los collares se dejan caer sobre cada cuerpo. Se guarda con el vestuario y se ve en las partidas online.

**Retos:** 25 retos con medallas de bronce, plata y oro, en «Perfil y retos». El progreso se guarda en el navegador (`localStorage`, clave `porcuatro-retos`) y con un código creado en el perfil se lleva a otros dispositivos. Cada medalla da un premio para el vestuario.

**Nivel:** Tranquilo, Club, Torneo o «Se adapta a ti», que sube cuando ganas puntos y baja cuando los pierdes (`fuerza`, en los ajustes guardados). En competición, lecciones y online se usa el nivel fijo más parecido.

**Compañero de la máquina:** sube y baja contigo, se cierra hacia el centro cuando te sacan a un lado, sin entrar en tu mitad, y avisa de quién es la bola.

**Sonido:** se oye desde la cámara, a un lado u otro y más flojo si está lejos. La grada murmura entre puntos y calla antes de sacar; hay pájaros de día y grillos de noche. Son grabaciones recortadas (`assets/sonidos`, unos 560 KB) que se cargan al empezar a jugar; si alguna no llega, el navegador genera un sonido parecido.

**Lecciones:** saque, derecha, revés, bola tras el cristal, globo, volea, remate, bandeja y víbora, y dejada, de 12 bolas cada una, con nota de 0 a 100 (clave `porcuatro-lecciones`).

**Competición:** eliminatoria de 2, 3 o 4 partidos contra parejas de la máquina, cada una con su forma de jugar. Online, quien crea la partida elige «Competición»: quien esté en su pareja juega a su lado todo el cuadro y una persona de la otra pareja juega el suyo a la vez, hasta la final. Se guarda entre partidos en el navegador (clave `porcuatro-copa`).
