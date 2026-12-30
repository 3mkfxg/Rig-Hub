// Rig AI: how well a processor and a graphics card fit together, the frames to expect, the power supply to buy, and what to swap.
// Everything is worked out here in the visitor's browser. No numbers are copied from review sites: a part's score comes from the
// maker's public specs through Rig Hub's own formula. The "tune" numbers and the GAMES table are Rig Hub's own rough settings, not
// measurements, so every result is an estimate and is shown as a range.

// ------------------------------------------------------------ graphics cards
// name: [cores, boost MHz, memory GB/s, watts, smallest power supply the maker suggests, video memory in GB (one or more versions)]
const GPU_FAMILIES = [
  { tune: 1.00, list: { 'RTX 5050': [2560, 2572, 320, 130, 550, 8], 'RTX 5060': [3840, 2497, 448, 145, 550, 8], 'RTX 5060 Ti': [4608, 2572, 448, 180, 600, 8, 16], 'RTX 5070': [6144, 2512, 672, 250, 650, 12], 'RTX 5070 Ti': [8960, 2452, 896, 300, 750, 16], 'RTX 5080': [10752, 2617, 960, 360, 850, 16], 'RTX 5090': [21760, 2407, 1792, 575, 1000, 32] } },
  { tune: 1.03, list: { 'RTX 4060': [3072, 2460, 272, 115, 550, 8], 'RTX 4060 Ti': [4352, 2535, 288, 160, 550, 8, 16], 'RTX 4070': [5888, 2475, 504, 200, 650, 12], 'RTX 4070 Super': [7168, 2475, 504, 220, 650, 12], 'RTX 4070 Ti': [7680, 2610, 504, 285, 700, 12], 'RTX 4070 Ti Super': [8448, 2610, 672, 285, 700, 16], 'RTX 4080': [9728, 2505, 717, 320, 750, 16], 'RTX 4080 Super': [10240, 2550, 736, 320, 750, 16], 'RTX 4090': [16384, 2520, 1008, 450, 850, 24] } },
  { tune: 0.94, list: { 'RTX 3050': [2560, 1777, 224, 130, 550, 8], 'RTX 3060': [3584, 1777, 360, 170, 550, 12], 'RTX 3060 Ti': [4864, 1665, 448, 200, 600, 8], 'RTX 3070': [5888, 1725, 448, 220, 650, 8], 'RTX 3070 Ti': [6144, 1770, 608, 290, 750, 8], 'RTX 3080': [8704, 1710, 760, 320, 750, 10], 'RTX 3080 Ti': [10240, 1665, 912, 350, 750, 12], 'RTX 3090': [10496, 1695, 936, 350, 750, 24] } },
  { tune: 1.13, list: { 'RTX 2060': [1920, 1680, 336, 160, 500, 6], 'RTX 2070': [2304, 1620, 448, 175, 550, 8], 'RTX 2080': [2944, 1710, 448, 215, 650, 8], 'RTX 2080 Ti': [4352, 1545, 616, 250, 650, 11] } },
  { tune: 1.03, list: { 'GTX 1650': [896, 1665, 128, 75, 300, 4], 'GTX 1650 Super': [1280, 1725, 192, 100, 350, 4], 'GTX 1660': [1408, 1785, 192, 120, 450, 6], 'GTX 1660 Super': [1408, 1785, 336, 125, 450, 6], 'GTX 1660 Ti': [1536, 1770, 288, 120, 450, 6] } },
  { tune: 0.90, list: { 'GTX 1050 Ti': [768, 1392, 112, 75, 300, 4], 'GTX 1060': [1280, 1708, 192, 120, 400, 6], 'GTX 1070': [1920, 1683, 256, 150, 500, 8], 'GTX 1080': [2560, 1733, 320, 180, 500, 8], 'GTX 1080 Ti': [3584, 1582, 484, 250, 600, 11] } },
  { tune: 1.55, list: { 'RX 9060 XT': [2048, 3130, 320, 160, 450, 8, 16], 'RX 9070 GRE': [3072, 2790, 432, 220, 650, 12], 'RX 9070': [3584, 2520, 645, 220, 650, 16], 'RX 9070 XT': [4096, 2970, 645, 304, 750, 16] } },
  { tune: 1.35, list: { 'RX 7600': [2048, 2655, 288, 165, 550, 8], 'RX 7600 XT': [2048, 2755, 288, 190, 600, 16], 'RX 7700 XT': [3456, 2544, 432, 245, 700, 12], 'RX 7800 XT': [3840, 2430, 624, 263, 700, 16], 'RX 7900 GRE': [5120, 2245, 576, 260, 700, 16], 'RX 7900 XT': [5376, 2400, 800, 315, 750, 20], 'RX 7900 XTX': [6144, 2500, 960, 355, 800, 24] } },
  { tune: 1.22, list: { 'RX 6500 XT': [1024, 2815, 144, 107, 400, 4], 'RX 6600': [1792, 2491, 224, 132, 450, 8], 'RX 6600 XT': [2048, 2589, 256, 160, 500, 8], 'RX 6650 XT': [2048, 2635, 280, 180, 500, 8], 'RX 6700 XT': [2560, 2581, 384, 230, 650, 12], 'RX 6750 XT': [2560, 2600, 432, 250, 650, 12], 'RX 6800': [3840, 2105, 512, 250, 650, 16], 'RX 6800 XT': [4608, 2250, 512, 300, 750, 16], 'RX 6900 XT': [5120, 2250, 512, 300, 850, 16], 'RX 6950 XT': [5120, 2310, 576, 335, 850, 16] } },
  { tune: 0.68, list: { 'RX 570': [2048, 1244, 224, 150, 450, 4, 8], 'RX 580': [2304, 1340, 256, 185, 500, 8, 4] } },
  // the same names with a smaller or bigger chip
  { tune: 0.94, list: { 'RTX 3050': [2304, 1470, 168, 70, 300, 6], 'RTX 3060': [3584, 1777, 240, 170, 550, 8], 'RTX 3080': [8960, 1710, 912, 350, 750, 12] } },
  { tune: 0.90, list: { 'GTX 1060': [1152, 1708, 192, 120, 400, 3] } },
];
const power = ([cores, mhz, memory]) => (cores * mhz / 9588480) ** 0.68 * (memory / 448) ** 0.08; // more cores never give the full extra speed
/** Score 100 = RTX 5060. Every card carries its video memory in its name: "RTX 5060 Ti 16GB". */
export const GPUS = Object.fromEntries(GPU_FAMILIES.flatMap(f => Object.entries(f.list).flatMap(([model, s]) => s.slice(5).map(gb => [`${model} ${gb}GB`, { name: `${model} ${gb}GB`, model, vram: gb, score: 100 * f.tune * power(s), watts: s[3], psu: s[4] }]))));
/** The full name of a card. Without its memory (an older link, or a shop that does not say) it is the first version. */
export const cardName = (model, vram) => Object.hasOwn(GPUS, `${model} ${vram}`) ? `${model} ${vram}` : Object.hasOwn(GPUS, model || '') ? model : vram ? undefined : Object.keys(GPUS).find(n => GPUS[n].model === model);

