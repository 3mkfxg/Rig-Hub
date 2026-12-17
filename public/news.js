// The Reply link, the pop-up message and the thank-you notes. The messages themselves are in updates.js.
// Each visitor sees the newest message once, in a pop-up.
import { UPDATES } from './updates.js';
export { UPDATES };
export const INSTAGRAM = 'https://www.instagram.com/rig_hub_3mk_f_x_g/'; // where the Reply button goes

/** The pop-up message: always the newest one. */
export const NEWS = UPDATES.at(-1);

// The heart beside the name shows one of these at random when ads are allowed. The Arabic is in ar.js.
export const THANKS = [
  'Thank you so much for helping! Every ad you see keeps Rig Hub free for everyone. You\'re awesome. 🤎',
  'You just made 3MK F X G\'s day. Thank you for keeping Rig Hub alive! 🤎',
  'Thanks a lot! People like you are the reason Rig Hub can stay free. 🤎',
  'Thank you! Your support means more than you know. Happy building! 🤎',
  'You\'re a legend. Thanks for allowing ads and helping Rig Hub grow! 🤎',
  'Big thanks from Rig Hub! May your prices be low and your frames be high. 🤎',
  'Thank you for being kind to a small, free website. It really helps a lot! 🤎',
  'Thanks for the support! Hope you find exactly what you\'re looking for today. 🤎',
];
