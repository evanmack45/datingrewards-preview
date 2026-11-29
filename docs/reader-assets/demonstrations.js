export function demonstration(card) {
  if (card.slug === 'pistachio') return `<div class="stills">
    <figure><img src="/media/pistachio-0.webp" alt="Slide the thin edge of an empty half shell into the split of the pistachio.">
      <figcaption><b>Slip it in.</b></figcaption></figure>
    <figure><img src="/media/pistachio-1.webp" alt="Twist the half shell a quarter turn: it stands upright in the wider opening, showing the green kernel.">
      <figcaption><b>Give it a turn.</b></figcaption></figure>
    </div>`;
  if (card.slug === 'seat-sketch') return `<figure class="ticket"><img src="/media/seat-sketch.webp" alt="Six crooked pencil lines outline a stage and curtains on the back of a small ticket."></figure>`;
  return `<div class="recording"><audio aria-label="A spoken line followed by ten seconds of room sound" controls preload="metadata" src="/media/room.mp3"></audio>
    <p>Then the fan hums.</p></div>`;
}
