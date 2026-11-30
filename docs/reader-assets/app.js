import { cards } from './cards.js';
import { cardArticle, collection, giveCardForm, giveCardThanks, icon, moreKeeps, notFound, prompts, siteNoteHtml } from './views.js';
import { pauseIcon, playIcon } from './demonstrations.js';
import { submitEndpoint } from './config.js';
import { validateSubmission } from './validate.js';

// Shared links always name the live site, in the slash form GitHub Pages serves without a redirect.
const CANONICAL = 'https://datingrewards.com/';

const reader = document.querySelector('#reader');
const announcement = document.querySelector('#announcement');
const more = document.querySelector('#more');
const visitKey = 'keeps.seen.v1';
// The writing page keeps an unsent draft on this device only (localStorage), so a click away, Back or a reload loses nothing.
const draftKey = 'keeps.draft.v1';
let seen = new Set();
try {
  const stored = JSON.parse(sessionStorage.getItem(visitKey) || '[]');
  if (Array.isArray(stored)) seen = new Set(stored.filter(id => cards.some(card => card.slug === id)));
} catch { /* The visit still works in memory if storage is unavailable. */ }

function saveSeen() {
  try { sessionStorage.setItem(visitKey, JSON.stringify([...seen])); } catch { /* In-memory visit. */ }
}
function announce(message) { announcement.textContent = message; }
function pagePath() {
  return location.pathname.replace(/\/(?:index\.html)?$/, '') || '/';
}
function activeCard() {
  const path = pagePath();
  return path === '/' ? cards[0] : cards.find(card => '/keeps/' + card.slug === path);
}

function drawCard(card) {
  seen.add(card.slug);
  saveSeen();
  document.title = card.title + ' · Things I Got to Keep';
  reader.innerHTML = cardArticle(card, { share: Boolean(navigator.share), seen: seen.size + ' of ' + cards.length + ' seen' });
  setFace(history.state?.reverse === true);
  wireAudio();
}

// Audio: a play/pause button drives the hidden <audio>. No progress bar, so nothing looks half played before you start.
function wireAudio() {
  const audio = reader.querySelector('.recording audio');
  const button = reader.querySelector('.recording .play');
  if (!audio || !button) return;
  const time = seconds => '0:' + String(Math.max(0, Math.round(seconds))).padStart(2, '0');
  const total = () => (Number.isFinite(audio.duration) ? audio.duration : 11);
  const sync = () => {
    const playing = !audio.paused && !audio.ended;
    button.querySelector('svg').outerHTML = playing ? pauseIcon : playIcon;
    button.querySelector('.play-label').textContent = playing ? 'Pause' : (audio.currentTime > 0 && !audio.ended ? 'Resume' : 'Play');
    button.setAttribute('aria-label', (playing ? 'Pause' : 'Play') + ' the recording, ' + Math.round(total()) + ' seconds');
    button.classList.toggle('playing', playing);
    button.querySelector('.play-time').textContent = time(audio.ended ? total() : total() - audio.currentTime);
  };
  for (const name of ['play', 'pause', 'ended', 'timeupdate', 'loadedmetadata']) audio.addEventListener(name, sync);
  audio.addEventListener('ended', () => { audio.currentTime = 0; });
}

// Every card is drawn into the same box. Its minimum height is the tallest card at this width, capped at what fits
// below the heading, so "Turn card over" and "Another card" sit in the same spot on every card and both faces.
function sizeCards() {
  const top = reader.getBoundingClientRect().top + scrollY;
  document.documentElement.style.setProperty('--reader-top', Math.round(top) + 'px');
  const sizer = document.createElement('div');
  sizer.className = 'sizer';
  sizer.style.width = reader.clientWidth + 'px';
  document.body.append(sizer);
  let tallest = 0;
  for (const card of cards) {
    sizer.innerHTML = cardArticle(card, { seen: '23 of 23 seen' });
    const article = sizer.firstElementChild;
    tallest = Math.max(tallest, article.offsetHeight);
    for (const [selector, concealed] of [['.front', true], ['.reverse', false]]) article.querySelector(selector).classList.toggle('concealed', concealed);
    tallest = Math.max(tallest, article.offsetHeight);
  }
  sizer.remove();
  document.documentElement.style.setProperty('--card-tallest', tallest + 'px');
}
let sizeTimer;
addEventListener('resize', () => { clearTimeout(sizeTimer); sizeTimer = setTimeout(sizeCards, 150); });

