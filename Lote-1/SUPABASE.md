# Activar partidas por internet con Supabase

Para jugar en un solo móvil o probar una sala en la misma red wifi no necesitas este paso. Consulta [INSTALACION.md](INSTALACION.md). El alojamiento estático de GitHub Pages necesita un servidor aparte para las salas. Esta entrega incluye una función de Supabase que comparte las reglas con el servidor local.

## 1. Crear el proyecto

1. Entra en [Supabase](https://supabase.com/dashboard), inicia sesión y crea un proyecto nuevo. Selecciona la región más cercana y el nivel gratuito si está disponible. Guarda la contraseña de la base en tu gestor de contraseñas.
2. En **Authentication → Sign In / Providers** activa **Allow anonymous sign-ins**. Dependiendo de la versión del panel aparece en **Authentication → Settings**. No hacen falta correos de jugadores.
3. En **Connect** o **Project Settings → API Keys** busca la URL del proyecto y la clave pública **Publishable key** o **anon**. El identificador del proyecto es la parte anterior a .supabase.co en la URL estándar.
4. Usa una base nueva para la primera instalación. En una base que ya contiene otros juegos conviene comprobar antes los nombres de las tablas y hacer una copia de seguridad.

## 2. Crear las tablas y desplegar el servidor

En la carpeta del proyecto, con Node.js 24 instalado, ejecuta las líneas siguientes. Sustituye TU_REFERENCIA por el identificador de tu proyecto. Se necesitará iniciar sesión en tu navegador al ejecutar el primer comando y posiblemente escribir la contraseña de la base al vincularla.

```sh
npx supabase login
npx supabase link --project-ref TU_REFERENCIA
npx supabase db push
npx supabase functions deploy sala
```

Comprueba que la función **sala** aparece en **Edge Functions**. El comando de despliegue incluye la carpeta compartida. Pegar solo el archivo index.ts en el panel no incluye los módulos del motor.

La migración `supabase/migrations/20260101000000_mesas.sql` crea tablas de salas, miembros, equipos, partidas, jugadores, rondas, apuestas, resultados, comodines, votaciones, movimientos, historial y avisos. Aplica la migración una sola vez. Si prefieres usar SQL Editor para esa primera instalación, ejecuta el archivo entero en el editor en lugar de db push y registra la versión aplicada con `npx supabase migration repair 20260101000000 --status applied` antes de futuras migraciones por terminal.

En **Database → Publications → supabase_realtime** verifica que la tabla **avisos** está activa. De las tablas nuevas solo hace falta publicar esa. Los móviles se suscriben a los avisos permitidos por RLS y recuperan su vista de la sala desde la función. La TV consulta periódicamente la vista pública. La actualización periódica sirve también si falla Realtime.

## 3. Conectar la aplicación

En tu ordenador copia .env.example como .env.local en la raíz y rellena estos dos campos con los valores públicos de tu proyecto.

```ini
VITE_SUPABASE_URL=https://TU_REFERENCIA.supabase.co
VITE_SUPABASE_ANON_KEY=TU_CLAVE_PUBLICA
VITE_PUBLIC_URL=
```

Reinicia `npm run dev` o vuelve a compilar con `npm run build`. En GitHub Pages añade los dos primeros valores como **Variables** del repositorio en **Settings → Secrets and variables → Actions** y lanza el flujo de publicación otra vez. VITE_PUBLIC_URL es opcional, solo para fijar el destino de los QR.

**Nunca copies una clave secret, service_role ni la contraseña de PostgreSQL en variables VITE_, en un enlace o en Git.** Supabase inyecta en la función alojada SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY. La aplicación no recibe esta última. El archivo supabase/config.toml deja la verificación de tokens a la función, que comprueba el portador con auth.getUser antes de consultar la base. No se debe eliminar esa comprobación.

## 4. Prueba de aceptación con dos móviles y una pantalla

- Crea una sala en el primer móvil. Desde otro perfil o dispositivo abre la invitación e introduce otro nombre. En la TV introduce el código independiente de espectador.
- Asegúrate de que la TV muestra los nombres y el QR sin botones de administración. Inicia una partida de una ronda.
- Confirma una apuesta en el segundo móvil. Hasta el cierre, el anfitrión debe ver el contador de personas que han confirmado, sin conocer el importe ni el pronóstico.
- Recarga un móvil manteniendo los datos del sitio. Deben conservarse la identidad y el saldo. Prueba una desconexión superior al plazo de espera y revisa la cesión de control.
- Anula una ronda con fichas ya descontadas. Revisa los movimientos antes de empezar otra. Comprueba también que dos salas independientes no intercambian información.
- Si aparece un error de acceso, revisa el inicio anónimo, las variables públicas y los registros de la función en el panel. Si hay un error de tablas, comprueba el historial de migraciones. No desactives RLS.

## Operación y límites

La función valida el actor y sus movimientos, genera las respuestas, procesa las acciones y guarda el resultado con una versión esperada. Si dos dispositivos coinciden, se vuelve a leer la sala y se reintenta la operación. Los identificadores de acción recientes evitan repetir una confirmación. Las políticas bloquean la lectura directa de apuestas y la escritura de saldos. El código de la sala permite pedir entrada, no identifica a una persona.

El anfitrión puede resolver disputas. Los retos presenciales dependen de la honestidad del grupo. Las puntuaciones digitales dependen de la latencia y del dispositivo. No se considera un sistema resistente a la automatización de pulsaciones.

La sesión anónima vive en el navegador. Si borras sus datos o cambias de teléfono, el código por sí solo no recuperará tu identidad. Las salas inactivas vencen a las 24 horas. En Supabase se limpian al crear otras salas y en SQLite se ejecuta una limpieza cada hora. Las cuentas anónimas de Supabase se gestionan por separado.

Antes de abrirlo al público, revisa los límites de Auth y Edge Functions, la retención de datos y el uso de Realtime. La frecuencia de sincronización, especialmente con 20 participantes, puede agotar cuotas gratuitas. Para un evento grande ensaya primero con los dispositivos y la conexión que se vayan a usar.

La migración se ha ejercitado con PGlite y roles de prueba, y se ha comprobado el tipado de la función con Deno. El alta, la publicación, la autenticación real, las políticas en el servicio gestionado y Realtime necesitan la comprobación anterior en tu proyecto.