// ------------------------------------------------------------ processors
// name: [boost GHz, big cores, threads, L3 cache MB, most watts it draws]
const CPU_FAMILIES = [
  { tune: 1.130, socket: 'AM5', ram: ['DDR5'], list: { 'Ryzen 5 9600X': [5.4, 6, 12, 32, 88], 'Ryzen 7 9700X': [5.5, 8, 16, 32, 88], 'Ryzen 9 9900X': [5.6, 12, 24, 32, 162], 'Ryzen 9 9950X': [5.7, 16, 32, 32, 200], 'Ryzen 7 9800X3D': [5.2, 8, 16, 96, 162], 'Ryzen 7 9850X3D': [5.6, 8, 16, 96, 162], 'Ryzen 9 9900X3D': [5.5, 12, 24, 96, 162], 'Ryzen 9 9950X3D': [5.7, 16, 32, 96, 230] } },
  { tune: 1.080, socket: 'AM5', ram: ['DDR5'], list: { 'Ryzen 5 7500F': [5.0, 6, 12, 32, 88], 'Ryzen 5 7600': [5.1, 6, 12, 32, 88], 'Ryzen 5 7600X': [5.3, 6, 12, 32, 142], 'Ryzen 7 7700': [5.3, 8, 16, 32, 88], 'Ryzen 7 7700X': [5.4, 8, 16, 32, 142], 'Ryzen 9 7900X': [5.6, 12, 24, 32, 230], 'Ryzen 9 7950X': [5.7, 16, 32, 32, 230], 'Ryzen 5 7500X3D': [4.5, 6, 12, 96, 88], 'Ryzen 5 7600X3D': [4.7, 6, 12, 96, 88], 'Ryzen 7 7800X3D': [5.0, 8, 16, 96, 120], 'Ryzen 9 7950X3D': [5.4, 16, 32, 96, 162], 'Ryzen 5 8400F': [4.7, 6, 12, 16, 88], 'Ryzen 5 8500G': [5.0, 6, 12, 16, 88], 'Ryzen 7 8700F': [5.0, 8, 16, 16, 88], 'Ryzen 7 8700G': [5.1, 8, 16, 16, 88] } },
  { tune: 1.000, socket: 'AM4', ram: ['DDR4'], list: { 'Ryzen 5 5500': [4.2, 6, 12, 16, 88], 'Ryzen 5 5600': [4.4, 6, 12, 32, 88], 'Ryzen 5 5600X': [4.6, 6, 12, 32, 88], 'Ryzen 5 5600G': [4.4, 6, 12, 16, 88], 'Ryzen 7 5700G': [4.6, 8, 16, 16, 88], 'Ryzen 7 5700X': [4.6, 8, 16, 32, 88], 'Ryzen 7 5800X': [4.7, 8, 16, 32, 142], 'Ryzen 9 5900X': [4.8, 12, 24, 32, 142], 'Ryzen 9 5950X': [4.9, 16, 32, 32, 142], 'Ryzen 5 5500X3D': [4.0, 6, 12, 96, 142], 'Ryzen 5 5600X3D': [4.4, 6, 12, 96, 142], 'Ryzen 7 5700X3D': [4.1, 8, 16, 96, 142], 'Ryzen 7 5800X3D': [4.5, 8, 16, 96, 142] } },
  { tune: 0.880, socket: 'AM4', ram: ['DDR4'], list: { 'Ryzen 3 3100': [3.9, 4, 8, 16, 88], 'Ryzen 5 3500': [4.1, 6, 6, 16, 88], 'Ryzen 5 3500X': [4.1, 6, 6, 32, 88], 'Ryzen 5 3600': [4.2, 6, 12, 32, 88], 'Ryzen 5 3600X': [4.4, 6, 12, 32, 128], 'Ryzen 7 3700X': [4.4, 8, 16, 32, 88], 'Ryzen 7 3800X': [4.5, 8, 16, 32, 142], 'Ryzen 3 4300G': [4.0, 4, 8, 4, 88] } },
  { tune: 0.860, socket: 'AM4', ram: ['DDR4'], list: { 'Ryzen 5 1600': [3.6, 6, 12, 16, 88], 'Ryzen 5 2600': [3.9, 6, 12, 16, 88], 'Ryzen 7 2700X': [4.3, 8, 16, 16, 142] } },
  { tune: 1.090, socket: 'LGA 1851', ram: ['DDR5'], list: { 'Core Ultra 5 225': [4.9, 6, 10, 20, 121], 'Core Ultra 5 245K': [5.2, 6, 14, 24, 159], 'Core Ultra 5 250K': [5.3, 6, 18, 30, 159], 'Core Ultra 7 265': [5.3, 8, 20, 30, 182], 'Core Ultra 7 265K': [5.5, 8, 20, 30, 250], 'Core Ultra 7 270K': [5.5, 8, 24, 36, 250], 'Core Ultra 9 285K': [5.7, 8, 24, 36, 250] } },
  { tune: 1.110, socket: 'LGA 1700', ram: ['DDR4', 'DDR5'], list: { 'Core i5 13600K': [5.1, 6, 20, 24, 181], 'Core i7 13700': [5.2, 8, 24, 30, 219], 'Core i7 13700K': [5.4, 8, 24, 30, 253], 'Core i9 13900K': [5.8, 8, 32, 36, 253], 'Core i5 14600K': [5.3, 6, 20, 24, 181], 'Core i7 14700': [5.4, 8, 28, 33, 219], 'Core i7 14700K': [5.6, 8, 28, 33, 253], 'Core i9 14900K': [6.0, 8, 32, 36, 253] } },
  { tune: 1.070, socket: 'LGA 1700', ram: ['DDR4', 'DDR5'], list: { 'Core i3 12100': [4.3, 4, 8, 12, 89], 'Core i5 12400': [4.4, 6, 12, 18, 117], 'Core i5 12500': [4.6, 6, 12, 18, 117], 'Core i5 12600K': [4.9, 6, 16, 20, 150], 'Core i7 12700': [4.9, 8, 20, 25, 180], 'Core i7 12700K': [5.0, 8, 20, 25, 190], 'Core i9 12900K': [5.2, 8, 24, 30, 241], 'Core i3 13100': [4.5, 4, 8, 12, 89], 'Core i5 13400': [4.6, 6, 16, 20, 148], 'Core i3 14100': [4.7, 4, 8, 12, 110], 'Core i5 14400': [4.7, 6, 16, 20, 148] } },
  { tune: 0.960, socket: 'LGA 1200', ram: ['DDR4'], list: { 'Core i5 11400': [4.4, 6, 12, 12, 154], 'Core i7 11700K': [5.0, 8, 16, 16, 251] } },
  { tune: 0.870, socket: 'LGA 1200', ram: ['DDR4'], list: { 'Core i3 10100': [4.3, 4, 8, 6, 90], 'Core i5 10400': [4.3, 6, 12, 12, 134], 'Core i5 10600K': [4.8, 6, 12, 12, 182], 'Core i7 10700': [4.8, 8, 16, 16, 224], 'Core i7 10700K': [5.1, 8, 16, 16, 229], 'Core i9 10900': [5.2, 10, 20, 20, 224] } },
  { tune: 0.870, socket: 'LGA 1151', ram: ['DDR4'], list: { 'Core i7 7700': [4.2, 4, 8, 8, 81], 'Core i5 8500': [4.1, 6, 6, 9, 95], 'Core i7 8700': [4.6, 6, 12, 12, 120], 'Core i3 9100': [4.2, 4, 4, 6, 85], 'Core i5 9400': [4.1, 6, 6, 9, 95], 'Core i5 9600K': [4.6, 6, 6, 9, 119], 'Core i7 9700': [4.7, 8, 8, 12, 120], 'Core i7 9700K': [4.9, 8, 8, 12, 150], 'Core i9 9900K': [5.0, 8, 16, 16, 160] } },
];
const pace = ([ghz, cores, threads, cache]) => (ghz / 4.6) ** 0.7 * (cache / 32) ** 0.2 * (cores < 6 ? (threads > cores ? 0.89 : 0.78) : cores < 8 ? (threads > cores ? 1 : 0.92) : 1.04);
/** Score 100 = Ryzen 5 5600X. */
export const CPUS = Object.fromEntries(CPU_FAMILIES.flatMap(f => Object.entries(f.list).map(([name, s]) => [name, { name, score: 100 * f.tune * pace(s), watts: s[4], socket: f.socket, ram: f.ram }])));

