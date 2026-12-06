(() => {
  'use strict';

  window.setupTerminalWindow = function setupTerminalWindow({
    panel,
    handle,
    toggle,
    close: closeButton,
    minimize,
    maximize,
    input
  }) {
    let normalRect = null;
    let maximized = false;
    let pointerMove = null;
    let keyboardOrigin = null;

    function visibleBounds() {
      const viewport = window.visualViewport;
      const left = viewport?.offsetLeft || 0;
      const top = viewport?.offsetTop || 0;
      const width = viewport?.width || window.innerWidth;
      const height = viewport?.height || window.innerHeight;
      const margin = Math.min(8, width / 2, height / 2);
      return {
        left: left + margin,
        top: top + margin,
        width: Math.max(0, width - margin * 2),
        height: Math.max(0, height - margin * 2)
      };
    }

    function fittedRect(rect) {
      const bounds = visibleBounds();
      const width = Math.min(rect.width, bounds.width);
      const height = Math.min(rect.height, bounds.height);
      return {
        left: Math.max(bounds.left, Math.min(rect.left, bounds.left + bounds.width - width)),
        top: Math.max(bounds.top, Math.min(rect.top, bounds.top + bounds.height - height)),
        width,
        height
      };
    }

    function place(rect) {
      panel.style.left = `${rect.left}px`;
      panel.style.top = `${rect.top}px`;
      panel.style.right = 'auto';
      panel.style.bottom = 'auto';
      panel.style.width = `${rect.width}px`;
      panel.style.height = `${rect.height}px`;
    }

    function positionWindow() {
      if (panel.hidden) return;
      if (!normalRect) {
        const measured = panel.getBoundingClientRect();
        const bounds = visibleBounds();
        const width = measured.width || Math.min(620, bounds.width);
        const height = measured.height || 370;
        normalRect = {
          left: measured.width ? measured.left : bounds.left + bounds.width - width,
          top: measured.height ? measured.top : bounds.top + bounds.height - height,
          width,
          height
        };
      }
      if (maximized) {
        place(visibleBounds());
      } else {
        const fitted = fittedRect(normalRect);
        normalRect.left = fitted.left;
        normalRect.top = fitted.top;
        place(fitted);
      }
    }

    function focusInput() {
      (input || handle).focus({ preventScroll: true });
    }

    function finishKeyboardMove(cancel = false) {
      if (!keyboardOrigin) return;
      if (cancel) normalRect = keyboardOrigin;
      keyboardOrigin = null;
      handle.classList.remove('is-moving');
      positionWindow();
    }

    function finishPointerMove() {
      if (!pointerMove) return;
      const pointerId = pointerMove.id;
      pointerMove = null;
      handle.style.cursor = 'grab';
      handle.classList.remove('is-moving');
      if (handle.hasPointerCapture?.(pointerId)) handle.releasePointerCapture(pointerId);
    }

    function open() {
      panel.hidden = false;
      toggle.setAttribute('aria-expanded', 'true');
      positionWindow();
      focusInput();
    }

    function close() {
      finishKeyboardMove();
      finishPointerMove();
      panel.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
      toggle.focus({ preventScroll: true });
    }

    function toggleMaximize() {
      finishKeyboardMove();
      finishPointerMove();
      maximized = !maximized;
      panel.classList.toggle('is-maximized', maximized);
      if (maximize) {
        maximize.setAttribute('aria-pressed', String(maximized));
        maximize.setAttribute('aria-label', maximized ? 'Restaurar terminal' : 'Maximizar terminal');
        maximize.title = maximized ? 'Restaurar' : 'Maximizar';
      }
      positionWindow();
      focusInput();
    }

    function isControl(target) {
      return Boolean(target.closest?.('button, a, input, select, textarea, [data-no-drag]'));
    }

    handle.style.touchAction = 'none';
    handle.style.cursor = 'grab';
    if (!handle.hasAttribute('tabindex')) handle.tabIndex = 0;
    if (!handle.title) handle.title = 'Arrastrar para mover. Alt+F7 permite mover con las flechas.';

    handle.addEventListener('pointerdown', (event) => {
      if (maximized || pointerMove || event.button !== 0 || event.isPrimary === false || isControl(event.target)) return;
      finishKeyboardMove();
      positionWindow();
      pointerMove = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        left: normalRect.left,
        top: normalRect.top
      };
      handle.setPointerCapture?.(event.pointerId);
      handle.style.cursor = 'grabbing';
      handle.classList.add('is-moving');
      handle.focus({ preventScroll: true });
      event.preventDefault();
    });

    handle.addEventListener('pointermove', (event) => {
      if (!pointerMove || pointerMove.id !== event.pointerId) return;
      normalRect.left = pointerMove.left + event.clientX - pointerMove.x;
      normalRect.top = pointerMove.top + event.clientY - pointerMove.y;
      positionWindow();
    });

    handle.addEventListener('pointerup', (event) => {
      if (pointerMove?.id !== event.pointerId) return;
      finishPointerMove();
      focusInput();
    });
    handle.addEventListener('pointercancel', finishPointerMove);
    handle.addEventListener('lostpointercapture', finishPointerMove);

    panel.addEventListener('keydown', (event) => {
      if (event.altKey && event.key === 'F7') {
        event.preventDefault();
        if (maximized) toggleMaximize();
        if (keyboardOrigin) {
          finishKeyboardMove();
          focusInput();
        } else {
          finishPointerMove();
          positionWindow();
          keyboardOrigin = { ...normalRect };
          handle.classList.add('is-moving');
          handle.focus({ preventScroll: true });
        }
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        if (keyboardOrigin) {
          finishKeyboardMove(true);
          focusInput();
        } else {
          close();
        }
        return;
      }
      if (!keyboardOrigin) return;
      if (event.key === 'Enter') {
        event.preventDefault();
        finishKeyboardMove();
        focusInput();
        return;
      }
      const movement = {
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
        ArrowUp: [0, -1],
        ArrowDown: [0, 1]
      }[event.key];
      if (!movement) return;
      event.preventDefault();
      const step = event.shiftKey ? 1 : 10;
      normalRect.left += movement[0] * step;
      normalRect.top += movement[1] * step;
      positionWindow();
    });

    toggle.addEventListener('click', () => panel.hidden ? open() : close());
    closeButton?.addEventListener('click', close);
    minimize?.addEventListener('click', close);
    maximize?.addEventListener('click', toggleMaximize);
    window.addEventListener('resize', positionWindow);
    window.visualViewport?.addEventListener('resize', positionWindow);
    window.visualViewport?.addEventListener('scroll', positionWindow);
    toggle.setAttribute('aria-expanded', String(!panel.hidden));
    maximize?.setAttribute('aria-pressed', 'false');
    positionWindow();

    return { open, close };
  };
})();
