(() => {
  'use strict';

  const data = window.PORTFOLIO_DATA;
  const byName = new Intl.Collator('es');
  const machines = [...data.machines].sort((a, b) => byName.compare(a.slug, b.slug));
  const bySlug = new Map(machines.map(machine => [machine.slug, machine]));
  const difficultyLabels = { Easy: 'Fácil', Medium: 'Media' };
  const view = document.getElementById('view');
  const terminal = document.getElementById('terminal-window');
  const terminalToggle = document.getElementById('terminal-toggle');
  const output = document.getElementById('terminal-output');
  const input = document.getElementById('terminal-input');
  const prompt = document.getElementById('terminal-prompt');
  const terminalWindow = window.setupTerminalWindow({
    panel: terminal,
    handle: document.getElementById('terminal-handle'),
    toggle: terminalToggle,
    close: document.getElementById('terminal-close'),
    minimize: document.getElementById('terminal-minimize'),
    maximize: document.getElementById('terminal-maximize'),
    input
  });
  let query = '';
  let filter = 'all';
  let searchFocusRequested = false;
  let cwd = '/home/4ware1';
  const history = [];
  let historyIndex = 0;

  const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);

  function navigate(route) {
    const target = `#/${route}`;
    if (location.hash === target) render();
    else location.hash = target;
  }

  function focusSearch() {
    searchFocusRequested = true;
    navigate('tryhackme');
  }

  function routeName() {
    try {
      return decodeURIComponent(location.hash.replace(/^#\/?/, ''));
    } catch {
      return '';
    }
  }

  function setLocation(title, active) {
    document.getElementById('window-title').textContent = title;
    document.title = title === '4ware1' ? '4ware1 · Portfolio' : `${title} · 4ware1`;
    document.querySelectorAll('[data-location]').forEach(link => {
      if (link.dataset.location === active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  function machineRow(machine) {
    const difficulty = difficultyLabels[machine.difficulty] || '—';
    return `<tr>
      <th scope="row"><a class="file-button" data-open="${escapeHtml(machine.slug)}" href="#/tryhackme/${machine.slug}">
        <span>${escapeHtml(machine.slug)}<span class="file-extension">.md</span></span>
      </a></th>
      <td class="difficulty-column">${difficulty}</td>
      <td class="topics-column">${machine.tags.map(escapeHtml).join(' · ')}</td>
    </tr>`;
  }

  function refreshMachineList() {
    const needle = query.trim().toLocaleLowerCase();
    const matches = machines.filter(machine => {
      const difficultyMatches = filter === 'all' || machine.difficulty === filter;
      return difficultyMatches && (!needle || machine.searchText.includes(needle));
    });
    document.getElementById('machine-list').innerHTML = matches.map(machineRow).join('');
    document.getElementById('machine-table').hidden = matches.length === 0;
    document.getElementById('empty-results').hidden = matches.length > 0;
  }

  function renderFiles() {
    setLocation('TryHackMe', 'tryhackme');
    view.innerHTML = `<div class="location-bar">~/writeups/<strong>tryhackme</strong></div>
      <div class="catalog-toolbar">
        <h1>TryHackMe</h1>
        <div class="catalog-controls">
          <label class="search-control"><span aria-hidden="true">/</span><input class="search-field" id="machine-search" type="search" placeholder="Buscar archivos" value="${escapeHtml(query)}" aria-label="Buscar máquinas"></label>
          <select id="difficulty-filter" class="difficulty-filter" aria-label="Filtrar por dificultad">
            <option value="all">Dificultad</option><option value="Easy">Fácil</option><option value="Medium">Media</option>
          </select>
        </div>
      </div>
      <table class="file-table" id="machine-table" aria-label="Writeups de TryHackMe">
        <thead><tr><th scope="col">Archivo</th><th scope="col" class="difficulty-column">Dificultad</th><th scope="col" class="topics-column">Temas</th></tr></thead>
        <tbody id="machine-list"></tbody>
      </table>
      <div class="empty-state" id="empty-results" role="status" hidden><p>Sin coincidencias.</p><button type="button" data-clear-search>Limpiar filtros</button></div>`;
    document.getElementById('difficulty-filter').value = filter;
    refreshMachineList();
  }

  function renderReader(machine) {
    setLocation(machine.title, 'tryhackme');
    const difficulty = difficultyLabels[machine.difficulty];
    view.innerHTML = `<div class="location-bar">~/writeups/<a href="#/tryhackme">tryhackme</a>/<strong>${machine.slug}.md</strong></div>
      <div class="writeup-view">
        <header class="writeup-heading"><h1>${escapeHtml(machine.title)}</h1>
          <a href="${escapeHtml(machine.sourceUrl)}" target="_blank" rel="noopener noreferrer">Ver Markdown</a></header>
        <p class="writeup-meta">${[difficulty, ...machine.tags, machine.language].filter(Boolean).map(escapeHtml).join(' · ')}</p>
        <article class="markdown-body" id="article" aria-label="Writeup completo">${machine.html}</article>
      </div>`;
  }

  function renderAbout() {
    setLocation('4ware1', 'about');
    view.innerHTML = `<div class="location-bar">~/<strong>about.txt</strong></div>
      <div class="reader-view about-view">
        <p class="profile-role">CTF player</p><h1>4ware1</h1>
        <div class="about-bio" lang="en">
          <p>This is my personal logbook where I document every machine I work through on TryHackMe and HackTheBox.</p>
          <p>Each writeup is a record of my process — the enumeration, the rabbit holes, and the path to root. Currently working towards the OSCP.</p>
        </div>
        <dl class="profile-details">
          <div><dt>Ubicación</dt><dd>Argentina</dd></div>
          <div><dt>Enfoque</dt><dd>Offensive pentesting</dd></div>
          <div><dt>TryHackMe</dt><dd><a href="https://tryhackme.com/p/4ware1">4ware1</a></dd></div>
          <div><dt>Hack The Box</dt><dd>t4ware1</dd></div>
        </dl>
        <div class="profile-links"><a href="#/tryhackme">Writeups</a><a href="#/certificates">Certificados</a></div>
      </div>`;
  }

  function renderCertificates() {
    setLocation('Certificados', 'certificates');
    view.innerHTML = `<div class="location-bar">~/<strong>certificates</strong></div>
      <div class="reader-view certificate-view">
        <h1>Certificados</h1>
        <div class="certificate-heading"><div><h2>eJPT</h2><p>Junior Penetration Tester · INE</p><p class="certificate-date">Marzo de 2026</p></div>
          <a href="https://certs.ine.com/3434d21f-3aed-4e86-80bb-85ea674c7f30#acc.eFVgM5pi" target="_blank" rel="noopener noreferrer">Verificar certificado</a>
        </div>
        <img class="certificate-image" src="assets/images/ejpt.png" alt="Certificado eJPT de 4ware1" loading="lazy">
      </div>`;
  }

  function renderHackTheBox() {
    setLocation('Hack The Box', 'hackthebox');
    view.innerHTML = `<div class="location-bar">~/writeups/<strong>hackthebox</strong></div>
      <div class="catalog-toolbar"><h1>Hack The Box</h1></div>
      <p class="directory-note">Los writeups de estas máquinas están pendientes de incorporar.</p>
      <table class="file-table pending-table" aria-label="Máquinas de Hack The Box pendientes">
        <thead><tr><th scope="col">Máquina</th><th scope="col" class="difficulty-column">Dificultad</th><th scope="col">Temas</th></tr></thead>
        <tbody>${data.pendingHtb.map(machine => `<tr><th scope="row">${escapeHtml(machine.title)}</th><td class="difficulty-column">${difficultyLabels[machine.difficulty]}</td><td>${machine.tags.map(escapeHtml).join(' · ')}</td></tr>`).join('')}</tbody>
      </table>`;
  }

  function render() {
    const route = routeName();
    if (route === 'certificates') renderCertificates();
    else if (route === 'hackthebox') renderHackTheBox();
    else if (route === 'tryhackme') renderFiles();
    else if (route.startsWith('tryhackme/')) {
      const machine = bySlug.get(route.split('/')[1]);
      if (machine) renderReader(machine);
      else renderFiles();
    } else renderAbout();
    document.documentElement.scrollTop = 0;
    if (searchFocusRequested) {
      document.getElementById('machine-search').focus();
      searchFocusRequested = false;
    }
  }

  function terminalLine(text, kind = '') {
    const line = document.createElement('div');
    line.className = `terminal-line ${kind}`;
    line.textContent = text;
    output.append(line);
    output.scrollTop = output.scrollHeight;
  }

  function updatePrompt() {
    prompt.textContent = `4ware1@portfolio:${cwd.replace('/home/4ware1', '~')}$`;
  }

  function resolvePath(argument = '~') {
    const expanded = argument.replace(/^~(?=\/|$)/, '/home/4ware1');
    const parts = (expanded.startsWith('/') ? expanded : `${cwd}/${expanded}`).split('/');
    const normalized = [];
    for (const part of parts) {
      if (!part || part === '.') continue;
      if (part === '..') normalized.pop();
      else normalized.push(part);
    }
    return `/${normalized.join('/')}`;
  }

  const directories = {
    '/home/4ware1': ['about.txt', 'certificates/', 'writeups/'],
    '/home/4ware1/writeups': ['tryhackme/', 'hackthebox/'],
    '/home/4ware1/writeups/tryhackme': machines.map(machine => `${machine.slug}.md`),
    '/home/4ware1/writeups/hackthebox': data.pendingHtb.map(machine => `${machine.slug}/ (pendiente)`),
    '/home/4ware1/certificates': ['ejpt.png']
  };

  function openFile(argument) {
    if (!argument) {
      terminalLine('Indicá un archivo, por ejemplo cat smol.md.', 'error');
      return;
    }
    const path = resolvePath(argument);
    const name = argument.split('/').pop().replace(/\.md$/i, '').toLocaleLowerCase();
    if (path === '/home/4ware1/about.txt') navigate('about');
    else if (path === '/home/4ware1/certificates' || path === '/home/4ware1/certificates/ejpt.png') navigate('certificates');
    else if (bySlug.has(name) && (!argument.includes('/') || path === `/home/4ware1/writeups/tryhackme/${name}.md`)) {
      navigate(`tryhackme/${name}`);
    } else {
      terminalLine(`No se encuentra '${argument}'.`, 'error');
      return;
    }
    terminalLine(`Abriendo ${argument}…`);
  }

  function execute(command) {
    const [verb, ...parts] = command.trim().split(/\s+/);
    const argument = parts.join(' ');
    switch (verb.toLocaleLowerCase()) {
      case 'help':
        [
          'ls [ruta]        listar archivos',
          'cd [ruta]        cambiar carpeta',
          'pwd              mostrar la ruta actual',
          'cat <archivo>    abrir un writeup o about.txt',
          'open <archivo>   abrir un archivo',
          'search <término> buscar máquinas y técnicas',
          'whoami           mostrar una breve presentación',
          'clear            limpiar terminal',
          '',
          'Mové la ventana desde la barra superior.',
          'Con el teclado: enfocá la barra y pulsá Alt+F7.'
        ].forEach(line => terminalLine(line));
        break;
      case 'clear':
        output.replaceChildren();
        break;
      case 'pwd':
        terminalLine(cwd);
        break;
      case 'whoami':
        terminalLine([
          '4ware1 · CTF player',
          'Argentina · Offensive pentesting',
          '',
          'Registro las máquinas que resuelvo en TryHackMe y Hack The Box:',
          'desde la enumeración hasta root. Actualmente me preparo para la OSCP.',
          '',
          'cat about.txt  →  abrir el perfil completo'
        ].join('\n'));
        break;
      case 'ls': {
        const target = argument ? resolvePath(argument) : cwd;
        if (directories[target]) terminalLine(directories[target].join('\n'));
        else {
          const parent = target.slice(0, target.lastIndexOf('/')) || '/';
          const filename = target.slice(target.lastIndexOf('/') + 1);
          if (directories[parent]?.includes(filename)) terminalLine(filename);
          else terminalLine(`ls: no se encuentra '${argument}'.`, 'error');
        }
        break;
      }
      case 'cd': {
        const target = resolvePath(argument || '~');
        if (!directories[target]) terminalLine(`cd: no existe '${argument}'.`, 'error');
        else {
          cwd = target;
          updatePrompt();
          if (target.endsWith('/tryhackme')) navigate('tryhackme');
          else if (target.endsWith('/hackthebox')) navigate('hackthebox');
          else if (target.endsWith('/certificates')) navigate('certificates');
        }
        break;
      }
      case 'cat':
      case 'open':
        openFile(argument);
        break;
      case 'search': {
        if (!argument) {
          terminalLine('Indicá un término, por ejemplo search lfi.', 'error');
          break;
        }
        const matches = machines.filter(machine => machine.searchText.includes(argument.toLocaleLowerCase()));
        terminalLine(matches.length ? matches.map(machine => `${machine.slug}.md`).join('\n') : 'Sin coincidencias.');
        query = argument;
        filter = 'all';
        navigate('tryhackme');
        break;
      }
      default:
        terminalLine(`${verb}: comando no reconocido. Escribí help.`, 'error');
    }
  }

  view.addEventListener('click', event => {
    if (event.target.closest('[data-clear-search]')) {
      query = '';
      filter = 'all';
      renderFiles();
      document.getElementById('machine-search').focus();
    }
  });
  view.addEventListener('input', event => {
    if (event.target.id === 'machine-search') {
      query = event.target.value;
      refreshMachineList();
    }
  });
  view.addEventListener('change', event => {
    if (event.target.id === 'difficulty-filter') {
      filter = event.target.value;
      refreshMachineList();
    }
  });
  document.getElementById('terminal-form').addEventListener('submit', event => {
    event.preventDefault();
    const command = input.value;
    if (command.trim()) {
      terminalLine(`${prompt.textContent} ${command}`, 'prompt-line');
      history.push(command);
      historyIndex = history.length;
      execute(command);
    }
    input.value = '';
    input.focus();
  });
  input.addEventListener('keydown', event => {
    if (event.key === 'ArrowUp' && historyIndex > 0) {
      event.preventDefault();
      input.value = history[--historyIndex];
    }
    if (event.key === 'ArrowDown' && historyIndex < history.length) {
      event.preventDefault();
      input.value = history[++historyIndex] || '';
    }
  });
  document.addEventListener('keydown', event => {
    const editing = event.target.closest?.('input, textarea, select, [contenteditable]');
    if (event.key === '/' && !editing && !event.ctrlKey && !event.metaKey && !event.altKey && terminal.hidden) {
      event.preventDefault();
      focusSearch();
    }
    if (event.ctrlKey && event.key === '`') {
      event.preventDefault();
      if (terminal.hidden) terminalWindow.open();
      else terminalWindow.close();
    }
  });
  document.querySelector('[data-focus-search]').addEventListener('click', focusSearch);

  updatePrompt();
  terminalLine('Escribí help para ver los comandos.');
  window.addEventListener('hashchange', render);
  render();
})();
