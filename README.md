# Por cuatro

Pádel en el navegador que se juega con la cámara: tu brazo es la pala. Hay entrenamiento, partido contra la máquina y partidas online para hasta 4 personas (los sitios libres los ocupa la máquina).

## Jugar

- **Cámara:** la mano decide el golpe. De lado, liftada con curva; hacia abajo, picada; hacia arriba, globo; en diagonal, plana; bola alta, remate. Si empieza cruzada, revés. La velocidad del gesto es la fuerza y ladear el cuerpo ayuda a dirigir.
- **Ratón o táctil:** mantener pulsado carga fuerza y soltar golpea. Arrastrar al soltar elige el golpe en la misma dirección que con la mano. Botón derecho, globo.
- **Teclado:** Espacio golpea y las flechas eligen: lados, liftada; abajo, picada; arriba, globo.

El jugador corre solo hacia la bola. Hay que golpear cuando el aro se cierra. Si la bola pasa, se gira y la sigue: se puede jugar después del cristal, hasta el segundo bote.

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

## Cómo funciona

| Archivo | Qué hace |
| --- | --- |
| `js/fisica.js` | Trayectoria de la bola, rebotes, quién llega y construcción de cada golpe |
| `js/reglas.js` | Puntuación con punto de oro |
| `js/partido.js` | Desarrollo del partido, máquina y mensajes online |
| `js/gestos.js` | Cámara, MediaPipe y detección de golpes |
| `js/escena.js` | Pista, club, público y movimiento de los jugadores en 3D |
| `js/figura.js`, `tools/cuerpo.mjs` | Cuerpos de los jugadores y del público. La herramienta genera `assets/cuerpo.bin` con fórmulas, sin modelos ajenos: `node tools/cuerpo.mjs` |
| `js/efectos.js` | Brillo, reflejos, arena, huellas y follaje |
| `js/torneo.js` | Competición eliminatoria: cuadro, rondas y resultados |
| `js/retos.js` | Retos, medallas y contadores del perfil |
| `js/tele.js` | Repeticiones y planos entre puntos |
| `js/red.js`, `api/sala.js` | Conexión entre navegadores y salas |
| `js/main.js` | Pantallas y controles |

Quien crea la partida la dirige. Cada golpe viaja como un único mensaje y todos calculan la misma trayectoria.

## Privacidad

La imagen de la cámara se analiza en el dispositivo; no se graba ni se envía. En las partidas online los navegadores se conectan directamente entre sí, por lo que los participantes pueden llegar a conocer la dirección IP de los demás. Para establecer la conexión se usan los servidores STUN públicos de Google. La base de datos guarda durante segundos o pocos minutos el código de la sala, los nombres y los datos de conexión.

No hay servidor de retransmisión (TURN), así que en algunas redes de empresa o de móvil la conexión directa puede fallar.

## Componentes de terceros

- [MediaPipe Tasks Vision](https://www.npmjs.com/package/@mediapipe/tasks-vision) 1.5.0 y modelo Pose Landmarker Lite, de Google. Apache 2.0 (`vendor/mediapipe/LICENSE` y `NOTICE`).
- [three.js](https://threejs.org) r128. MIT.
- Cielos y texturas de [Poly Haven](https://polyhaven.com). CC0.

**Pista:** verde con arena o azul, a elegir en Ajustes.

**Hora del día:** cada partido empieza de mañana, de tarde o de noche con los focos encendidos, y la luz avanza con los juegos. En Ajustes se puede fijar. Online la marca quien crea la partida.

**Gráficos:** en Normal tiene prioridad la rapidez. Alta añade el brillo de los focos y la pista reflejada en el cristal del fondo; si el equipo no puede con ello, el juego vuelve solo a Normal.

**Repeticiones:** los mejores puntos se repiten a cámara lenta. Se saltan tocando la pantalla y se quitan en Ajustes.

**Retos:** 25 retos con medallas de bronce, plata y oro, en «Perfil y retos». El progreso se guarda en el navegador (`localStorage`, clave `porcuatro-retos`), así que no pasa de un dispositivo a otro.

**Competición:** eliminatoria de 2, 3 o 4 partidos contra parejas de la máquina. Se guarda entre partidos en el navegador (clave `porcuatro-copa`).
