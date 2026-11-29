export function demonstration(card) {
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
