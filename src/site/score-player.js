// Score player for the sheet-music pages: Space plays the open score modal with the nylon guitar samples of
// Partitura, and a player bar (stop + tempo) covers the modal footer while it sounds. Space again, the stop button,
// closing the modal or reaching the end stop it and hide the bar. The page script (MODAL_HASH_SCRIPT in
// build-site.js) imports this module on the first Space, so nothing is downloaded until then.
import { createScoreModel } from 'partitura/model';
import io from 'partitura/io';
// Not in the package exports: build-site.js aliases it to Partitura's own playback engine.
import { createPlayer } from 'partitura-playback';
import { guitarClef } from './guitar-clef.js';
import { withoutSpacers } from './score-gaps.js';

const M = createScoreModel({ defaultClef: 'guitar' });
const MIN_TEMPO = 40;
const MAX_TEMPO = 200;
const DEFAULT_TEMPO = 100;
// Lucide `square`.
const STOP_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" ' +
  'stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/></svg>';

const vendorUrl = (file) => new URL(file, new URL('/assets/vendor/', location.origin)).href;
const scores = new Map(); // MusicXML url -> parsed score (promise)
let player = null;
let session = null; // { modal, bar, url, score, tempo (slider), moved, track, playing (tempo of the scheduled track) }
let token = 0;

function scoreFor(url) {
  if (!scores.has(url)) {
    scores.set(url, fetch(url).then((response) => {
      if (!response.ok) throw new Error('Score download failed');
      return response.text();
    }).then((xml) => io.parseMusicXml(withoutSpacers(guitarClef(xml)), M)).catch((error) => { scores.delete(url); throw error; }));
  }
  return scores.get(url);
}

function clampTempo(tempo) {
  return Math.max(MIN_TEMPO, Math.min(MAX_TEMPO, Math.round(tempo)));
}

// The tempo chosen with the slider is remembered per score (by its MusicXML url) for the next time it plays.
const tempoKey = (url) => 'score-tempo:' + new URL(url, location.href).pathname;

function savedTempo(url) {
  try {
    const value = Number(localStorage.getItem(tempoKey(url)));
    return value ? clampTempo(value) : null;
  } catch (error) {
    return null;
  }
}

function saveTempo(url, tempo) {
  try {
    localStorage.setItem(tempoKey(url), String(tempo));
  } catch (error) {
    // Storage blocked or full: the tempo just is not remembered.
  }
}

function prepare(score, tempo) {
  const copy = M.clone(score);
  M.setTempo(copy, tempo);
  return player.prepare(copy, M, null);
}

function bar(modal, labels) {
  let node = modal.querySelector('.modal-player');
  if (!node) {
    const footer = modal.querySelector('.modal-footer');
    node = document.createElement('div');
    node.className = 'modal-player';
    node.setAttribute('role', 'group');
    node.setAttribute('aria-label', labels.player);
    node.innerHTML = '<output class="modal-player-time" role="timer" aria-live="off">0:00 / 0:00</output>' +
      '<label class="modal-player-tempo"><span>' + labels.tempo + '</span>' +
      '<input type="range" min="' + MIN_TEMPO + '" max="' + MAX_TEMPO + '" step="1">' +
      '<output aria-live="off"></output></label>' +
      '<button type="button" class="modal-player-stop" aria-label="' + labels.stop + '">' + STOP_ICON +
      '<span>' + labels.stop + '</span></button>';
    footer.appendChild(node);
    node.querySelector('.modal-player-stop').addEventListener('click', stop);
    node.querySelector('input').addEventListener('input', (event) => setTempo(Number(event.target.value)));
    modal.addEventListener('toggle', (event) => {
      if (event.newState === 'closed' && session && session.modal === modal) stop();
    });
  }
  return node;
}

function clock(seconds) {
  const whole = Math.max(0, Math.floor(seconds));
  return Math.floor(whole / 60) + ':' + String(whole % 60).padStart(2, '0');
}

// Elapsed / total of the score that is sounding; the total follows the tempo of the scheduled track.
let ticker = 0;
function tick() {
  ticker = 0;
  if (!session) return;
  const time = session.bar.querySelector('.modal-player-time');
  const total = session.track ? session.track.duration : 0;
  const at = session.track ? Math.min(total, player.position) : 0;
  time.textContent = clock(at) + ' / ' + clock(total);
  ticker = requestAnimationFrame(tick);
}

function showTempo(node, tempo) {
  node.querySelector('input').value = String(tempo);
  node.querySelector('.modal-player-tempo output').textContent = '♩ = ' + tempo;
}

function hide() {
  if (ticker) { cancelAnimationFrame(ticker); ticker = 0; }
  if (session) session.bar.hidden = true;
  session = null;
}

export function stop() {
  token += 1;
  if (player) player.stop();
  hide();
}

async function start(modal, context, labels) {
  const link = modal.querySelector('a.modal-download');
  if (!link) return;
  const mine = ++token;
  const url = link.getAttribute('href').replace(/\.pdf$/i, '.musicxml');
  const saved = savedTempo(url);
  const node = bar(modal, labels);
  node.hidden = false;
  node.setAttribute('data-loading', '');
  session = { modal, bar: node, url, score: null, tempo: saved || DEFAULT_TEMPO, moved: false, track: null };
  showTempo(node, session.tempo);
  try {
    player ||= createPlayer(context, vendorUrl, () => { if (session && session.track) hide(); });
    const score = await scoreFor(url);
    if (mine !== token) return;
    if (!saved && !session.moved) session.tempo = clampTempo(score.tempo || DEFAULT_TEMPO);
    session.score = score;
    showTempo(node, session.tempo);
    // The slider may move while the samples download: start at whatever it shows by then.
    let track;
    do {
      session.playing = session.tempo;
      track = await prepare(score, session.playing);
      if (mine !== token) return;
    } while (session.tempo !== session.playing);
    session.track = track;
    node.removeAttribute('data-loading');
    player.play(track, 0);
    tick();
  } catch (error) {
    // A failed download or blocked audio stays silent; the bar goes away.
    if (mine === token) stop();
  }
}

// The tempo changes while the score sounds and keeps the place in the music: the elapsed seconds of the track that
// is sounding scale by its tempo / the new one, measured when the new track takes over (dragging the slider fires
// many changes; only the last one still showing replaces the track).
async function setTempo(value) {
  if (!session) return;
  const tempo = clampTempo(value);
  if (tempo === session.tempo) return;
  session.tempo = tempo;
  session.moved = true;
  saveTempo(session.url, tempo);
  showTempo(session.bar, tempo);
  if (!session.track) return;
  const mine = token;
  const track = await prepare(session.score, tempo);
  if (mine !== token || !session || session.tempo !== tempo || session.playing === tempo) return;
  const at = player.position * session.playing / tempo;
  session.track = track;
  session.playing = tempo;
  player.replace(track, at);
}

// Space: play the open score, or stop it when it is already sounding (or loading).
export function toggle(modal, context, labels) {
  if (session) {
    const same = session.modal === modal;
    stop();
    if (same) return;
  }
  start(modal, context, labels);
}
