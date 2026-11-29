import { cards } from './cards.js';

const reader = document.querySelector('#reader');
const announcement = document.querySelector('#announcement');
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

const icons = {
  turn: '<path d="M4 7h10a4 4 0 0 1 0 8H9m-1-4-4-4 4-4"/>',
  send: '<path d="M12 13V3m-4 4 4-4 4 4M6 11v8h12v-8"/>',
  next: '<path d="M3 12h16m-6-6 6 6-6 6"/>'
};
function icon(name) {
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + icons[name] + '</svg>';
}

function demonstration(card) {
  if (card.slug === 'pistachio') return `<div class="stills">
    <figure><img src="/media/pistachio-0.webp" alt="The thin rim of an empty half shell slips between the lips of the pistachio.">
      <figcaption><b>Slip it in.</b> Slide the thin edge of a half shell into the split.</figcaption></figure>
    <figure><img src="/media/pistachio-1.webp" alt="The half shell stands upright in the wider opening, exposing the green kernel.">
      <figcaption><b>Give it a turn.</b> Twist the half shell a quarter turn to open the nut.</figcaption></figure>
    </div>`;
  if (card.slug === 'seat-sketch') return `<figure class="ticket"><img src="/media/seat-sketch.webp" alt="Six crooked pencil lines outline a stage and curtains on the back of a small ticket."></figure>`;
  return `<div class="recording"><p>Listen to what you hear after the voice stops.</p><audio aria-label="A spoken line followed by ten seconds of room sound" controls preload="metadata" src="/media/room.mp3"></audio>
    <p><b>What you hear</b> “That’s all I needed.” A soft fan hum continues for ten seconds.</p></div>`;
}

function drawCard(card) {
  seen.add(card.slug);
  saveSeen();
  document.title = card.title + ' · Things I Got to Keep';
  reader.innerHTML = `<article class="paper" aria-labelledby="card-title">
    <div class="card-content">
      <div class="card-top"><span class="context">${card.context}</span><span class="face-label"></span></div>
      <h2 id="card-title" tabindex="-1">${card.title}</h2>
      <div class="faces">
        <div class="front"><p class="intro">${card.intro}</p>${demonstration(card)}</div>
        <div class="reverse"><blockquote>“${card.reverse}”</blockquote></div>
      </div>
    </div>
    <div class="controls">
      <button class="primary" data-action="turn">${icon('turn')}<span></span></button>
      <button data-action="${navigator.share ? 'share' : 'copy-link'}">${icon('send')} <span>${navigator.share ? 'Share card' : 'Copy link'}</span></button>
      <button data-action="next">Another card ${icon('next')}</button>
    </div>
    <footer><span>${card.source}</span><span class="index">${seen.size} of ${cards.length} seen</span></footer>
    </article>`;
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
  if (card) drawCard(card);
  else if (pagePath() === '/leave-a-card') {
    document.title = 'Write your own · Things I Got to Keep';
    reader.innerHTML = `<section class="paper prompt"><h2 tabindex="-1">Write your own</h2>
      <p class="notice">Write in either box, then choose “Copy my words” to keep a copy. This page clears when you leave.</p>
      <label for="habit">What do you still do because somebody you dated showed you how?</label>
      <textarea autocomplete="off" spellcheck="false" autocorrect="off" id="habit" rows="3"></textarea>
      <label for="moment">When did you last catch yourself doing it?</label>
      <textarea autocomplete="off" spellcheck="false" autocorrect="off" id="moment" rows="3"></textarea>
      <div class="prompt-actions"><button class="primary" data-action="copy-words" disabled>Copy my words</button>
      <button data-action="return">${icon('turn')} Back to the cards</button></div>
      <p class="copy-status" role="status"></p></section>`;
  } else {
    document.title = 'The collection · Things I Got to Keep';
    reader.innerHTML = `<section class="paper ending"><h2 tabindex="-1">You’ve seen all three cards</h2>
      <div class="controls"><button class="primary" data-action="restart">${icon('turn')} Read them again</button>
      <a href="/leave-a-card">Write your own</a></div></section>`;
  }
  if (focusHeading) reader.querySelector('h2').focus();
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
    navigate(next ? '/keeps/' + next.slug : '/collection');
  } else if (action === 'restart') {
    seen.clear();
    navigate('/');
  } else if (action === 'return') {
    if (history.state?.from) history.back();
    else navigate('/');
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