function setFace(reverse) {
  for (const [selector, concealed] of [['.front', reverse], ['.reverse', !reverse]]) {
    const face = reader.querySelector(selector);
    face.classList.toggle('concealed', concealed);
    face.inert = concealed;
    face.setAttribute('aria-hidden', String(concealed));
  }
  if (reverse) reader.querySelector('audio')?.pause();
  reader.querySelector('.face-label').textContent = reverse ? 'Back' : 'Front';
  reader.querySelector('[data-action="turn"] span').textContent = reverse ? 'Show front' : 'Turn card over';
}

function render(focusHeading = false) {
  closeManualCopy();
  reader.querySelector('audio')?.pause();
  const card = activeCard();
  // Draw the card first so it counts as seen; then More keeps offers cards not yet read.
  if (card) drawCard(card);
  more.innerHTML = card ? moreKeeps(cards, card, 2, seen) : '';
  if (card) {
    if (focusHeading) reader.querySelector('h2')?.focus({ preventScroll: true });
    return;
  }
  if (pagePath() === '/leave-a-card') {
    document.title = 'Write your own · Things I Got to Keep';
    if (submitEndpoint) reader.innerHTML = giveCardForm();
    else reader.innerHTML = `<section class="paper prompt"><h2 tabindex="-1">Write your own</h2>
      <label for="habit">${prompts[0]}</label>
      <textarea autocomplete="off" spellcheck="false" autocorrect="off" id="habit" rows="3"></textarea>
      <label for="moment">${prompts[1]}</label>
      <textarea autocomplete="off" spellcheck="false" autocorrect="off" id="moment" rows="3"></textarea>
      <div class="prompt-actions"><button class="primary" data-action="copy-words" disabled>Copy my words</button>
      <button data-action="return">${icon('turn')} Back to the cards</button></div>
      <p class="copy-status" role="status"></p>
      <p class="draft-note">Your draft stays on this device.</p></section>`;
    restoreDraft();
  } else if (pagePath() === '/collection') {
    document.title = 'The collection · Things I Got to Keep';
    const finished = history.state?.finished === true;
    reader.innerHTML = collection(cards, finished ? 'You’ve seen every card' : 'The collection',
      `<div class="controls">${finished ? `<button class="primary" data-action="restart">${icon('turn')} Read them again</button>` : ''}
      <a href="/leave-a-card">Write your own</a></div>${siteNoteHtml}`);
  } else {
    // Any other address: draw the not-found list, so Back onto a mistyped link never leaves the last card on screen.
    document.title = 'Card not found · Things I Got to Keep';
    reader.innerHTML = notFound(cards);
  }
  if (focusHeading) reader.querySelector('h2')?.focus({ preventScroll: true });
}

function navigate(path, state = {}) {
  history.pushState(state, '', path);
  render(true);
  // A new card opens at its top, not wherever the last page was scrolled to.
  scrollTo({ top: 0 });
}

function closeManualCopy() {
  document.querySelector('.manual-copy')?.remove();
}

function showManualCopy(text, label) {
  closeManualCopy();
  const dialog = document.createElement('dialog');
  dialog.className = 'manual-copy';
  dialog.setAttribute('aria-labelledby', 'manual-label');
  dialog.innerHTML = `<label id="manual-label" for="manual-text"></label>
    <p>Use your device’s Copy command on the selected text.</p>
    <textarea id="manual-text" readonly></textarea>
    <form method="dialog"><button>Done</button></form>`;
  dialog.querySelector('label').textContent = label;
  const field = dialog.querySelector('textarea');
  field.value = text;
  dialog.addEventListener('close', () => dialog.remove(), { once: true });
  document.body.append(dialog);
  dialog.showModal();
  field.focus();
  field.select();
}

