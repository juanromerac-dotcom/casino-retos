# El Casino de los Retos · Estado de la primera versión

## Fase 9 en curso · Verificación y entrega

La primera versión es jugable en un solo dispositivo y permite salas con móviles y TV mediante el servidor local incluido. La carpeta dist está compilada para rutas relativas. El proyecto no se ha publicado ni se ha vinculado a un servicio real de Supabase. Los cambios se guardan en la rama main del repositorio local, con commits por fases.

## Qué se ha implementado

- Menú, ajustes, efectos de sonido, música opcional, ayuda, estadísticas locales, biblioteca y práctica individual. Los juegos que necesitan un rival digital ofrecen una banca simulada.
- De 2 a 20 perfiles, avatares, equipos, dificultad, filtros, apuesta mínima y máxima, tiempo de apuesta, rondas limitadas o libres, 18 eventos y 15 comodines con restricciones. La selección usa un historial de ejercicios, recuento de usos, parejas y participaciones.
- Turnos privados en un móvil, apuestas por participante o grupo, éxito o fracaso individual, cobros proporcionales por restos mayores, devoluciones, bote acumulado, registro de movimientos y recuperación de fichas. Se descuentan las fichas al cerrar las apuestas para que el saldo no delate el importe.
- Salas con invitación, QR, código de seis cifras, enlace de espectador independiente, control del anfitrión, sincronización, recuperación de sesión y cesión por desconexión. El anfitrión puede jugar y resolver disputas.
- Clasificación, resultados, premios, podio, evolución del saldo, resumen, imagen para compartir y revancha. PWA con almacenamiento local y descarga de recursos para jugar sin red.
- 120 pruebas en doce categorías, con 85 digitales y 35 presenciales. Once de las presenciales usan voto anónimo. Consulta [PRUEBAS.md](PRUEBAS.md) para el desglose.

## Arquitectura

|Lugar|Responsabilidad|
|---|---|
|src/App.tsx y src/ui|Interfaz React, navegación, perfiles, memoria en IndexedDB, actividad de mesa y pantalla compartida|
|src/game/network.ts|Transporte HTTP y conexión a Supabase cuando se compila con sus variables públicas|
|supabase/functions/_shared|Reglas comunes TypeScript. engine coordina fases, draw elige retos, economy lleva las fichas y room aplica identidad y reconexión|
|supabase/functions/_shared/minis|Un módulo descriptivo por reto. puzzle, variations, live y chance contienen los generadores y controladores reutilizados. Los tableros entre personas se resuelven en engine|
|supabase/functions/_shared/content|Bancos JSON independientes. Se distribuyen en archivos de JavaScript separados de la interfaz|
|server|Servidor de pruebas con Node 24, transacciones de SQLite y sesiones opacas. La base queda fuera de dist|
|supabase/functions/sala y supabase/migrations|Función Deno, autenticación anónima, persistencia versionada, tablas, RLS y avisos Realtime|
|public, scripts y .github/workflows|Ilustraciones, iconos, manifest, compilación del service worker, versión portátil, validación y despliegue|

## Contenido

Se han contado 1.537 preguntas de cultura general, 2.400 palabras, 412 estimaciones, 200 acertijos, 50 trabalenguas, 202 situaciones, 150 categorías de palabras, 155 películas con emojis, 319 títulos para mímica, 530 enunciados de verdadero o falso, 313 preguntas de automoción, 504 tarjetas de palabras prohibidas, 100 opiniones, 100 objetos y 100 historias. No se suman los recuentos de bancos que comparten títulos. [CONTENIDO.md](CONTENIDO.md) y [FUENTES.md](FUENTES.md) detallan la selección.

## Verificaciones

