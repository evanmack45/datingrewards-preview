// Hand-drawn line marks for the text-only cards: one green stroke, drawn in the same 120×40 box and weight as the
// waveform and the pencil. Each draws the plainest object in its card. Paths written by hand, no icon set.
const draw = paths => '<svg class="wave mark" aria-hidden="true" viewBox="0 0 120 40" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">' +
  paths.map(d => `<path d="${d}"/>`).join('') + '</svg>';

export const markPaths = {
  // A bowl beside the board, a curl of peel going in.
  'the-scrap-bowl': ['M33 18h54', 'M36 18c3 17 45 17 48 0', 'M53 34h14', 'M55 12c2-6 11-7 13-1'],
  // A lettuce leaf lying on a flat towel.
  'dry-the-leaves': ['M28 34h64l-8-20H36z', 'M46 28c4-9 17-12 26-9-3 8-15 13-26 9z', 'M46 28l22-8'],
  // A headstock with two pegs, and the wah-wah of the beat.
  'kill-the-beats': ['M20 20h50M20 27h50', 'M70 15h22l6 8-6 8H70z', 'M80 15V8M90 15V8', 'M24 11q4-5 8 0t8 0t8 0'],
  // A strip of tape on a mic stand, one word on it.
  'the-first-word-tape': ['M60 4v32', 'M48 36h24', 'M42 15h36v9H42z', 'M47 19.5h12'],
  // Three strings and a cloth sliding along them.
  'wipe-the-strings': ['M14 13h92M14 20h92M14 27h92', 'M50 6c6 2 12-2 18 0v28c-6-2-12 2-18 0z', 'M78 35h16l-4-3'],
  // A small card with an address and a little house.
  'the-address-card': ['M32 7h56v26H32z', 'M39 21h22M39 27h28', 'M70 17l6-5 6 5v6H70z'],
  // Three rolled bundles, stacked like firewood.
  'one-day-bundles': ['M42 28a8 8 0 1 0 16 0a8 8 0 1 0-16 0', 'M62 28a8 8 0 1 0 16 0a8 8 0 1 0-16 0', 'M52 13a8 8 0 1 0 16 0a8 8 0 1 0-16 0', 'M50 28a3 3 0 1 1 3 3M70 28a3 3 0 1 1 3 3M60 13a3 3 0 1 1 3 3'],
  // A name tag with a scribbled name.
  'repeat-the-name': ['M34 8h52v25H34z', 'M34 16h52', 'M42 26c3-5 5 5 8 0s5 5 8 0 5 5 8 0 5 5 8 0'],
  // A page whose last line is said out loud.
  'the-last-sentence-out-loud': ['M34 5h30v31H34z', 'M40 12h18M40 18h18M40 24h18M40 30h10', 'M72 16q4 5 0 10M79 11q8 10 0 20'],
  // A line of writing with one word underlined twice.
  'underline-the-verbs': ['M22 15h18M46 15h20M72 15h26', 'M22 29h30M58 29h40', 'M45 21h22', 'M47 25h18'],
  // A dish towel hanging open on a rail.
  'the-unfolded-towel': ['M30 8h60', 'M38 8v26h44V8', 'M38 27h44', 'M44 34v3M52 34v3M60 34v3M68 34v3M76 34v3'],
  // A glass, then a plate, then a pan.
  'grease-last': ['M24 9h12l-2 23h-8z', 'M48 27c0-5 26-5 26 0s-26 5-26 0z', 'M82 22h20v5c0 5-20 5-20 0z', 'M102 24h12'],
  // A counter, wiped clear.
  'one-clear-counter': ['M18 22h84', 'M24 22v14M96 22v14', 'M24 30h72', 'M42 14c10-5 26-5 36 0'],
  // A cupped palm with two coins in it.
  'count-it-in-the-palm': ['M30 22c2 14 58 14 60 0', 'M90 22l9-7', 'M44 19a7 3.5 0 1 0 14 0a7 3.5 0 1 0-14 0', 'M60 15a7 3.5 0 1 0 14 0a7 3.5 0 1 0-14 0'],
  // An envelope with the amount circled in the corner.
  'the-marked-envelope': ['M30 7h60v27H30z', 'M30 7l30 17 30-17', 'M74 28a5 4 0 1 0 10 0a5 4 0 1 0-10 0'],
  // A paper receipt held by a binder clip.
  'the-weeks-clip': ['M44 15h32v19l-4 3-4-3-4 3-4-3-4 3-4-3-4 3-4-3z', 'M50 10h20v7H50z', 'M52 10l4-7h8l4 7', 'M50 24h20M50 30h14'],
  // A pointing hand pressing one finger into the mix of a pot: pad and nail at the tip, the other fingers curled above.
  'the-finger-test': ['M34 29h22M67 29h19', 'M37 29l4 8h40l4-8', 'M57 13v18a4.5 4.5 0 0 0 9 0V19', 'M57 13c0-6 4-9 9-9h11c4 0 6 2 6 4.5S81 13 77 13h-3', 'M74 13c4 0 6 1.5 6 3.5S78 20 74 20h-8', 'M59.5 24.5c0 2.5 1 3.5 2.5 3.5s2.5-1 2.5-3.5', 'M43 28c-1-4 1-7 5-8 1 4-1 7-5 8z'],
  // A broad leaf, and the cloth's wipe beside it.
  'dust-the-leaves': ['M26 31C36 9 66 6 82 10c-6 18-36 27-56 21z', 'M26 31L78 12', 'M88 21q7 3 14 0M90 28q7 3 14 0'],
  // The back of the car ahead, its tyres on the road.
  'see-the-rear-tires': ['M30 27V18l9-8h42l9 8v9z', 'M41 16h38', 'M36 27v6h10v-6M74 27v6h10v-6', 'M16 36h88'],
  // A car seen from above, with a loop walked round it.
  'the-walk-around': ['M53 11h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H53a2 2 0 0 1-2-2V13a2 2 0 0 1 2-2z', 'M54 16h12', 'M86 20A26 15 0 1 1 79.9 10.4', 'M77.3 3.7l2.6 6.7-7.2-.1']
};

export const marks = Object.fromEntries(Object.entries(markPaths).map(([slug, paths]) => [slug, draw(paths)]));