/** The name used above for what a shop sells, from its specs. "14600KF" is a "14600K" without a built-in screen output. Undefined when it is not known. */
export function partName(cat, sp = {}) {
  if (cat === 'gpu') return cardName(sp.gpu, sp.vram);
  if (cat !== 'cpu' || !sp.cpu || !sp.cpuModel) return undefined;
  return [`${sp.cpu} ${sp.cpuModel}`, `${sp.cpu} ${sp.cpuModel}`.replace(/F$/, '')].find(n => Object.hasOwn(CPUS, n));
}

// ------------------------------------------------------------ the order of the lists
const SUFFIX = ['Ti Super', 'XTX', 'X3D', 'Ti', 'XT', 'Super', 'X', 'K', '', 'G', 'GRE', 'F'], number = n => Number(n.match(/(\d{3,5})[A-Z0-9]*(?: |$)/)?.[1] || 0);
const suffix = n => SUFFIX.indexOf(n.replace(/ \d+GB$/, '').match(/\d{3,5}(X3D|[A-Z]*)( .+)?$/)?.slice(1).join('').trim() || '');
const byModel = all => (a, b) => number(b) - number(a) || suffix(a) - suffix(b) || (all[b].vram || 0) - (all[a].vram || 0);
/** The generation of an Intel Core i processor: 14 for a Core i9 14900K. */
export const intelGen = n => /^Core i/.test(n) ? Math.floor(number(n) / 1000) : null;
/** The lists as [heading, names]. Cards: one heading for each generation, the newest first. Processors: one for each class, the newest generation first. */
export const LISTS = {
  gpu: [['NVIDIA GeForce RTX 50', /^RTX 50/], ['NVIDIA GeForce RTX 40', /^RTX 40/], ['NVIDIA GeForce RTX 30', /^RTX 30/], ['NVIDIA GeForce RTX 20', /^RTX 20/], ['NVIDIA GeForce GTX 16', /^GTX 16/], ['NVIDIA GeForce GTX 10', /^GTX 10/], ['AMD Radeon RX 9000', /^RX 9/], ['AMD Radeon RX 7000', /^RX 7/], ['AMD Radeon RX 6000', /^RX 6/], ['AMD Radeon RX 500', /^RX 5/]].map(([title, is]) => [title, Object.keys(GPUS).filter(n => is.test(n)).sort(byModel(GPUS))]),
  cpu: ['Ryzen 9', 'Ryzen 7', 'Ryzen 5', 'Ryzen 3', 'Core Ultra 9', 'Core Ultra 7', 'Core Ultra 5', 'Core i9', 'Core i7', 'Core i5', 'Core i3'].map(c => [`${c[0] === 'R' ? 'AMD' : 'Intel'} ${c}`, Object.keys(CPUS).filter(n => n.startsWith(c + ' ')).sort(byModel(CPUS))]),
};