function draftFields() {
  return ['habit', 'moment'].map(id => reader.querySelector('.prompt #' + id)).filter(Boolean);
}
function hasDraft() {
  return draftFields().some(field => field.value.trim());
}
/** What "Copy my words" puts on the clipboard: each question, then the answer under it. */
function draftText() {
  return draftFields()
    .map((field, i) => field.value.trim() ? prompts[i] + '\n' + field.value.trim() : '')
    .filter(Boolean)
    .join('\n\n');
}
function saveDraft() {
  const [habit, moment] = draftFields().map(field => field.value);
  try {
    if ((habit || '').trim() || (moment || '').trim()) localStorage.setItem(draftKey, JSON.stringify({ habit, moment }));
    else localStorage.removeItem(draftKey);
  } catch { /* Storage blocked: the leave warning still protects the draft. */ }
}
function restoreDraft() {
  let draft = null;
  try { draft = JSON.parse(localStorage.getItem(draftKey) || 'null'); } catch { /* No saved draft. */ }
  if (draft && typeof draft === 'object') {
    const [habit, moment] = draftFields();
    if (habit && typeof draft.habit === 'string') habit.value = draft.habit;
    if (moment && typeof draft.moment === 'string') moment.value = draft.moment;
  }
  const copy = reader.querySelector('[data-action="copy-words"]');
  if (copy) copy.disabled = !hasDraft();
}
function forgetDraft() {
  try { localStorage.removeItem(draftKey); } catch { /* Nothing saved. */ }
}

async function copyText(button, text, label) {
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    if (button.isConnected) showManualCopy(text, label);
    return;
  }
  if (!button.isConnected) return;
  if (button.dataset.action === 'copy-words') {
    reader.querySelector('.copy-status').textContent = 'Copied to your clipboard, questions included. Paste it anywhere to keep it.';
  } else {
    const card = activeCard();
    // On the home page the address bar shows "/", so name the card whose link this is.
    shareStatus(pagePath() === '/' ? `Link to “${card.title}” copied: ` : 'Link copied: ', text);
  }
}

