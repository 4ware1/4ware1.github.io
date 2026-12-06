# 4ware1

Portfolio at [4ware1.github.io](https://4ware1.github.io/) with a profile, certificates, full writeups, and a floating terminal.

## Interface

A file browser inspired interface in black and gray. Press `/` to search or <kbd>Ctrl</kbd> + <kbd>&#96;</kbd> to open the terminal. Drag the terminal by its title bar to move it.

![Writeup catalog and floating terminal](docs/previews/black-theme.png)

## Content

The original writeups are in `writeups/tryhackme/<machine>/README.md`. The catalog and filters use `writeups/catalog.json`. Hack The Box writeups have not been added yet. The site interface is in English; existing writeups keep their original language.

The repository root contains `index.html` for GitHub Pages. Site styles, scripts, and images are in `assets/`; `scripts/` contains the build and checks. After editing site content or the catalog, regenerate `assets/js/data.js` and run the checks with Node.js 22 or later.

```bash
npm ci
npm test
```

GitHub Pages serves the root files from `main`. The build updates `assets/js/data.js` and refreshes script versions in `index.html`; commit the generated files when publishing.
