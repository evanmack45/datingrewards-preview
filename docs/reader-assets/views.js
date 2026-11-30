import { demonstration, textMark } from './demonstrations.js';
import { marks } from './marks.js';

// Markup shared by the server render (site.ts) and the browser reader (app.js).
export const escape = value => String(value).replace(/[&<>"']/g, ch => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[ch]);

/**
 * Site note: one quiet line below the main content. Every card is an example until real ones arrive
 * (regulars review 11/29: one small line, not a badge on every card).
 */
export const siteNote = 'Every card here so far is an example we wrote. Real ones go up with the teller’s permission.';
/** The quiet line in an example card's own footer, so a shared link still says what it is. */
export const exampleLine = 'Example card, written by us to show the idea.';
export const siteNoteHtml = `<p class="site-note">${siteNote}</p>`;

const wave = '<svg class="wave" aria-hidden="true" viewBox="0 0 120 40" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round">' +
  [6, 16, 26, 10, 30, 18, 8, 22, 12, 4, 4, 4].map((h, i) => `<path d="M${6 + i * 10} ${20 - h / 2}v${h}"/>`).join('') + '</svg>';

function tileArt(card) {
  if (card.image) return `<img src="/media/${escape(card.image)}" alt="" loading="lazy" decoding="async">`;
  if (card.media === 'audio') return wave;
  if (marks[card.slug]) return marks[card.slug];
  return `<span class="tile-text">${textMark}</span>`;
}

// Real cards show where they came from in the footer. Example cards say so under More keeps instead, below the first
// screen (Shears' cut 11/30: the sticky footer holds only the buttons).
const sourceText = card => card.label !== 'Example' ? card.source : card.source === card.label ? '' : card.source;
const tileSource = card => card.source === card.label ? '' : card.source;

/** Steps on the back: "Set the bowl. Put an empty bowl…" reads as a bold first sentence, then the rest. */
function steps(card) {
  if (!card.steps?.length) return '';
  return `<ol class="steps">${card.steps.map(step => {
    const [, lead, rest] = step.match(/^(.+?[.!?])\s+(.*)$/) || [, '', step];
    return `<li>${lead ? `<b>${escape(lead)}</b> ` : ''}${escape(rest)}</li>`;
  }).join('')}</ol>`;
}

/** One small paper card that links to a keep. */
export function tile(card) {
  return `<li><a class="tile" href="/keeps/${escape(card.slug)}"><span class="tile-art">${tileArt(card)}</span>
    <span class="tile-meta"><span class="context">${escape(card.context)}</span></span>
    <h3>${escape(card.title)}</h3>
    ${tileSource(card) ? `<span class="tile-source">${escape(tileSource(card))}</span>` : ''}</a></li>`;
}

/** The whole collection as a grid of small cards. */
export function collection(cards, heading = 'The collection', actions = '') {
  return `<section class="collection" aria-labelledby="collection-title">
    <h2 id="collection-title" tabindex="-1">${escape(heading)}</h2>
    <ul class="tiles">${cards.map(tile).join('')}</ul>${actions}</section>`;
}

const icons = {
  turn: '<path d="M4 7h10a4 4 0 0 1 0 8H9m-1-4-4-4 4-4"/>',
  send: '<path d="M12 13V3m-4 4 4-4 4 4M6 11v8h12v-8"/>',
  next: '<path d="M3 12h16m-6-6 6 6-6 6"/>'
};
export function icon(name) {
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + icons[name] + '</svg>';
}

/**
 * One keep as a turnable card. The server writes this into #reader and the
 * reader redraws the same markup, so crawlers and no-JS readers get real HTML.
 */
export function cardArticle(card, { share = false, seen = '' } = {}) {
  return `<article class="paper${!card.media || card.media === 'text' ? ' text-card' : ''}" aria-labelledby="card-title">
    <div class="card-content">
      <div class="card-top"><span class="card-meta"><span class="context">${escape(card.context)}</span></span><span class="face-label">Front</span></div>
      <h2 id="card-title" tabindex="-1">${escape(card.title)}</h2>
      <div class="faces">
        <div class="front" id="card-front"><p class="intro">${escape(card.intro)}</p>${demonstration(card)}</div>
        <div class="reverse concealed${card.steps?.length ? ' has-steps' : ''}" id="card-back">${steps(card)}<blockquote>“${escape(card.reverse)}”</blockquote></div>
      </div>
    </div>
    <div class="card-foot"><div class="controls">
      <a class="primary nojs-turn" href="#card-back">${icon('turn')}<span>Turn card over</span></a>
      <a class="primary nojs-front" href="#card-front">${icon('turn')}<span>Show front</span></a>
      <button class="primary" data-action="turn">${icon('turn')}<span>Turn card over</span></button>
      <button data-action="${share ? 'share' : 'copy-link'}">${icon('send')} <span>${share ? 'Share card' : 'Copy link'}</span></button>
      <button data-action="next">Another card ${icon('next')}</button>
    </div>
    <p class="share-status" role="status"></p>
    <footer><span>${escape(sourceText(card))}</span><span class="index">${escape(seen)}</span></footer></div>
    </article>`;
}

const pencil = '<svg class="wave" aria-hidden="true" viewBox="0 0 120 40" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M38 30l34-22 8 8-34 22H38z"/><path d="M66 12l8 8"/><path d="M30 34h60" stroke-width="2"/></svg>';

/** "More keeps": the other cards plus a way to write your own, shown under a card. */
export function moreKeeps(cards, current, count = 2, seen = new Set()) {
  // The next two cards after this one (plus Write your own makes a row of three), wrapping around, so a long collection still shows a short strip.
  // Cards the reader has not seen this visit come first; seen ones only fill in when everything else is read.
  const start = cards.findIndex(card => card.slug === current.slug);
  const order = cards.slice(start + 1).concat(cards.slice(0, Math.max(start, 0)));
  const others = order.filter(card => !seen.has(card.slug)).concat(order.filter(card => seen.has(card.slug))).slice(0, count);
  return `<section class="more" aria-label="More keeps"><h2>More keeps</h2>
    <ul class="tiles">${others.map(tile).join('')}
    <li class="write-tile"><a class="tile" href="/leave-a-card"><span class="tile-art">${pencil}</span>
    <span class="context">Your turn</span><h3>Write your own</h3></a></li></ul>
    ${allCardsLink(cards)}${current.label === 'Example' ? `<p class="site-note example-line">${exampleLine}</p>` : ''}${siteNoteHtml}</section>`;
}

/** The plain link to the full list, under More keeps on every card page. */
export const allCardsLink = cards => `<p class="all-link"><a href="/collection">See all ${cards.length} cards</a></p>`;

/** Any address that is not a keep: say so, and show every card so the reader still lands somewhere. */
export function notFound(cards) {
  return collection(cards, 'That card isn’t here', '<div class="controls"><a href="/">Back to the first card</a></div>');
}

export const prompts = ['What do you still do because somebody you dated showed you how?', 'When did you last catch yourself doing it?'];


/**
 * The give-a-card form, used only when a submit endpoint is configured.
 * The first screen holds only the two questions and their boxes (Shears' cut, 11/29). The review line, credit and consent
 * sit together just above Send, below the fold.
 */
export function giveCardForm() {
  return `<form class="paper prompt give" novalidate>
    <h2 tabindex="-1">Write your own</h2>
    <label for="habit">${prompts[0]}</label>
    <textarea id="habit" name="habit" rows="8" minlength="10" maxlength="1000" required autocomplete="off"></textarea>
    <label for="moment">${prompts[1]}</label>
    <textarea id="moment" name="moment" rows="8" maxlength="1000" autocomplete="off"></textarea>
    <div class="before-send">
    <p class="notice">We read every card before it goes up. Leave names out of what you send us. Your own copy can say anything.</p>
    <fieldset class="credit"><legend>Credit me as</legend>
      <label class="choice"><input type="radio" name="credit" value="anonymous" checked> Anonymous</label>
      <label class="choice"><input type="radio" name="credit" value="initials"> Initials</label>
      <input id="initials" name="initials" maxlength="4" autocomplete="off" aria-label="Your initials, up to 4 letters" placeholder="J.R." disabled>
    </fieldset>
    <label class="choice consent"><input type="checkbox" id="consent" name="consent" required aria-describedby="consent-error"> You can publish this, lightly edited.</label>
    <p class="field-error" id="consent-error" aria-live="polite"></p>
    </div>
    <div class="hp" aria-hidden="true"><label for="website">Leave this empty</label><input id="website" name="website" tabindex="-1" autocomplete="off"></div>
    <div class="prompt-actions"><button class="primary" type="submit">Send for review</button>
      <button class="primary" type="button" data-action="copy-words" disabled>Copy my words</button></div>
    <p class="copy-status" role="status"></p>
    <p class="draft-note">Your draft stays on this device until you send it.</p></form>`;
}

export function giveCardThanks() {
  return `<section class="paper prompt"><h2 tabindex="-1">Thanks</h2>
    <p class="notice">Your card is in the review queue. Nothing goes up until we have read it.</p>
    <div class="prompt-actions"><a class="button-link" href="/">Back to the cards</a></div></section>`;
}
