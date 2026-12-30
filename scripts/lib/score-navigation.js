'use strict';

const { escapeAttr } = require('./score-svg');

// Lucide chevron-left and chevron-right. Follow the collection's published order.
const CHEVRONS = ['m15 18-6-6 6-6', 'm9 18 6-6-6-6'];

function stepLabels(locale) {
  return { es: ['Partitura anterior', 'Partitura siguiente'], pt: ['Partitura anterior', 'Próxima partitura'] }[locale] || ['Previous score', 'Next score'];
}

/* One chevron. `target` ({id, url, name}) is the neighbouring score: a real link to its page, which the collection
   page's script turns into a switch between modals (data-score); without a neighbour, a disabled button. `side` is
   0 (previous) or 1 (next). */
function stepHtml(target, side, locale) {
  const labels = stepLabels(locale);
  const icon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + CHEVRONS[side] + '"/></svg>';
  return target
    ? '<a class="modal-step" href="' + escapeAttr(target.url) + '" data-score="' + target.id + '" aria-label="' + escapeAttr(labels[side] + ': ' + target.name) + '">' + icon + '</a>'
    : '<button type="button" class="modal-step" disabled aria-label="' + labels[side] + '">' + icon + '</button>';
}

/* href(piece): URL of a piece's own page. */
function scoreNavigation(pieces, piece, prefix, name, locale, { mobile = false, href } = {}) {
  const index = pieces.indexOf(piece);
  const steps = [pieces[index - 1], pieces[index + 1]].map((target, i) =>
    stepHtml(target && { id: prefix + target.number, url: href(target), name: name(target, locale) }, i, locale));
  return '<div class="modal-navigation' + (mobile ? ' modal-navigation-mobile' : '') + '">' + steps.join('') + '</div>';
}

module.exports = { scoreNavigation, stepLabels, stepHtml };
