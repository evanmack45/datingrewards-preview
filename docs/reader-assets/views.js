import { demonstration } from './demonstrations.js';

// Markup shared by the server render (site.ts) and the browser reader (app.js).
export const escape = value => String(value).replace(/[&<>"']/g, ch => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[ch]);

/** Site note (Dash ruling 11/29 9:22 AM CT, Flare's sentence as written). Quiet, below the main content. */
export const siteNote = 'Cards marked Example were written by us to show the idea. Real keeps are shared with permission.';
export const siteNoteHtml = `<p class="site-note">${siteNote}</p>`;

const wave = '<svg class="wave" aria-hidden="true" viewBox="0 0 120 40" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round">' +
  [6, 16, 26, 10, 30, 18, 8, 22, 12, 4, 4, 4].map((h, i) => `<path d="M${6 + i * 10} ${20 - h / 2}v${h}"/>`).join('') + '</svg>';

function tileArt(card) {
  if (card.image) return `<img src="/media/${escape(card.image)}" alt="" loading="lazy" decoding="async">`;
  return wave;
}

/** One small paper card that links to a keep. */
export function tile(card) {
  return `<li><a class="tile" href="/keeps/${escape(card.slug)}"><span class="tile-art">${tileArt(card)}</span>
    <span class="context">${escape(card.context)}</span>
    <h3>${escape(card.title)}</h3>
    <span class="tile-source">${escape(card.source)}</span></a></li>`;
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
  return `<article class="paper" aria-labelledby="card-title">
    <div class="card-content">
      <div class="card-top"><span class="context">${escape(card.context)}</span><span class="face-label">Front</span></div>
      <h2 id="card-title" tabindex="-1">${escape(card.title)}</h2>
      <div class="faces">
        <div class="front"><p class="intro">${escape(card.intro)}</p>${demonstration(card)}</div>
        <div class="reverse concealed" aria-hidden="true"><blockquote>“${escape(card.reverse)}”</blockquote></div>
      </div>
    </div>
    <div class="controls">
      <button class="primary" data-action="turn">${icon('turn')}<span>Turn card over</span></button>
      <button data-action="${share ? 'share' : 'copy-link'}">${icon('send')} <span>${share ? 'Share card' : 'Copy link'}</span></button>
      <button data-action="next">Another card ${icon('next')}</button>
    </div>
    <footer><span>${escape(card.source)}</span><span class="index">${escape(seen)}</span></footer>
    </article>`;
}

const pencil = '<svg class="wave" aria-hidden="true" viewBox="0 0 120 40" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M38 30l34-22 8 8-34 22H38z"/><path d="M66 12l8 8"/><path d="M30 34h60" stroke-width="2"/></svg>';

/** "More keeps": the other cards plus a way to write your own, shown under a card. */
export function moreKeeps(cards, current) {
  const others = cards.filter(card => card.slug !== current.slug);
  return `<section class="more" aria-label="More keeps"><h2>More keeps</h2>
    <ul class="tiles">${others.map(tile).join('')}
    <li class="write-tile"><a class="tile" href="/leave-a-card"><span class="tile-art">${pencil}</span>
    <span class="context">Your turn</span><h3>Write your own</h3></a></li></ul>${siteNoteHtml}</section>`;
}
