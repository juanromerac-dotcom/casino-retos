# Cómo probar y publicar El Casino de los Retos

## Jugar hoy en un único dispositivo

La forma más sencilla en un ordenador es abrir **Casino-sin-conexion.html** en un navegador moderno. El archivo incluye el juego, los gráficos, el audio y el contenido. Las salas y la TV necesitan el servidor que se explica más abajo. Algunos móviles y navegadores administrados bloquean los archivos HTML descargados. En ese caso usa la versión web.

1. Elige **Partida rápida**. Añade los nombres, toca los avatares y pulsa **Empezar partida**. Se juegan cinco rondas digitales con 1.000 fichas iniciales.
2. Para elegir el número de rondas, los equipos o las categorías entra en **Un solo dispositivo**. Escoge **Personalizar** para hacer una prueba de una ronda.
3. Tras la ruleta, lee las reglas y pulsa **Abrir apuestas**. Entrega el teléfono a la persona indicada. Cada cual debe pulsar **Soy…** cuando reciba el móvil.
4. Si compites, solo puedes apostar por tu victoria o la de tu grupo. Si nadie acierta, el bote pasa a la ronda siguiente. Las fichas son ficticias, sin valor ni canje.
5. Cada participante juega su turno. En pruebas presenciales se usa un cronómetro y el anfitrión confirma el resultado o se vota. Si falta material o no es seguro, cambia la prueba antes de apostar o anula la ronda desde el menú.
6. Para interrumpir una partida usa **Menú de partida → Guardar y salir**. Después pulsa **Continuar partida**. Hay una plaza local de guardado y una última sesión de sala por navegador. Iniciar otra partida local sustituye la plaza local.

## Instalar la aplicación web

Abre la web servida por HTTPS y espera a que se cargue la primera vez. Para verificar la descarga, vuelve a abrirla sin conexión y comprueba la biblioteca. En Safari de iPhone usa **Compartir → Añadir a pantalla de inicio**. En Android usa **Instalar aplicación** o **Añadir a pantalla de inicio** desde el menú de Chrome.

El modo local y las prácticas se sirven desde la caché. Los navegadores suelen bloquear el servicio de caché en una IP de red local con HTTP. Sí lo permiten en localhost o HTTPS. El modo privado, los límites del dispositivo o borrar los datos del sitio pueden eliminar las partidas.

## Probar las salas sin contratar servicios

