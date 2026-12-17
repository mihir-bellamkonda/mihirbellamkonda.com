/**
 * The opening paragraph, in pieces.
 *
 * It is data rather than markup because every word of it has to be a box of
 * its own: left open, the page lets its words go one at a time until only the
 * name is standing (`falling-bio.js`). The spaces inside the pieces decide
 * where one word ends and the next begins. A non-breaking space holds two
 * words together, so "Oxford Poetry," leaves as one piece, the way it already
 * wraps as one.
 *
 * `hold` marks the words that hang on longest. A link is a piece with an
 * `href`; the email link is `mail`, because its address is only assembled
 * when a reader reaches for it.
 */
export const BIO = [
  { text: 'Mihir Bellamkonda is a poet', hold: true },
  " based in New\u00a0York. They were a finalist for Black Lawrence Press's St.\u00a0Lawrence Book Award, and their work appears in Oxford\u00a0Poetry, Nashville\u00a0Review, The\u00a0Offing, Variant\u00a0Literature, and elsewhere. They can be found on ",
  { text: 'Twitter', href: 'https://x.com/MihirWords' },
  ' and ',
  { text: 'Instagram', href: 'https://www.instagram.com/mihirwords/' },
  ' as @MihirWords, or reached by ',
  { text: 'email', mail: true },
  '.',
  // The closing sentence.
  ' All of this is true.'
];
