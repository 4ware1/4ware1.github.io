# 4ware1

Portfolio en [4ware1.github.io](https://4ware1.github.io/) con presentación, certificados, writeups completos y una terminal flotante.

## Interfaz

Interfaz simple de archivos con colores inspirados en Kali: azul oscuro y acentos fríos. `/` abre la búsqueda; <kbd>Ctrl</kbd> + <kbd>&#96;</kbd> muestra la terminal, que se puede arrastrar desde su barra superior.

![Catálogo de writeups y terminal flotante](docs/previews/kali-style.png)

## Contenido

Los textos están en `writeups/tryhackme/<máquina>/README.md`. El índice y los filtros usan `writeups/catalog.json`. Las entradas de Hack The Box todavía tienen sus writeups pendientes.

La raíz contiene `index.html` para GitHub Pages. Los estilos, scripts e imágenes del sitio están en `assets/`; `scripts/` contiene la generación y las comprobaciones. Para actualizar los textos o el catálogo, generá `assets/js/data.js` y ejecutá las comprobaciones con Node.js 22 o posterior.

```bash
npm ci
npm test
```

GitHub Pages sirve los archivos de la raíz desde `main`. Incluí el `assets/js/data.js` generado cuando publiques un cambio de contenido.