// ------------------------------------------------------------ games
// gpu: frames an RTX 5060 can draw at 1080p, 1440p and 4K on high settings. cpu: frames a Ryzen 5 5600X can prepare. cap: the game's own limit.
// low: how many times faster low settings are, for the graphics card and the processor. ultra: the same for ultra settings. up: the game offers DLSS or FSR.
export const GAMES = [
  { name: 'Fortnite', gpu: [150, 98, 50], cpu: 185, low: [3.2, 1.5], ultra: 0.68, up: true, lowUp: false }, // low is Performance Mode, which has no DLSS
  { name: 'Call of Duty: Warzone', gpu: [120, 82, 45], cpu: 150, low: [1.5, 1.12], ultra: 0.82, up: true },
  { name: 'Counter-Strike 2', gpu: [290, 190, 98], cpu: 280, low: [1.5, 1.15], ultra: 0.82, up: true },
  { name: 'GTA V', gpu: [128, 92, 48], cpu: 135, cap: 187, low: [1.8, 1.25], ultra: 0.7 },
  { name: 'Marvel Rivals', gpu: [115, 76, 38], cpu: 135, low: [1.9, 1.2], ultra: 0.72, up: true },
  { name: 'Valorant', gpu: [480, 350, 190], cpu: 410, low: [1.3, 1.1], ultra: 0.92 },
  { name: 'Apex Legends', gpu: [185, 128, 68], cpu: 205, cap: 300, low: [1.5, 1.1], ultra: 0.88 },
  { name: 'Cyberpunk 2077', gpu: [84, 54, 25], cpu: 118, low: [1.7, 1.15], ultra: 0.8, up: true },
];
/** Million pixels of each screen. */
export const SCREENS = { '1080p': 2.074, '2560 x 1080': 2.765, '1440p': 3.686, '3440 x 1440': 4.954, '5120 x 1440': 7.373, '4K': 8.294 };
export const QUALITY = ['Low', 'Medium', 'High', 'Ultra'];
/** The share of the pixels that is really drawn with DLSS or FSR. The rest is filled in. */
export const UPSCALE = { Off: 1, Quality: 0.444, Balanced: 0.336, Performance: 0.25 };
export const SETUP = { screen: '1080p', quality: 'High', upscale: 'Off' };

