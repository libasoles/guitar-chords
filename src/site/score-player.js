// Score player for the sheet-music pages: Space plays the open score modal with the nylon guitar samples of
// Partitura, and a player bar (stop + tempo) covers the modal footer while it sounds. Space again, the stop button,
// closing the modal or reaching the end stop it and hide the bar. The page script (MODAL_HASH_SCRIPT in
// build-site.js) imports this module on the first Space, so nothing is downloaded until then.
import { createScoreModel } from 'partitura/model';
import io from 'partitura/io';
// Not in the package exports: build-site.js aliases it to Partitura's own playback engine.
import { createPlayer } from 'partitura-playback';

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
let session = null; // { modal, bar, score, tempo, track, token }
let token = 0;

function scoreFor(url) {
  if (!scores.has(url)) {
    scores.set(url, fetch(url).then((response) => {
      if (!response.ok) throw new Error('Score download failed');
      return response.text();
    }).then((xml) => io.parseMusicXml(xml, M)).catch((error) => { scores.delete(url); throw error; }));
  }
  return scores.get(url);
}

function clampTempo(tempo) {
  return Math.max(MIN_TEMPO, Math.min(MAX_TEMPO, Math.round(tempo)));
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
    node.innerHTML = '<button type="button" class="modal-player-stop" aria-label="' + labels.stop + '">' + STOP_ICON +
      '<span>' + labels.stop + '</span></button>' +
      '<label class="modal-player-tempo"><span>' + labels.tempo + '</span>' +
      '<input type="range" min="' + MIN_TEMPO + '" max="' + MAX_TEMPO + '" step="1">' +
      '<output aria-live="off"></output></label>';
    footer.appendChild(node);
    node.querySelector('.modal-player-stop').addEventListener('click', stop);
    node.querySelector('input').addEventListener('input', (event) => setTempo(Number(event.target.value)));
    modal.addEventListener('toggle', (event) => {
      if (event.newState === 'closed' && session && session.modal === modal) stop();
    });
  }
  return node;
}

function showTempo(node, tempo) {
  node.querySelector('input').value = String(tempo);
  node.querySelector('output').textContent = '♩ = ' + tempo;
}

function hide() {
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
  const node = bar(modal, labels);
  node.hidden = false;
  node.setAttribute('data-loading', '');
  session = { modal, bar: node, score: null, tempo: DEFAULT_TEMPO, track: null };
  showTempo(node, DEFAULT_TEMPO);
  try {
    player ||= createPlayer(context, vendorUrl, () => { if (session && session.track) hide(); });
    const score = await scoreFor(link.getAttribute('href').replace(/\.pdf$/i, '.musicxml'));
    if (mine !== token) return;
    const tempo = session.tempo !== DEFAULT_TEMPO ? session.tempo : clampTempo(score.tempo || DEFAULT_TEMPO);
    session.score = score;
    session.tempo = tempo;
    showTempo(node, tempo);
    const track = await prepare(score, tempo);
    if (mine !== token) return;
    session.track = track;
    node.removeAttribute('data-loading');
    player.play(track, 0);
  } catch (error) {
    // A failed download or blocked audio stays silent; the bar goes away.
    if (mine === token) stop();
  }
}

// A new tempo keeps the place in the music: the elapsed seconds scale by old / new tempo.
async function setTempo(value) {
  if (!session) return;
  const tempo = clampTempo(value);
  const old = session.tempo;
  session.tempo = tempo;
  showTempo(session.bar, tempo);
  if (!session.track || tempo === old) return;
  const mine = token;
  const at = player.position * old / tempo;
  const track = await prepare(session.score, tempo);
  if (mine !== token || !session || session.tempo !== tempo) return;
  session.track = track;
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
