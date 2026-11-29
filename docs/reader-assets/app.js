import { cards } from './cards.js';
import { cardArticle, collection, giveCardForm, giveCardThanks, icon, moreKeeps, siteNoteHtml } from './views.js';
import { submitEndpoint } from './config.js';
import { validateSubmission } from './validate.js';

const reader = document.querySelector('#reader');
const announcement = document.querySelector('#announcement');
const more = document.querySelector('#more');
const visitKey = 'keeps.seen.v1';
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
}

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
  more.innerHTML = card ? moreKeeps(cards, card) : '';
  if (card) drawCard(card);
  else if (pagePath() === '/leave-a-card') {
    document.title = 'Write your own · Things I Got to Keep';
    if (submitEndpoint) reader.innerHTML = giveCardForm();
    else reader.innerHTML = `<section class="paper prompt"><h2 tabindex="-1">Write your own</h2>
      <label for="habit">What do you still do because somebody you dated showed you how?</label>
      <textarea autocomplete="off" spellcheck="false" autocorrect="off" id="habit" rows="3"></textarea>
      <label for="moment">When did you last catch yourself doing it?</label>
      <textarea autocomplete="off" spellcheck="false" autocorrect="off" id="moment" rows="3"></textarea>
      <div class="prompt-actions"><button class="primary" data-action="copy-words" disabled>Copy my words</button>
      <button data-action="return">${icon('turn')} Back to the cards</button></div>
      <p class="copy-status" role="status"></p></section>`;
  } else if (pagePath() === '/collection') {
    document.title = 'The collection · Things I Got to Keep';
    const finished = history.state?.finished === true;
    reader.innerHTML = collection(cards, finished ? 'You’ve seen every card' : 'The collection',
      `<div class="controls">${finished ? `<button class="primary" data-action="restart">${icon('turn')} Read them again</button>` : ''}
      <a href="/leave-a-card">Write your own</a></div>${siteNoteHtml}`);
  }
  // Any other path keeps the server's not-found page as written.
  if (focusHeading) reader.querySelector('h2')?.focus();
}

function navigate(path, state = {}) {
  history.pushState(state, '', path);
  render(true);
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

function draftText() {
  return [...reader.querySelectorAll('.prompt textarea')]
    .map(field => field.value)
    .filter(value => value.trim())
    .join('\n\n');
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
    reader.querySelector('.copy-status').textContent = 'Your words were copied.';
  } else {
    button.setAttribute('aria-label', 'Copy link');
    const caption = button.querySelector('span');
    caption.textContent = 'Link copied.';
    announce('Link copied.');
    setTimeout(() => { caption.textContent = 'Copy link'; }, 1800);
  }
}

async function shareCard(button) {
  const card = activeCard();
  const url = location.origin + '/keeps/' + card.slug;
  if (button.dataset.action === 'copy-link') {
    await copyText(button, url, 'Copy this link');
    return;
  }
  try {
    await navigator.share({ title: card.title, url });
  } catch (error) {
    if (error.name === 'AbortError' || !button.isConnected) return;
    button.dataset.action = 'copy-link';
    button.querySelector('span').textContent = 'Copy link';
    announce('Sharing is unavailable. Use Copy link.');
  }
}

reader.addEventListener('input', event => {
  if (!event.target.matches('.prompt textarea')) return;
  reader.querySelector('[data-action="copy-words"]').disabled = !draftText();
  reader.querySelector('.copy-status').textContent = '';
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
    const reverse = !history.state?.reverse;
    history.replaceState({ ...history.state, reverse }, '');
    setFace(reverse);
    announce(activeCard().title + (reverse ? ', back.' : ', front.'));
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
    reader.innerHTML = giveCardThanks();
    reader.querySelector('h2').focus();
  } catch (error) {
    button.disabled = false;
    status.textContent = error.message === 'rate'
      ? 'That is a lot of cards at once. Try again in an hour.'
      : 'It did not send. Your words are still here: try again, or copy them.';
  }
});

window.addEventListener('popstate', () => render(true));
function clearDraft() {
  closeManualCopy();
  const prompt = reader.querySelector('.prompt');
  if (!prompt) return;
  prompt.querySelectorAll('textarea').forEach(field => { field.value = ''; });
  prompt.querySelector('[data-action="copy-words"]').disabled = true;
  prompt.querySelector('.copy-status').textContent = '';
}
window.addEventListener('pagehide', clearDraft);
window.addEventListener('pageshow', clearDraft);
render();
