// Deck viewer: shows, edits and saves the slides of this file. The slides do not depend on it: without it, or when
// printing, they are a plain list of sections. Nothing here is saved inside the slides.
(() => {
  const root = document.documentElement;
  const deck = document.querySelector('.deck');
  if (!deck) return;

  const TEXTS = {
    en: { prev: 'Previous', next: 'Next', overview: 'Overview', edit: 'Edit', done: 'Done', notes: 'Notes', presenter: 'Presenter view', full: 'Full screen', print: 'Print or PDF', duplicate: 'Duplicate', remove: 'Delete slide', up: 'Move back', down: 'Move forward', hide: 'Hide', show: 'Show', removeItem: 'Delete element', undo: 'Undo', save: 'Save file', ask: 'Ask for a change', copy: 'Copy requests', copied: 'Copied', askHelp: 'What should change in this slide?', keep: 'Keep request', of: 'of', hidden: 'Hidden', noNotes: 'This slide has no notes.', nextSlide: 'Next', last: 'Last slide', unsaved: 'Changes not saved', popup: 'The browser blocked the window.', intro: 'Apply these changes to the presentation' },
    es: { prev: 'Anterior', next: 'Siguiente', overview: 'Vista general', edit: 'Editar', done: 'Listo', notes: 'Notas', presenter: 'Vista de quien presenta', full: 'Pantalla completa', print: 'Imprimir o PDF', duplicate: 'Duplicar', remove: 'Eliminar diapositiva', up: 'Mover antes', down: 'Mover después', hide: 'Ocultar', show: 'Mostrar', removeItem: 'Eliminar elemento', undo: 'Deshacer', save: 'Guardar archivo', ask: 'Pedir un cambio', copy: 'Copiar pedidos', copied: 'Copiado', askHelp: '¿Qué hay que cambiar en esta diapositiva?', keep: 'Guardar pedido', of: 'de', hidden: 'Oculta', noNotes: 'Esta diapositiva no tiene notas.', nextSlide: 'Sigue', last: 'Última diapositiva', unsaved: 'Cambios sin guardar', popup: 'El navegador bloqueó la ventana.', intro: 'Aplicar estos cambios a la presentación' },
    pt: { prev: 'Anterior', next: 'Próximo', overview: 'Visão geral', edit: 'Editar', done: 'Pronto', notes: 'Notas', presenter: 'Modo do apresentador', full: 'Tela cheia', print: 'Imprimir ou PDF', duplicate: 'Duplicar', remove: 'Excluir slide', up: 'Mover para trás', down: 'Mover para a frente', hide: 'Ocultar', show: 'Mostrar', removeItem: 'Excluir elemento', undo: 'Desfazer', save: 'Salvar arquivo', ask: 'Pedir uma mudança', copy: 'Copiar pedidos', copied: 'Copiado', askHelp: 'O que deve mudar neste slide?', keep: 'Guardar pedido', of: 'de', hidden: 'Oculto', noNotes: 'Este slide não tem notas.', nextSlide: 'A seguir', last: 'Último slide', unsaved: 'Alterações não salvas', popup: 'O navegador bloqueou a janela.', intro: 'Aplicar estas mudanças à apresentação' },
  };
  const t = TEXTS[(root.lang || 'en').slice(0, 2)] ?? TEXTS.en;
  // Whatever holds words of its own can be edited, except the notes (they have their panel) and drawings.
  const editable = (el) => !el.closest('.notes, svg') && !el.parentElement.closest('[contenteditable]') && (el.hasAttribute('data-edit') || [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));

  const state = { mode: 'stage', at: 0, editing: false, notes: false, picked: null, undo: [], started: null, dirty: false, popup: null };
  const all = () => [...deck.querySelectorAll(':scope > .slide')];
  const shown = () => (state.editing || state.mode === 'overview' ? all() : all().filter((s) => !s.hasAttribute('data-hidden')));
  const current = () => shown()[Math.min(state.at, shown().length - 1)];
  const titleOf = (slide) => slide?.dataset.title || slide?.querySelector('h1,h2')?.textContent.trim().replace(/\s+/g, ' ') || slide?.id || '';
  const notesOf = (slide) => slide?.querySelector(':scope > .notes')?.innerText.trim() ?? '';

  // The interface lives in a shadow tree, so that the styles of the deck and those of the viewer never meet.
  const host = document.createElement('div');
  host.dataset.viewer = '';
  const ui = host.attachShadow({ mode: 'open' });
  ui.innerHTML = `
    <style>
      @media print { :host { display: none; } }
      :host { position: fixed; inset: auto 0 0; z-index: 10; font: 14px/1.4 system-ui, sans-serif; color: #f4f4f2; color-scheme: dark; }
      :host([data-quiet]) .bar { display: none; }
      .bar { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; min-height: 48px; box-sizing: border-box; padding: 6px 12px; background: #1b1c1d; }
      .space { flex: 1; }
      button { font: inherit; color: inherit; background: none; border: 0; border-radius: 6px; padding: 7px 10px; cursor: pointer; }
      button:hover { background: #333537; }
      button:focus-visible, textarea:focus-visible { outline: 2px solid #fff; outline-offset: 1px; }
      button:disabled { opacity: .4; cursor: default; }
      button[aria-pressed="true"] { background: #f4f4f2; color: #1b1c1d; }
      .count { font-variant-numeric: tabular-nums; padding: 0 8px; }
      .panel { padding: 14px 18px; background: #26282a; max-height: 28vh; overflow: auto; white-space: pre-line; font-size: 16px; }
      textarea { display: block; width: 100%; box-sizing: border-box; min-height: 64px; margin: 6px 0; padding: 8px; font: inherit; color: inherit; background: #1b1c1d; border: 1px solid #77797c; border-radius: 6px; }
      [hidden] { display: none !important; }
    </style>
    <div class="panel" data-panel="notes" tabindex="0" hidden></div>
    <form class="panel" data-panel="ask" hidden><label>${t.askHelp}<textarea name="request"></textarea></label><button type="submit">${t.keep}</button></form>
    <div class="bar" role="toolbar">
      <button data-do="prev" aria-label="${t.prev}">←</button><span class="count" aria-live="polite"></span><button data-do="next" aria-label="${t.next}">→</button>
      <button data-do="overview" aria-pressed="false">${t.overview}</button>
      <button data-do="notes" aria-pressed="false">${t.notes}</button>
      <span data-when="view"><button data-do="presenter">${t.presenter}</button><button data-do="full">${t.full}</button><button data-do="print">${t.print}</button></span>
      <span data-when="edit" hidden><button data-do="duplicate">${t.duplicate}</button><button data-do="up">${t.up}</button><button data-do="down">${t.down}</button><button data-do="hide">${t.hide}</button><button data-do="remove">${t.remove}</button><button data-do="removeItem" disabled>${t.removeItem}</button><button data-do="undo" disabled>${t.undo}</button></span>
      <span class="space"></span><span class="status" role="status"></span>
      <span data-when="edit" hidden><button data-do="ask" aria-pressed="false">${t.ask}</button><button data-do="copy">${t.copy}</button><button data-do="save">${t.save}</button></span>
      <button data-do="edit" aria-pressed="false">${t.edit}</button>
    </div>`;
  const $ = (selector) => ui.querySelector(selector);
  const button = (name) => $(`[data-do="${name}"]`);
  const say = (text) => ($('.status').textContent = text);

  // Rules that only exist while the viewer runs.
  const sheet = document.createElement('style');
  sheet.dataset.viewer = '';
  sheet.textContent = `
    @media screen {
      body { margin: 0; background: #0f1010; }
      html[data-mode="stage"] body { overflow: hidden; }
      html[data-mode="stage"] .slide { position: fixed; inset: 0 auto auto 0; visibility: hidden; transform-origin: 0 0; transform: translate(var(--stage-x), var(--stage-y)) scale(var(--stage-scale)); }
      html[data-mode="stage"] .slide[data-current] { visibility: visible; }
      html[data-mode="overview"] .deck { display: flex; flex-wrap: wrap; gap: 24px; padding: 24px 24px 90px; }
      html[data-mode="overview"] .slide { transform-origin: 0 0; transform: scale(var(--thumb)); margin: 0 calc(var(--canvas-w) * (var(--thumb) - 1)) calc(var(--canvas-h) * (var(--thumb) - 1)) 0; cursor: pointer; }
      html[data-mode="overview"] .slide * { pointer-events: none; }
      html[data-mode="overview"] .slide[data-current] { outline: calc(3px / var(--thumb)) solid #fff; outline-offset: calc(3px / var(--thumb)); }
      .slide[data-hidden] { opacity: .35; }
      html[data-editing] .slide [contenteditable]:hover { outline: 2px dashed currentColor; outline-offset: 6px; }
      html[data-editing] .slide [data-picked] { outline: 3px solid currentColor; outline-offset: 6px; }
    }`;

  function layout() {
    const box = deck.querySelector('.slide');
    if (!box) return;
    const quiet = host.hasAttribute('data-quiet');
    const height = innerHeight - (quiet ? 0 : host.offsetHeight);
    const scale = Math.min(innerWidth / box.offsetWidth, height / box.offsetHeight);
    root.style.setProperty('--stage-scale', scale);
    root.style.setProperty('--stage-x', `${(innerWidth - box.offsetWidth * scale) / 2}px`);
    root.style.setProperty('--stage-y', `${(height - box.offsetHeight * scale) / 2}px`);
    root.style.setProperty('--thumb', Math.min(1, (innerWidth < 700 ? innerWidth - 48 : 340) / box.offsetWidth));
  }

  function render() {
    const slides = shown();
    state.at = Math.max(0, Math.min(state.at, slides.length - 1));
    const now = slides[state.at];
    root.dataset.mode = state.mode;
    root.toggleAttribute('data-editing', state.editing);
    for (const s of all()) {
      s.toggleAttribute('data-current', s === now);
      s.toggleAttribute('inert', state.mode === 'stage' && s !== now);
    }
    for (const el of deck.querySelectorAll('[contenteditable]')) el.removeAttribute('contenteditable');
    if (state.editing && state.mode === 'stage' && now) for (const el of now.querySelectorAll('*')) if (editable(el)) el.contentEditable = 'true';
    $('.count').textContent = `${state.at + 1} ${t.of} ${slides.length}`;
    for (const el of ui.querySelectorAll('[data-when]')) el.hidden = (el.dataset.when === 'edit') !== state.editing;
    button('overview').setAttribute('aria-pressed', state.mode === 'overview');
    button('edit').setAttribute('aria-pressed', state.editing);
    button('edit').textContent = state.editing ? t.done : t.edit;
    button('notes').setAttribute('aria-pressed', state.notes);
    button('hide').textContent = now?.hasAttribute('data-hidden') ? t.show : t.hide;
    button('undo').disabled = !state.undo.length;
    button('removeItem').disabled = !state.picked;
    const notes = $('[data-panel="notes"]');
    notes.hidden = !state.notes;
    notes.contentEditable = state.editing ? 'plaintext-only' : 'false';
    notes.textContent = notesOf(now) || (state.editing ? '' : t.noNotes);
    if (now?.id) history.replaceState(null, '', `#${now.id}`);
    layout();
    renderPresenter();
  }

  const go = (to) => {
    pick(null);
    state.at = to;
    render();
  };

  function pick(el) {
    state.picked?.removeAttribute('data-picked');
    state.picked = el;
    el?.setAttribute('data-picked', '');
    button('removeItem').disabled = !el;
  }

  // Each change of structure keeps the whole deck from before, so that it can be undone.
  function change(action) {
    pick(null);
    state.undo.push(cleanCopy(deck).innerHTML);
    if (state.undo.length > 30) state.undo.shift();
    action();
    touched();
    render();
  }
  const touched = () => {
    state.dirty = true;
    say(t.unsaved);
  };

  function freeId(id) {
    let n = 2;
    while (document.getElementById(`${id}-${n}`)) n++;
    return `${id}-${n}`;
  }

  // What is written to disk: the document as its author would write it, without anything of the viewer.
  function cleanCopy(node) {
    const copy = node.cloneNode(true);
    for (const el of copy.querySelectorAll('[data-viewer]')) el.remove();
    for (const el of [copy, ...copy.querySelectorAll('*')]) for (const name of ['contenteditable', 'data-current', 'data-picked', 'inert', 'data-mode', 'data-editing', 'spellcheck']) el.removeAttribute?.(name);
    if (copy.style) {
      for (const name of ['--stage-scale', '--stage-x', '--stage-y', '--thumb']) copy.style.removeProperty(name);
      if (!copy.getAttribute('style')) copy.removeAttribute('style');
    }
    return copy;
  }

  async function save() {
    const html = `<!doctype html>\n${cleanCopy(root).outerHTML}\n`;
    const name = decodeURIComponent(location.pathname.split('/').pop() || 'deck.html');
    const blob = new Blob([html], { type: 'text/html' });
    try {
      if (window.showSaveFilePicker) {
        const file = await showSaveFilePicker({ suggestedName: name, types: [{ accept: { 'text/html': ['.html'] } }] });
        const stream = await file.createWritable();
        await stream.write(blob);
        await stream.close();
      } else {
        const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name });
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      }
      state.dirty = false;
      say('');
    } catch (error) {
      if (error.name !== 'AbortError') say(error.message);
    }
  }

  function requests() {
    const list = all().filter((s) => s.dataset.request);
    return list.length ? `${t.intro} (${decodeURIComponent(location.pathname.split('/').pop())}):\n${list.map((s) => `- #${s.id} «${titleOf(s)}»: ${s.dataset.request}`).join('\n')}` : '';
  }

  function presenter() {
    state.popup = window.open('', 'deck-presenter', 'width=900,height=640');
    if (!state.popup) return say(t.popup);
    state.started ??= Date.now();
    const d = state.popup.document;
    d.body.innerHTML = '';
    d.title = t.presenter;
    const style = d.createElement('style');
    style.textContent = 'body{margin:0;padding:32px;background:#1b1c1d;color:#f4f4f2;font:22px/1.5 system-ui,sans-serif}header{display:flex;justify-content:space-between;font-variant-numeric:tabular-nums;color:#c9c9c6}h1{font-size:28px;margin:24px 0}main{white-space:pre-line;max-width:65ch}footer{margin-top:40px;color:#c9c9c6}';
    d.head.append(style);
    for (const tag of ['header', 'h1', 'main', 'footer']) d.body.append(d.createElement(tag));
    d.querySelector('header').append(d.createElement('span'), d.createElement('span'));
    d.onkeydown = keys;
    clearInterval(state.clock);
    state.clock = setInterval(() => (state.popup.closed ? clearInterval(state.clock) : tick()), 1000);
    renderPresenter();
  }
  function tick() {
    const s = Math.floor((Date.now() - state.started) / 1000);
    state.popup.document.querySelector('header span').textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }
  function renderPresenter() {
    if (!state.popup || state.popup.closed) return;
    const d = state.popup.document;
    const slides = shown();
    d.querySelector('header span:last-child').textContent = `${state.at + 1} ${t.of} ${slides.length}`;
    d.querySelector('h1').textContent = titleOf(slides[state.at]);
    d.querySelector('main').textContent = notesOf(slides[state.at]) || t.noNotes;
    d.querySelector('footer').textContent = slides[state.at + 1] ? `${t.nextSlide}: ${titleOf(slides[state.at + 1])}` : t.last;
    tick();
  }

  const actions = {
    prev: () => go(state.at - 1),
    next: () => go(state.at + 1),
    overview: () => {
      const slide = current();
      state.mode = state.mode === 'overview' ? 'stage' : 'overview';
      go(Math.max(0, shown().indexOf(slide)));
      slide?.scrollIntoView({ block: 'center' });
    },
    edit: () => {
      const slide = current();
      state.editing = !state.editing;
      $('[data-panel="ask"]').hidden = true;
      go(Math.max(0, shown().indexOf(slide)));
    },
    notes: () => {
      state.notes = !state.notes;
      render();
    },
    presenter,
    full: () => (document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen()),
    print: () => window.print(),
    duplicate: () => change(() => {
      const copy = cleanCopy(current());
      copy.id = freeId(copy.id || 'slide');
      current().after(copy);
      state.at++;
    }),
    remove: () => all().length > 1 && change(() => current().remove()),
    up: () => state.at > 0 && change(() => {
      const slide = current();
      shown()[state.at - 1].before(slide);
      state.at--;
    }),
    down: () => state.at < shown().length - 1 && change(() => {
      const slide = current();
      shown()[state.at + 1].after(slide);
      state.at++;
    }),
    hide: () => change(() => current().toggleAttribute('data-hidden')),
    removeItem: () => {
      const el = state.picked;
      if (!el) return;
      const path = [];
      for (let n = el; n !== deck; n = n.parentElement) path.unshift([...n.parentElement.children].indexOf(n));
      change(() => path.reduce((n, i) => n.children[i], deck).remove());
    },
    undo: () => {
      if (!state.undo.length) return;
      deck.innerHTML = state.undo.pop();
      touched();
      render();
    },
    ask: () => {
      const panel = $('[data-panel="ask"]');
      panel.hidden = !panel.hidden;
      button('ask').setAttribute('aria-pressed', !panel.hidden);
      if (!panel.hidden) {
        panel.elements.request.value = current().dataset.request ?? '';
        panel.elements.request.focus();
      }
      layout();
    },
    copy: async () => {
      const text = requests();
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        say(t.copied);
      } catch (error) {
        say(error.message);
      }
    },
    save,
  };

  function keys(event) {
    const typing = event.composedPath?.().some((n) => n.isContentEditable || /^(?:TEXTAREA|INPUT)$/.test(n.tagName ?? ''));
    if (event.key === 'Escape') {
      event.target?.blur?.();
      if (state.mode === 'overview') actions.overview();
      return;
    }
    if (typing || event.metaKey || event.ctrlKey || event.altKey) return;
    const onButton = event.composedPath?.()[0]?.tagName === 'BUTTON';
    if (onButton && (event.key === ' ' || event.key === 'Enter')) return;
    const map = { ArrowRight: 'next', PageDown: 'next', ' ': 'next', ArrowLeft: 'prev', PageUp: 'prev', g: 'overview', e: 'edit', n: 'notes', p: 'presenter', f: 'full' };
    if (event.key === 'Home') go(0);
    else if (event.key === 'End') go(shown().length - 1);
    else if (event.key === 'Enter' && state.mode === 'overview') actions.overview();
    else if (map[event.key]) actions[map[event.key]]();
    else return;
    event.preventDefault();
  }

  ui.addEventListener('click', (event) => {
    const name = event.target.closest?.('[data-do]')?.dataset.do;
    if (name) actions[name]();
  });
  ui.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = event.target.elements.request.value.trim();
    if (text) current().dataset.request = text;
    else current().removeAttribute('data-request');
    touched();
    actions.ask();
  });
  deck.addEventListener('click', (event) => {
    const slide = event.target.closest('.slide');
    if (!slide) return;
    if (state.mode === 'overview') {
      state.at = shown().indexOf(slide);
      return actions.overview();
    }
    if (state.editing) pick(event.target === slide ? null : event.target.closest('[data-block], figure, img, svg, table, ul, ol, dl, h1, h2, h3, p, blockquote'));
  });
  deck.addEventListener('input', touched);
  $('[data-panel="notes"]').addEventListener('input', (event) => {
    let notes = current().querySelector(':scope > .notes');
    if (!notes) {
      notes = Object.assign(document.createElement('aside'), { className: 'notes' });
      current().append(notes);
    }
    notes.textContent = event.target.innerText;
    touched();
  });
  // Pasted text arrives without the format of its origin.
  deck.addEventListener('paste', (event) => {
    if (!event.target.isContentEditable && !event.target.parentElement?.isContentEditable) return;
    event.preventDefault();
    document.execCommand('insertText', false, event.clipboardData.getData('text/plain'));
  });
  let touchX = null;
  deck.addEventListener('touchstart', (event) => (touchX = event.touches.length === 1 ? event.touches[0].clientX : null), { passive: true });
  deck.addEventListener('touchend', (event) => {
    if (touchX === null || state.mode !== 'stage' || state.editing) return;
    const moved = event.changedTouches[0].clientX - touchX;
    if (Math.abs(moved) > 50) go(state.at + (moved < 0 ? 1 : -1));
  });
  addEventListener('keydown', keys);
  addEventListener('resize', layout);
  document.addEventListener('fullscreenchange', () => {
    host.toggleAttribute('data-quiet', !!document.fullscreenElement);
    layout();
  });
  addEventListener('beforeunload', (event) => state.dirty && event.preventDefault());
  const toHash = () => {
    const at = shown().findIndex((s) => `#${s.id}` === decodeURIComponent(location.hash));
    if (at >= 0 && at !== state.at) go(at);
  };
  addEventListener('hashchange', toHash);

  document.head.append(sheet);
  document.body.append(host);
  render();
  toHash();
})();
