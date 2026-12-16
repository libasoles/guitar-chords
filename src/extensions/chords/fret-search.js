/* fret-search.js — The magnifier beside the search input and its drop-down, a
   one-column tab (string -> fret) to write notes in, as on the website's
   /recursos/tablaturas-para-arpegios page. */

(function () {
  'use strict';

  const EMPTY_COLUMN = [null, null, null, null, null, null];

  function create({ container, labels, onChange }) {
    const toggle = container.querySelector('.fret-toggle');
    const popup = container.querySelector('.fret-popup');
    const input = popup.querySelector('ascii-tabs');
    const clear = popup.querySelector('.fret-clear');
    let frets = EMPTY_COLUMN.slice();
    let open = false;

    const active = () => frets.some((fret) => fret !== null);
    const fretOf = (note) => (note !== null && typeof note === 'object' ? note.fret : note);
    const show = (column) => input.setDocument({ value: [[column.slice()]] });

    popup.setAttribute('aria-label', labels.search);
    input.setAttribute('aria-label', labels.search);
    clear.textContent = labels.clearNotes;

    function sync() {
      const clears = open || active();
      toggle.title = clears ? labels.clearSearch : labels.search;
      toggle.setAttribute('aria-label', toggle.title);
      toggle.setAttribute('aria-expanded', String(open));
      container.classList.toggle('is-active', clears);
      popup.hidden = !open;
      // The drop-down is out of flow: without this the action popup would cut it off.
      document.body.style.minHeight = open
        ? Math.ceil(popup.getBoundingClientRect().bottom + window.scrollY + 14) + 'px'
        : '';
    }

    // Focus is given by replaying a press on the first cell, which has no real pointer to capture.
    input.setPointerCapture = function () {};

    // A hidden ascii-tabs draws its cells only once it is shown and measured, a few frames later.
    let focusRetries = 0;
    function focusFirstCell() {
      const cell = input.querySelector('.ascii-tabs-cell');
      if (!cell && focusRetries++ < 30) return requestAnimationFrame(focusFirstCell);
      focusRetries = 0;
      if (cell) cell.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, pointerType: 'touch' }));
      document.dispatchEvent(new PointerEvent('pointerup', { pointerType: 'touch' }));
      sync();
    }

    function reset() {
      const searching = active();
      frets = EMPTY_COLUMN.slice();
      open = false;
      if (customElements.get('ascii-tabs')) show(EMPTY_COLUMN);
      sync();
      return searching;
    }

    function close() {
      open = false;
      sync();
    }

    // One column only: sideways keys never reach the tab; Enter and Escape close the drop-down.
    input.addEventListener('keydown', (event) => {
      if (['ArrowLeft', 'ArrowRight', 'Tab', 'Enter', 'Escape'].indexOf(event.key) === -1) return;
      event.stopPropagation();
      if (event.key !== 'Tab') event.preventDefault();
      if (event.key === 'Enter' || event.key === 'Escape') { close(); toggle.focus(); }
    }, true);

    input.addEventListener('change', (event) => {
      const tab = event.detail.value[0] || [];
      const next = (tab[0] || EMPTY_COLUMN).map((note) => (note === null ? null : fretOf(note)));
      if (tab.length > 1) {
        // Keep the first column only.
        show(tab[0] || EMPTY_COLUMN);
        focusFirstCell();
      }
      if (next.every((fret, s) => fret === frets[s])) return;
      frets = next;
      sync();
      onChange(frets.slice());
    });

    toggle.addEventListener('click', () => {
      if (open || active()) {
        if (reset()) onChange(frets.slice());
        return;
      }
      open = true;
      sync();
      customElements.whenDefined('ascii-tabs').then(() => {
        show(frets);
        requestAnimationFrame(focusFirstCell);
      });
    });

    clear.addEventListener('click', () => {
      const searching = active();
      frets = EMPTY_COLUMN.slice();
      show(frets);
      sync();
      if (searching) onChange(frets.slice());
      requestAnimationFrame(focusFirstCell);
    });

    document.addEventListener('pointerdown', (event) => {
      // The path is fixed at dispatch: the tab re-renders its cells, so the target may be detached by now.
      if (open && !event.composedPath().includes(container)) close();
    });

    sync();
    return { reset, active, frets: () => frets.slice() };
  }

  window.FretSearch = { create };
})();