- **Código ejecutado aquí.** Compilación con tipos estrictos y Vite, creación de dist y HTML portátil. Validación de campos, respuestas, opciones y enunciados normalizados. La función de servidor pasó deno check. El análisis npm audit de dependencias de ejecución no indicó vulnerabilidades conocidas.
- **Motor simulado.** 404 casos en Vitest. Los 240 casos parametrizados del catálogo ejercitan 720 recorridos en tres niveles y dos modos. Otros 120 casos renderizan las vistas de móvil y televisor. El resto comprueba economía, privacidad, cronómetros, repetición, controles, eventos, recuperación, SQL, aislamiento y una simulación de 30 rondas con 20 participantes repartidos en 4 equipos. La simulación de 20 personas no mide carga de red.
- **Base de datos de pruebas.** PGlite ejecutó la migración con roles de prueba y una función auth.uid simulada. Se ensayaron la versión esperada, las relaciones y la denegación de consultas y escrituras. No verifica la infraestructura gestionada de Supabase.
- **Navegador real, dispositivos simulados.** Cinco recorridos Playwright en Chromium de Linux sobre la compilación. Partida de un móvil con dos apuestas y recarga entre turnos, menú y opciones en varios tamaños entre 320 y 1.920 px, recarga sin red con práctica y pausa, tres en raya contra la banca, y sala hasta el podio en tres contextos independientes con pérdida y recuperación de conexión. Se probó el HTML autocontenido sin red entregando su contenido en una ruta interceptada por Playwright. El navegador administrado no permite abrir file:// directamente.
- **Pendiente en hardware y servicios reales.** Safari de iPhone, Chrome de Android, Smart TV, vibración, permisos de compartir, instalación en pantalla de inicio, grupos jugando presencialmente, Supabase alojado, Realtime real y GitHub Pages. WebKit para Linux no arrancó por bibliotecas ausentes de la máquina. No se modificó el sistema operativo.

## Decisiones y límites conocidos

- El modo local conserva una partida activa por perfil y estadísticas de las últimas 30 finales en ese navegador. En un teléfono compartido la privacidad es una pantalla de paso. Quien tenga el dispositivo y acceda al almacenamiento local podría leer el estado. En red, el servidor filtra la información por identidad.
- En empate exacto se usa un sorteo entre los mejores. Los tableros empatados se repiten. En alianzas impares puede quedar un trío. En comparaciones digitales entre grupos se usa la media y la clasificación final por equipos suma las fichas. La banca da el premio individual a cada miembro del grupo vencedor.
- Las rondas presenciales tienen un único cronómetro de grupo. El grupo organiza los intentos y decide si hace falta sustituir la prueba. Con dos votantes que solo pueden elegirse mutuamente, es probable el empate. El anfitrión puede confirmar un resultado desde el panel. El acceso y las expulsiones se gestionan en espera o entre rondas.
- Las salas de prueba usan sincronización periódica con el reloj del servidor. La versión Supabase añade avisos Realtime para participantes. La latencia puede afectar a las pruebas rápidas y al consumo de cuota. La identidad se recupera manteniendo los datos del navegador. La aplicación no traslada cuentas entre dispositivos ni garantiza resistencia a trampas automatizadas.
- Algunos tipos de pregunta tienen pocas referencias y reaparecerán antes que otros. Los recuentos miden entradas, no niveles de diversión o variedad semántica. Falta revisión editorial de cada respuesta, posibles ambigüedades, alternativas de escritura, traducciones de títulos y referencias de datos. El filtro familiar no sustituye la supervisión del grupo.
- No se ha certificado cada interacción visual ni se ha hecho una auditoría de seguridad externa. Mantener el servidor SQLite en una red privada de confianza. Las fichas son únicamente puntos de juego.

## Últimos cambios y continuación

Se han añadido la separación del contenido compilado, el inventario automático, la práctica con oponente, la prueba de 20 participantes, el control de reconexión y la exportación portátil. ESPECIFICACION.txt recoge las 120 pruebas y los objetivos de contenido. Para retomar, lee este documento y revisa el historial de Git antes de modificar el motor.

1. Ensayar una partida con móviles físicos y TV y medir los tiempos de respuesta. Priorizar la calibración de reflejos, puntería y pulsaciones. Revisar la lectura en pantallas pequeñas y el mando de TV.
2. Configurar el proyecto de [Supabase](SUPABASE.md) y verificar la matriz de permisos, la carga de red y la reconexión con varias salas. Desplegar en Pages siguiendo [INSTALACION.md](INSTALACION.md).
3. Revisar editorialmente el banco de preguntas y completar más referencias en estimaciones de precios, peso, canciones y automoción. Probar más combinaciones de eventos y filtros con grupos reales.
4. Si cambia el formato de la partida, incorporar migraciones explícitas para las partidas locales antes de reemplazar la versión publicada.

```sh
npm ci
npm run inventory
npm test
npm run build
npm run portable
npm start
```

En otra terminal, ejecuta `BUILD=1 npm run e2e` contra la compilación. Para desarrollar en lugar de servir dist, usa `npm run dev` con el puerto libre. La guía de instalación incluye alternativas para Windows.
