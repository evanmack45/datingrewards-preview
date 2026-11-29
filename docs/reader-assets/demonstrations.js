// A small drawn mark for cards told in words only (media "text" or none).
export const textMark = '<svg class="mark" aria-hidden="true" viewBox="0 0 120 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M8 12h36M76 12h36"/><path d="M60 3v18M52 6.5l16 11M68 6.5l-16 11"/></svg>';

import { marks } from './marks.js';

export const playIcon = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';
export const pauseIcon = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M8 5v14M16 5v14"/></svg>';

export function demonstration(card) {
  if (!card.media || card.media === 'text') return `<div class="textmark">${marks[card.slug] ?? textMark}</div>`;
  if (card.slug === 'pistachio') return `<div class="stills">
    <figure><img src="/media/pistachio-0.webp" alt="Slide the thin edge of an empty half shell into the split of the pistachio.">
      <figcaption><b>Slip it in.</b></figcaption></figure>
    <figure><img src="/media/pistachio-1.webp" alt="Twist the half shell a quarter turn: it stands upright in the wider opening, showing the green kernel.">
      <figcaption><b>Give it a turn.</b></figcaption></figure>
    </div>`;
  if (card.slug === 'seat-sketch') return `<figure class="ticket"><img src="/media/seat-sketch.webp" alt="Six crooked pencil lines outline a stage and curtains on the back of a small ticket."></figure>`;
  // With JavaScript a plain play/pause button stands in for the browser's grey player (which looks half played before you
  // press play). Without JavaScript the native player shows instead, so the sound still plays.
  return `<div class="recording"><audio aria-label="A spoken line followed by ten seconds of room sound" controls preload="none" src="/media/room.mp3"></audio>
    <button type="button" class="play" data-action="play" aria-label="Play the recording, 11 seconds">${playIcon}<span class="play-label">Play</span><span class="play-time">0:11</span></button>
    <p>One spoken line, then ten seconds of the room. The fan hums.</p></div>`;
}
