'use strict';
/* modal.js — Ventana modal reutilizable para los articulos: un <div popover> nativo (sin JS para abrir, cerrar con
   Esc o con la X) y su boton de cerrar. Se abre con un boton que lleve popovertarget="<id>". `className` da la
   variante: `chord-popover` (tarjeta chica con fondo) o `modal-full` (pantalla completa). Los estilos estan en
   11-articles.css. */

const { LOCALE_CODES, localeConfig } = require('./locales');

/* Inicio del idioma: / (es), /en, /pt. Sin idioma conocido, el inicio en espanol. */
function homeHrefFor(locale) {
  const prefix = LOCALE_CODES.includes(locale) ? localeConfig(locale).prefix : '';
  return prefix ? '/' + prefix : '/';
}

function escapeAttr(text) {
  return String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

/* La X del modal a pantalla completa: la misma del preview de Partitura y tablatura. */
const CLOSE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" ' +
  'stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';

/* Los modales a pantalla completa llevan el logo: `logoHref` permite elegir su destino.
   Por defecto vuelve al inicio del idioma; `strings` proporciona su etiqueta.
   `url`: pagina propia de la partitura (data-url); el script de la coleccion la muestra en la barra de direcciones
   mientras el modal esta abierto. `standalone`: esa pagina propia, sin popover: el mismo visor ya abierto (sin JS),
   y la X es un enlace a `closeHref` (la coleccion). */
function modal({ id, label, closeLabel, className, content, closeContent = '×', locale, strings, logoHref = homeHrefFor(locale), url, standalone = false, closeHref }) {
  const homeHref = className === 'modal-full' ? logoHref : '';
  const homeLabel = homeHref ? strings.wordmark + ' ' + strings.wordmarkSmall : '';
  const logo = homeHref ? '<a class="modal-logo" href="' + escapeAttr(homeHref) + '" aria-label="' + escapeAttr(homeLabel) + '"></a>' : '';
  if (standalone) {
    return '<main id="' + id + '" class="modal ' + className + ' modal-standalone" aria-label="' + escapeAttr(label) + '">' +
      '<a class="modal-close" href="' + escapeAttr(closeHref) + '" aria-label="' + escapeAttr(closeLabel) + '">' + closeContent + '</a>' +
      logo + content + '</main>';
  }
  return '<div id="' + id + '" class="modal ' + className + '"' + (url ? ' data-url="' + escapeAttr(url) + '"' : '') + ' popover role="dialog" aria-label="' + escapeAttr(label) + '">' +
    '<button type="button" class="modal-close" popovertarget="' + id + '" popovertargetaction="hide" aria-label="' + escapeAttr(closeLabel) + '">' + closeContent + '</button>' +
    logo + content + '</div>';
}

module.exports = { modal, CLOSE_ICON };
