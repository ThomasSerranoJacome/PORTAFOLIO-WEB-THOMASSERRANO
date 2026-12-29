# Portafolio de Thomas Serrano Jácome

Sitio personal de desarrollo de software con un explorador de cuatro proyectos, terminal, minijuego y contacto.

## Vista local

Abre `index.html` en el navegador o sirve la carpeta con Live Server. El sitio usa HTML, CSS y JavaScript y no tiene pasos de compilación.

- `index.html` contiene el contenido, los enlaces y la lógica de retorno a la portada.
- `styles.css` contiene la presentación, la figura 3D, las transiciones del escritorio, el monitor de la terminal y la intro de 1,08 segundos. Se respeta la preferencia de movimiento reducido.
- `projects.css` y `projects.js` controlan el explorador, el relieve de sus portadas y sus demostraciones.
- `main.js` controla el recorrido de lectura, la terminal, el minijuego y el borrador de correo.
- `setup.html` conserva la escena interactiva de los monitores.

Las reservas, la publicación de exámenes y la fila usan datos de ejemplo. MatchUp muestra un filtro con una selección de equipos de su catálogo. El formulario prepara un enlace para abrir un borrador en la app de correo del visitante.

Los fondos ilustrativos del escritorio y del laboratorio se crearon con ImageGen.

El escritorio de Trabajo en proyectos cambia de plano entre Backend, Datos y Pruebas. Puedes elegir el paso con los botones en cualquier tamaño. En pantallas de escritorio con suficiente altura, el recorrido también avanza al hacer scroll y mantiene la escena en el mismo sitio mientras cambia.

El laboratorio toma referencias del cristal CRT de [Cool Retro Term](https://github.com/Swordfish90/cool-retro-term), las paletas de [WezTerm](https://wezterm.org/colorschemes/index.html), los bloques de salida de [Warp](https://docs.warp.dev/terminal/blocks/), los controles de [Gum](https://github.com/charmbracelet/gum) y los comandos de portafolio de [m4tt72](https://github.com/m4tt72/terminal).

Al recargar o restaurar una visita, el portafolio vuelve a la portada. También vuelve arriba si se deja la pestaña abierta y se retoma otro día. Los enlaces directos abiertos como visitas nuevas conservan su destino.

El repositorio usa GitHub Pages desde la raíz de la rama `main`.
