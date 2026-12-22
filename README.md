# El Casino de los Retos

Juego para reuniones de 2 a 20 personas. Hay 85 pruebas digitales y 35 presenciales. La banca utiliza fichas ficticias que no se pueden comprar, intercambiar ni retirar por dinero.

### Empezar

Para una partida en un solo móvil abre la web y elige **Un solo dispositivo**. Para las salas y la TV, instala [Node.js 24](https://nodejs.org/) y ejecuta estos comandos en la carpeta del proyecto.

```sh
npm ci
npm run build
npm start
```

Abre [el juego local](http://localhost:3000/). Para conectar varios móviles en una red privada, entra en la dirección IP del ordenador desde el móvil que crea la sala. El enlace y el QR toman esa dirección. Sigue la [guía de instalación y publicación](INSTALACION.md).

### Documentación

- [Instalar y publicar en GitHub Pages](INSTALACION.md)
- [Configurar Supabase para partidas por internet](SUPABASE.md)
- [Progreso, decisiones y limitaciones](PROGRESO.md)
- [Las 120 pruebas y sus comprobaciones](PRUEBAS.md)
- [Inventario del contenido](CONTENIDO.md)
- [Fuentes y atribuciones](FUENTES.md)

La interfaz está en español de España. El paquete contiene los recursos del juego y las instrucciones para reconstruirlos. Las partidas se guardan por navegador y las salas son temporales. Antes de organizar un evento, ensaya una partida con los dispositivos y la red previstos.
