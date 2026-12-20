# El Gran Golpe

Juego de propiedades con temática de atracos para el navegador. Se juega contra la máquina (CPU), entre 2 y 6 personas en el mismo PC u **online con amigos**.

## Jugar

- **En local:** abre `index.html` con doble clic.
- **En GitHub Pages:** sube esta carpeta a un repositorio. Luego ve a *Settings → Pages* y elige *Deploy from a branch* → `main` / `(root)`.

No hace falta compilar ni instalar nada. La partida se guarda sola en el navegador (localStorage).

## Jugar online

1. Uno de vosotros pulsa **Online con amigos → Crear sala** y pasa el código (o el enlace `?sala=CÓDIGO`).
2. El resto pone su nombre y pulsa **Unirse**. El anfitrión puede añadir CPU y empieza la partida.
3. La partida corre en el navegador del anfitrión: no debe cerrar la pestaña.
4. Si alguien se cae, la CPU juega por esa persona hasta que vuelva a entrar con el mismo nombre.

La conexión es directa entre navegadores (WebRTC con [PeerJS](https://peerjs.com/) y su servidor público para encontrarse). En redes muy cerradas (de empresa o de universidad) puede no conectar.

## Estructura

```
index.html        página principal
css/estilos.css   aspecto del tablero, cartas, billetes y fichas
js/datos.js       casillas, cartas Soplo/Botín y personajes
js/arte.js        ilustraciones SVG propias (casillas, fichas, personajes, billetes)
js/juego.js       reglas, turnos, subastas y bancarrota
js/cpu.js         inteligencia de los jugadores CPU
js/red.js         partidas online (anfitrión e invitados)
js/interfaz.js    dibujo del tablero, ventanas, negociación y pantalla de inicio
```

Los scripts se cargan en ese orden y comparten variables globales. No son módulos ES, así que también funcionan al abrir el archivo directamente.