/** Visible feedback under the card's buttons, with the actual link written out. */
function shareStatus(message, url = '') {
  const status = reader.querySelector('.share-status');
  if (!status) return;
  status.textContent = message;
  if (url) {
    const link = document.createElement('a');
    link.href = url;
    link.textContent = url.replace(/^https?:\/\//, '');
    status.append(link);
  }
}

async function shareCard(button) {
  const card = activeCard();
  const url = CANONICAL + 'keeps/' + card.slug + '/';
  if (button.dataset.action === 'copy-link') {
    await copyText(button, url, 'Copy this link');
    return;
  }
  shareStatus('Opening your share menu for ', url);
  try {
    await navigator.share({ title: card.title, url });
    if (button.isConnected) shareStatus('Shared: ', url);
  } catch (error) {
    if (!button.isConnected) return;
    if (error.name === 'AbortError') { shareStatus('Share cancelled. The link is ', url); return; }
    button.dataset.action = 'copy-link';
    button.querySelector('span').textContent = 'Copy link';
    shareStatus('Your browser couldn’t open its share menu, so this button copies the link now. The link is ', url);
  }
}

reader.addEventListener('input', event => {
  if (!event.target.matches('.prompt textarea')) return;
  reader.querySelector('[data-action="copy-words"]').disabled = !hasDraft();
  reader.querySelector('.copy-status').textContent = '';
  saveDraft();
});

function turnCard() {
  if (!activeCard()) return;
  const reverse = !history.state?.reverse;
  history.replaceState({ ...history.state, reverse }, '');
  setFace(reverse);
  announce(activeCard().title + (reverse ? ', back.' : ', front.'));
}

// Left and right arrows step through the cards in collection order.
document.addEventListener('keydown', event => {
  if (!['ArrowLeft', 'ArrowRight'].includes(event.key) || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.target.closest?.('input, textarea, select, audio, [contenteditable]') || document.querySelector('dialog[open]')) return;
  const card = activeCard();
  if (!card) return;
  const at = cards.indexOf(card);
  const next = cards[(at + (event.key === 'ArrowRight' ? 1 : -1) + cards.length) % cards.length];
  event.preventDefault();
  navigate('/keeps/' + next.slug);
});

document.addEventListener('click', event => {
  const link = event.target.closest('a[href]');
  if (link && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && link.origin === location.origin) {
    event.preventDefault();
    if (link.pathname !== pagePath()) navigate(link.pathname, { from: location.pathname });
    return;
  }
  const button = event.target.closest('button');
  const action = button?.dataset.action;
  if (action === 'turn') {
    turnCard();
  } else if (action === 'play') {
    const audio = reader.querySelector('.recording audio');
    if (audio.paused) void audio.play().catch(() => {}); else audio.pause();
  } else if (!button && event.target.closest('#reader .faces') && !event.target.closest('a, audio, input, textarea')
    && !getSelection()?.toString()) {
    // Tapping the card face or its photo turns it over, same as the button.
    turnCard();
  } else if (action === 'share' || action === 'copy-link') {
    void shareCard(button);
  } else if (action === 'copy-words') {
    void copyText(button, draftText(), 'Copy your words');
  } else if (action === 'next') {
    const remaining = cards.filter(card => !seen.has(card.slug));
    const next = remaining[Math.floor(Math.random() * remaining.length)];
    if (next) navigate('/keeps/' + next.slug);
    else navigate('/collection', { finished: true });
  } else if (action === 'restart') {
    seen.clear();
    navigate('/');
  } else if (action === 'return') {
    if (history.state?.from) history.back();
    else navigate('/');
  }
});

const giveErrors = {
  habit: 'Write at least a sentence in the first box.',
  moment: 'The second box is too long.',
  initials: 'Initials can be up to 4 letters.',
  consent: 'Tick the box so we can publish it.',
  credit: 'Choose how to credit you.'
};

reader.addEventListener('change', event => {
  if (event.target.name !== 'credit') return;
  const initials = reader.querySelector('#initials');
  initials.disabled = event.target.value !== 'initials';
  if (!initials.disabled) initials.focus();
});

reader.addEventListener('submit', async event => {
  const form = event.target.closest('form.give');
  if (!form) return;
  event.preventDefault();
  const status = form.querySelector('.copy-status');
  const data = new FormData(form);
  const body = {
    habit: data.get('habit') || '', moment: data.get('moment') || '', credit: data.get('credit'),
    initials: data.get('initials') || '', consent: form.consent.checked, website: data.get('website') || ''
  };
  const check = validateSubmission(body);
  const consentError = form.querySelector('#consent-error');
  consentError.textContent = '';
  if (!check.ok) {
    // The consent error sits next to its checkbox, and focus goes there; anything else shows by Send.
    const others = check.errors.filter(key => key !== 'consent');
    status.textContent = others.map(key => giveErrors[key] ?? 'Check the form.').join(' ');
    if (check.errors.includes('consent')) {
      consentError.textContent = giveErrors.consent;
      if (!others.length) form.consent.focus();
    }
    return;
  }
  const button = form.querySelector('[type="submit"]');
  button.disabled = true;
  status.textContent = 'Sending…';
  try {
    const response = await fetch(submitEndpoint, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.ok) throw new Error(result.error || String(response.status));
    forgetDraft();
    reader.innerHTML = giveCardThanks();
    reader.querySelector('h2').focus();
  } catch (error) {
    button.disabled = false;
    status.textContent = error.message === 'rate'
      ? 'That is a lot of cards at once. Try again in an hour.'
      : 'It did not send. Your words are still here: try again, or copy them.';
  }
});

window.addEventListener('popstate', () => { render(true); scrollTo({ top: 0 }); });
// Warn before closing or reloading the tab while the writing page holds words that were not sent.
window.addEventListener('beforeunload', event => {
  if (!hasDraft()) return;
  event.preventDefault();
  event.returnValue = '';
});
render();
sizeCards();
document.fonts?.ready.then(sizeCards);