const middle = list => Math.exp(list.reduce((s, x) => s + Math.log(x), 0) / list.length);
const five = n => n < 60 ? Math.round(n) : Math.round(n / 5) * 5;
/** Frames an RTX 5060 draws at any number of pixels, read between the three known screens. */
function drawn([a, b, c], px) {
  const [p, q, r] = [SCREENS['1080p'], SCREENS['1440p'], SCREENS['4K']], slope = (x, y, m, n) => Math.log(y / x) / Math.log(n / m);
  return px <= p ? a * (px / p) ** (slope(a, b, p, q) * 0.85) : px <= q ? a * (px / p) ** slope(a, b, p, q) : b * (px / q) ** slope(b, c, q, r);
}
/** How much faster [graphics card, processor] get with these settings. Medium sits between low and high. */
const eased = (game, quality) => quality === 'Low' ? game.low : quality === 'Medium' ? (game.lowUp === false ? [1.4, 1.1] : game.low.map(x => x ** 0.5)) : quality === 'Ultra' ? [game.ultra, 0.94] : [1, 1];
/** The frames of one game. The slower part decides, and close to a tie both cost a little. */
function frames(game, cpu, gpu, { screen, quality, upscale }) {
  const top = game.cap || Infinity, [ge, ce] = eased(game, quality), scaled = upscale !== 'Off' && !!game.up && !(quality === 'Low' && game.lowUp === false), px = SCREENS[screen];
  const full = drawn(game.gpu, px), g = (scaled ? full * (drawn(game.gpu, px * UPSCALE[upscale]) / full) ** 0.7 : full) * ge * gpu.score / 100, c = game.cpu * ce * cpu.score / 100; // upscaling itself takes time, so only part of the gain is left
  return { g: Math.min(top, g), c: Math.min(top, c), fps: Math.min(top, (g ** -6 + c ** -6) ** (-1 / 6)), ratio: g / c, scaled };
}