Se necesita un ordenador con [Node.js 24 LTS](https://nodejs.org/) y los móviles conectados a la misma wifi privada. El ordenador hace de servidor. Instala Node, descomprime el proyecto y abre una terminal en la carpeta que contiene package.json. Ejecuta estas líneas de una en una.

```sh
npm ci
npm run build
npm start
```

El paquete distribuido ya incluye la carpeta dist compilada. Para usar esa copia puedes omitir la segunda línea. El aviso de que SQLite es experimental en algunas versiones de Node es informativo.

1. En ese ordenador abre [http://localhost:3000/](http://localhost:3000/). Para conocer su IP local usa `ipconfig` en Windows, `ipconfig getifaddr en0` en macOS con wifi o `hostname -I` en Linux.
2. Para invitar a otros dispositivos, abre el juego **desde la IP local del ordenador** en el móvil del anfitrión. Si su IP es 192.168.1.25, abre `http://192.168.1.25:3000/`. El QR toma la dirección de la barra del navegador. La dirección localhost apunta siempre al propio dispositivo.
3. Pulsa **Crear sala**, introduce tu nombre y elige las reglas. Las demás personas escanean el QR, abren el enlace o escriben el código en **Unirse a una sala**. Para simular personas desde un ordenador, utiliza perfiles independientes.
4. En **Código de TV** aparece un segundo código de seis cifras. En el navegador del televisor abre la misma dirección y elige **Conectar TV**. También puedes copiar su enlace de espectador. El televisor no tiene controles de administración.
5. El anfitrión puede jugar y controlar la mesa en el menú superior. Al abrir el acceso, podrán incorporarse personas en la espera o entre rondas. Para cambiar el control usa **Dar control**. Si un dispositivo deja de responder, se indica al vencer el plazo configurado.
6. Deja la terminal abierta. Para detener el servidor pulsa Control+C. Al volver a ejecutar `npm start` se conservan las salas recientes. La base predeterminada es `.casino.sqlite` en la carpeta padre del proyecto. Define la variable de entorno ROOM_DB para elegir otra ruta privada y escribible.

En una red de invitados puede estar bloqueada la comunicación entre dispositivos. El servidor de pruebas se debe usar en una red de confianza. Para jugar por internet con HTTPS, usa [SUPABASE.md](SUPABASE.md). La vista privada de Cloud requiere acceso a la sesión del propietario.

## Publicación en GitHub Pages

El proyecto usa rutas relativas. El navegador sirve los ficheros de **dist** y maneja las invitaciones como parámetros de la URL. No abras dist/index.html haciendo doble clic.

1. En [GitHub](https://github.com/) crea un repositorio vacío, por ejemplo `casino-retos`. Para usar Pages sin una suscripción, elige un repositorio público si te parece bien publicar el código y los archivos. No subas archivos .env, bases SQLite ni datos de los jugadores.
2. Con [GitHub Desktop](https://desktop.github.com/) clona el repositorio en una carpeta vacía. Copia dentro el contenido del proyecto, incluida la carpeta oculta **.github** y **.gitignore**. La raíz debe contener package.json. Deja fuera node_modules, .git, dist, archivos de sesión y credenciales.
3. En GitHub Desktop guarda el cambio con **Commit to main** y envíalo con **Push origin**. Si tu rama principal tiene otro nombre, actualiza el nombre en .github/workflows/pages.yml.
4. En la web del repositorio abre **Settings → Pages → Build and deployment → Source** y escoge **GitHub Actions**. Si quieres salas públicas, configura [Supabase](SUPABASE.md) y añade las dos variables del proyecto en **Settings → Secrets and variables → Actions → Variables**.
5. Abre **Actions → Publicar el juego en GitHub Pages → Run workflow** y selecciona main. Si la primera ejecución falló antes de activar Pages, repítela ahora. Tras la marca verde, sigue el enlace del despliegue. Suele tener la forma `https://tu-usuario.github.io/casino-retos/`.
6. Comprueba en esa URL la carga de las ilustraciones y el QR. Deja VITE_PUBLIC_URL vacía para que el QR tome automáticamente la ruta real. Si utilizas un dominio personalizado, puedes indicar su dirección completa, con barra final, en esa variable.

GitHub Pages solo sirve archivos estáticos. Sin Supabase, el juego local, la biblioteca y las prácticas funcionan en Pages. El servidor Node de la red doméstica se ejecuta por separado.

## Actualizar sin perder partidas

- Conserva el mismo dominio, protocolo, perfil del navegador y ruta de instalación. El HTML portátil y la web tienen almacenamiento independiente. No borres los datos del sitio ni cambies las claves de IndexedDB sin una migración.
- Termina o pausa las partidas antes de actualizar. Conserva una copia de la versión anterior y de la base de datos. Para copiar SQLite, detén antes el servidor.
- Ejecuta `npm ci`, `npm test` y `npm run build`. Vuelve a lanzar el servidor local o sube los cambios a main. En Pages el flujo reconstruye el juego y renueva la caché. Cierra todas las pestañas de la versión anterior y abre de nuevo con conexión.
- En Supabase aplica únicamente migraciones nuevas y compatibles. No restablezcas la base para actualizar. Conserva el mismo proyecto y la identidad anónima del navegador. Los datos de sala son temporales y caducan tras 24 horas sin actividad.
- Si se altera la forma interna del estado, primero hay que implementar y probar una migración de las partidas antiguas. Esta versión no transfiere automáticamente una partida entre dispositivos, dominios o perfiles.

## Comandos de trabajo

|Comando|Uso|
|---|---|
|`npm run dev`|Vite con el servidor de salas de desarrollo en el puerto 3000|
|`npm run validate`|Revisar el contenido|
|`npm run inventory`|Regenerar CONTENIDO.md|
|`npm test`|Probar reglas, catálogo, vistas y SQL|
|`npm run build`|Validar, comprobar tipos, compilar y generar dist/sw.js|
|`npm start`|Servir la compilación y el servidor de salas en el puerto 3000|
|`npm run portable`|Generar el HTML local en la carpeta superior|
|`npm run e2e`|Ejecutar Playwright con el servidor ya arrancado|

Si Playwright no encuentra Chromium, instala el navegador de pruebas con `npx playwright install chromium`. Para incluir el caso sin conexión, ejecuta `BUILD=1 npm run e2e` con dist servido. En PowerShell define primero `$env:BUILD="1"`. Para otro servidor se admite TEST_URL. El servidor de desarrollo no registra el service worker.
