# 4ware1

Portfolio en [4ware1.github.io](https://4ware1.github.io/) con presentación, certificados, writeups completos y una terminal flotante.

## Interfaz

Interfaz simple de archivos en negro y grises. `/` abre la búsqueda; <kbd>Ctrl</kbd> + <kbd>&#96;</kbd> muestra la terminal, que se puede arrastrar desde su barra superior.

![Catálogo de writeups y terminal flotante](docs/previews/black-theme.png)

## Contenido

Los textos están en `writeups/tryhackme/<máquina>/README.md`. El índice y los filtros usan `writeups/catalog.json`. Las entradas de Hack The Box todavía tienen sus writeups pendientes.

La raíz contiene `index.html` para GitHub Pages. Los estilos, scripts e imágenes del sitio están en `assets/`; `scripts/` contiene la generación y las comprobaciones. Para actualizar los textos o el catálogo, generá `assets/js/data.js` y ejecutá las comprobaciones con Node.js 22 o posterior.

```bash
npm ci
npm test
```

GitHub Pages sirve los archivos de la raíz desde `main`. Al cambiar el contenido, el build actualiza `assets/js/data.js` y su versión en `index.html`; incluí ambos archivos al publicar.
