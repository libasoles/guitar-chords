'use strict';

// Choose the browser language once; the localized document uses the shared editor.
// German has no localized editor yet and gets the English one.
const language = chrome.i18n.getUILanguage().toLowerCase().slice(0, 2);
const locale = ['es', 'pt'].includes(language) ? language : 'en';
location.replace(chrome.runtime.getURL('popup.' + locale + '.html'));