/** Above 1 the graphics card is waiting for the processor, below 1 the processor is waiting for the graphics card. A card at its limit is normal, so that side has more room. */
export const FIT = { low: 0.68, high: 1.14 };
export function check(cpuName, gpuName, setup = {}) {
  setup = { ...SETUP, ...setup };
  const cpu = CPUS[cpuName], gpu = GPUS[gpuName], all = GAMES.map(g => ({ name: g.name, ...frames(g, cpu, gpu, setup) }));
  const ratio = middle(all.map(f => f.ratio)), limit = ratio > FIT.high ? 'cpu' : ratio < FIT.low ? 'gpu' : null;
  const games = all.map(f => {
    const by = f.ratio > 1 ? 'cpu' : 'gpu', best = Math.max(f.g, f.c), lost = Math.min(f.g, f.c) < best * 0.8 ? best - f.fps : 0;
    return { name: f.name, fps: five(f.fps), from: five(f.fps * 0.85), to: five(f.fps * 1.15), by, lost: five(lost), scaled: f.scaled };
  });
  // unused: how far the faster part is ahead of the slower one, in percent of what it could do.
  return { cpu, gpu, ratio, limit, speed: middle(all.map(f => f.fps)), games, unused: Math.round((1 - Math.min(ratio, 1 / ratio)) * 100) };
}

/** Watts for the whole PC and the size of power supply to buy, with room for short power peaks. */
export const PSU_SIZES = [450, 550, 650, 750, 850, 1000, 1200, 1600];
export function powerFor(cpuName, gpuName) {
  const load = CPUS[cpuName].watts + GPUS[gpuName].watts + 75, need = Math.max(load * 1.35, GPUS[gpuName].psu);
  return { load: Math.round(load / 10) * 10, buy: PSU_SIZES.find(w => w >= need) || PSU_SIZES.at(-1) };
}

/** The cheapest offer in stock for every part: { name: { price, id, used } }. New parts come first. A price far below the others is an instalment or a mistake. */
export function cheapest(cat, rows) {
  const by = new Map(), out = {}, rank = { 1: 0, 2: 1, 0: 2 }; // in stock, then not stated, then sold out
  for (const r of rows) { const name = partName(cat, r.sp); if (name && r.price && (cat !== 'gpu' || r.sp.vram)) by.set(name, [...(by.get(name) || []), { stock: 1, ...r }]); }
  const low = list => { const l = [...list].sort((a, b) => a.price - b.price); return l.length > 2 ? l.find(r => r.price >= l[Math.floor(l.length / 2)].price * 0.3) : l[0]; };
  for (const [name, all] of by) {
    const top = Math.min(...all.map(r => rank[r.stock])), now = all.filter(r => rank[r.stock] === top), fresh = now.filter(r => !r.condition), old = now.filter(r => r.condition);
    const best = low(fresh.length ? fresh : old), used = fresh.length && old.length ? low(old) : null;
    out[name] = { price: best.price, id: best.id, n: best.n, stock: best.stock, used: !fresh.length };
    if (used && used.price < best.price) out[name].second = { price: used.price, id: used.id, n: used.n }; // a used one costs less
  }
  return out;
}

/**
 * What to swap when one part holds the other back. prices = { cpu, gpu } from cheapest(); now = { cpu, gpu } is what the visitor pays for each (or null).
 * up: a stronger version of the slow part. down: a cheaper version of the fast part with about the same frames.
 */
export function swaps(cpuName, gpuName, setup, prices, now) {
  const r = check(cpuName, gpuName, setup); if (!r.limit) return {};
  const slow = r.limit, fast = slow === 'cpu' ? 'gpu' : 'cpu', names = { cpu: cpuName, gpu: gpuName }, board = r.cpu.socket;
  const options = part => Object.entries(prices[part]).filter(([n, o]) => n !== names[part] && !o.used && (o.stock ?? 1) === 1).map(([name, o]) => {
    const next = check(...(part === 'cpu' ? [name, gpuName] : [cpuName, name]), setup);
    return { part, name, ...o, result: next, gain: next.speed / r.speed, change: now[part] == null ? null : o.price - now[part], newBoard: part === 'cpu' && CPUS[name].socket !== board, lessMemory: part === 'gpu' && GPUS[name].vram < r.gpu.vram };
  });
  const cheap = (a, b) => a.price - b.price;
  // Up: the cheapest part that ends the bottleneck, else the one that helps most. A processor that fits the same motherboard wins if it does the job.
  const better = options(slow).filter(o => o.gain > 1.06), fits = l => l.filter(o => !o.result.limit).sort(cheap)[0], most = l => [...l].sort((a, b) => b.gain - a.gain || cheap(a, b))[0];
  const same = better.filter(o => !o.newBoard), up = fits(same) || fits(better) || most(same) || most(better);
  // Down: the cheapest part that keeps about the same frames. Only when it really saves money.
  const down = options(fast).filter(o => !o.newBoard && !(o.lessMemory && GPUS[o.name].model === r.gpu.model) && o.gain >= 0.94 && o.gain <= 1.02 && o.change != null && o.change <= -5).sort(cheap)[0];
  return { up, down };
}
