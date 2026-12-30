# Makes the music and the sound effects from nothing but maths, timed to timing/BUILD.json.  python sound.py BUILD out.wav
import json, os, sys, wave
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); J = json.load(open(os.path.join(HERE, 'timing', sys.argv[1] + '.json'))); T, LAND = J['T'], J['LAND']
SR, FPS, BEAT = 48000, 30, .6; LEN = T['last'] / FPS; N = int(LEN * SR); rng = np.random.default_rng(3)
at = lambda f: (f - 1) / FPS
music, fx, wet = np.zeros((2, N)), np.zeros((2, N)), np.zeros((2, N))
def put(bus, t, x, g=1., pan=0., send=0.):
    i = int(t * SR)
    if i < 0: x = x[-i:]; i = 0
    x = x[:max(0, N - i)]
    for c, k in ((0, np.cos((pan + 1) * np.pi / 4)), (1, np.sin((pan + 1) * np.pi / 4))):
        bus[c, i:i + len(x)] += x * g * k * 1.414
        if send: wet[c, i:i + len(x)] += x * g * k * send
tt = lambda d: np.arange(int(d * SR)) / SR
KEY = dict(decaf=-3, americano=2, ristretto=4, cappuccino=-1, doubleshot=5, affogato=1, latteart=3, coldbrew=-2, qahwasada=-4).get(sys.argv[1], 0)  # each video has its own key
hz = lambda m: 440 * 2 ** ((m + KEY - 69) / 12)
def band(x, lo, hi):  # smooth band pass
    F = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR) + 1e-9; return np.fft.irfft(F / np.sqrt(1 + (lo / f) ** 4) / np.sqrt(1 + (f / hi) ** 4), len(x))
def edge(x, a=.004, r=.02): n, m = int(a * SR), int(r * SR); x = x.copy(); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
def keys(m, d, bright=1.):  # electric piano
    t = tt(d + .5); f = hz(m); x = np.sin(2 * np.pi * f * t + 1.1 * bright * np.exp(-t * 5) * np.sin(2 * np.pi * f * t) + .28 * bright * np.exp(-t * 14) * np.sin(2 * np.pi * f * 14 * t)); return edge(x * np.exp(-t * 1.5) * np.where(t > d, np.exp(-(t - d) * 12), 1) * (1 + .12 * np.sin(2 * np.pi * 4.6 * t)))
def pluck(m, d=.5): t = tt(d); f = hz(m); return edge((np.sin(2 * np.pi * f * t) + .45 * np.sin(4 * np.pi * f * t) * np.exp(-t * 9) + .2 * np.sin(6 * np.pi * f * t) * np.exp(-t * 16)) * np.exp(-t * 7))
def bass(m, d): t = tt(d); f = hz(m); return edge(np.tanh(1.7 * (np.sin(2 * np.pi * f * t) + .28 * np.sin(4 * np.pi * f * t))) * np.exp(-t * 1.6), .006, .04)
def kick(): t = tt(.32); return edge(np.sin(2 * np.pi * (47 * t + 95 / 32 * (1 - np.exp(-t * 32)))) * np.exp(-t * 11) + .25 * band(rng.standard_normal(len(t)), 1500, 6000) * np.exp(-t * 220), .001)
def clap(): t = tt(.24); e = sum(np.exp(-np.maximum(t - o, 0) * 55) * (t >= o) for o in (0, .011, .023)); return edge(band(rng.standard_normal(len(t)), 900, 5200) * e * .5, .001)
def hat(d=.05): t = tt(d + .02); return edge(band(rng.standard_normal(len(t)), 7000, 15000) * np.exp(-t / d * 4), .001, .005)
def rim(): t = tt(.07); return edge((np.sin(2 * np.pi * 1720 * t) + .6 * np.sin(2 * np.pi * 820 * t)) * np.exp(-t * 90), .0005)
CH = [([50, 57, 60, 64, 65], 38), ([55, 59, 62, 65, 69], 43), ([48, 55, 59, 62, 64], 36), ([57, 60, 64, 67, 71], 45)]  # Dm9 G9 Cmaj9 Am9
drop, build, end = at(T['on']), at(T['close']), at(T['last'])
first = at(T['board'])
# opening: two slow chords under the pour
for t0, k in ((0.05, 0), (BEAT * 4, 1)): [put(music, t0 + i * .035, keys(m, 2.2, .5), .085, (i - 2) * .18, .6) for i, m in enumerate(CH[k][0])]
bar = 0
beat0 = first
for b in range(int((end - first) / BEAT) + 1):  # the beat starts when the first part lands on the screen
    t = beat0 + b * BEAT; q = b % 4; ch, root = CH[(b // 4) % 4]; full = t >= drop - .01; hush = build - .01 <= t < drop - .01; last = t > end - BEAT * 2.4
    if last: continue
    if q == 0 and not hush: [put(music, t + i * .012, keys(m, BEAT * 3.4, 1.0 if full else .75), .075 if full else .062, (i - 2) * .22, .45) for i, m in enumerate(ch)]
    if q == 2 and full: [put(music, t + BEAT / 2, keys(m, .22, 1.3), .05, (i - 2) * .22, .4) for i, m in enumerate(ch[1:])]
    if not hush:
        put(music, t, kick(), .5 if full else .4); put(music, t + BEAT / 2, hat(), .11 if full else .07, .25)
        put(music, t, bass(root, BEAT * .62), .2); put(music, t + BEAT * .75, bass(root + (12 if q % 2 else 7), BEAT * .22), .13)
        if q % 2: put(music, t, clap() if full else rim(), .36 if full else .14, 0, .25)
        if full: [put(music, t + BEAT * k / 4, hat(.03), .045, -.3) for k in (1, 3)]
    if full: [put(music, t + BEAT * k / 2, pluck(ch[(b * 2 + k * 3) % 5] + 24), .055, .4 * (-1) ** (b + k), .7) for k in (0, 1)]
    elif not hush and b >= 8: put(music, t + BEAT / 2, pluck(ch[(b * 3) % 5] + 24), .035, .3 * (-1) ** b, .7)
[put(music, end - BEAT * 2 + i * .03, keys(m, 1.5, .8), .09, (i - 2) * .2, .7) for i, m in enumerate([48, 55, 59, 62, 64, 71])]; put(music, end - BEAT * 2, bass(36, 1.1), .2); put(music, end - BEAT * 2, kick(), .4)
# rise into the lights
d = drop - build; t = tt(d); n = rng.standard_normal(len(t)); r = sum(band(n, 300 * 2 ** k, 700 * 2 ** k) * np.clip(1 - abs(t / d * 4 - k), 0, 1) for k in range(5)); put(fx, build, edge(r * (t / d) ** 1.6, .01, .008), .3, 0, .3)
[put(music, build + d * (1 - (1 - i / 14) ** 1.0), rim(), .05 + .1 * i / 14, 0, .2) for i in range(14)]
t = tt(1.6); put(fx, drop, edge(np.sin(2 * np.pi * (38 * t + 60 / 7 * (1 - np.exp(-t * 7)))) * np.exp(-t * 2.8), .001), .5); put(fx, drop, edge(band(rng.standard_normal(len(t)), 2500, 12000) * np.exp(-t * 3.2), .001), .1, 0, .6)
# effects
def whoosh(d=.42, lo=500, hi=2600): t = tt(d); n = rng.standard_normal(len(t)); e = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2; m = t / d; return edge((band(n, lo * .5, lo * 1.4) * (1 - m) + band(n, lo * 1.5, hi) * m) * e)
def click(low=150, bright=1.): t = tt(.16); return edge(.55 * bright * band(rng.standard_normal(len(t)), 2200, 9000) * np.exp(-t * 190) + .5 * np.sin(2 * np.pi * 2350 * t) * np.exp(-t * 130) * bright + .9 * np.sin(2 * np.pi * low * t * (1 + .5 * np.exp(-t * 60))) * np.exp(-t * 34), .0006)
def thud(f=62, d=.4): t = tt(d); return edge(np.sin(2 * np.pi * (f * t + 1.5 * (1 - np.exp(-t * 40)))) * np.exp(-t * 11) + .3 * band(rng.standard_normal(len(t)), 150, 1200) * np.exp(-t * 45), .0008)
STOP = J['STOP']; d = at(STOP) + .15; t = tt(d); n = rng.standard_normal(len(t)); wob = np.interp(t, np.arange(0, d + .05, .045), .6 + .4 * rng.random(len(np.arange(0, d + .05, .045)))); lvl = t / d  # the pour gets higher as the cup fills
p = (band(n, 350, 900) * (1 - lvl) + band(n, 700, 1900) * lvl) * wob; p *= np.clip((d - t) / .3, 0, 1); put(fx, 0, edge(p, .05, .05), .16, .05, .15)
for _ in range(46): q = tt(.05); f = 500 + 900 * rng.random(); put(fx, rng.random() * (d - .2), edge(np.sin(2 * np.pi * (f * q + f * 4 * q * q)) * np.exp(-q * 70), .002, .01), .05 * rng.random(), rng.random() - .5, .3)
put(fx, at(T['board']) - .16, whoosh(.5), .32, 0, .2)
for k, pan in (('cpu', .5), ('ram', -.2), ('ssd', -.5), ('cooler', .5), ('psu', -.5), ('gpu', .6), ('wifi', -.5)):
    if k not in T: continue
    put(fx, at(T[k]) - .08, whoosh(.36), .2, pan, .15); put(fx, at(LAND[k]) - .2, whoosh(.22, 800, 4200), .14, 0, .1)
'ram2' in LAND and put(fx, at(T['ram']) + .1, whoosh(.3), .12, .3)
for k, low, g in (('cpu', 210, .5), ('ram', 180, .5), ('ram2', 200, .5), ('ssd', 260, .4), ('cooler', 105, .75), ('psu', 85, .75), ('gpu', 95, .85), ('wifi', 230, .45), ('boardin', 110, .7)):
    if k in LAND: put(fx, at(LAND[k]), click(low), g, 0, .18)
put(fx, at(LAND['cooler']), thud(80, .25), .3); 'gpu' in LAND and put(fx, at(LAND['gpu']), thud(66), .5); put(fx, at(LAND['psu']), thud(66, .3), .4)
put(fx, at(T['case']) - .02, whoosh(.38, 300, 1500), .3); put(fx, at(LAND['case']), thud(52, .5), .9, 0, .2); put(fx, at(LAND['case'] + 7), thud(60, .25), .35)
for a in (8, 14, 20): put(fx, at(T['close'] + a) - .05, whoosh(.35), .15, 0, .1); put(fx, at(T['close'] + a + 11), click(150, .7), .4, 0, .2)
t = tt(3.6); fanv = np.clip(t / 1.4, 0, 1) * np.clip((3.6 - t) / 1.6, 0, 1); put(fx, drop, edge((band(rng.standard_normal(len(t)), 220, 900) * .6 + .12 * np.sin(2 * np.pi * np.cumsum(60 + 95 * np.clip(t / 1.4, 0, 1)) / SR)) * fanv), .07)
R = T['end'] + 18
for i in range(9): t = tt(.125); put(fx, at(R + i * 4), edge((np.sign(np.sin(2 * np.pi * 128 * t)) * .25 + band(rng.standard_normal(len(t)), 1800, 6500) * .8) * (.6 + .4 * np.sign(np.sin(2 * np.pi * 64 * t))), .003, .02), .1, .1, .05)
t = tt(.18); put(fx, at(R + 40), edge(band(rng.standard_normal(len(t)), 1500, 8000) * np.exp(-t * 18), .004), .22, .1, .2)
# room, pumping, level
t = tt(1.7); ir = np.array([band(rng.standard_normal(len(t)), 300, 6000) * np.exp(-t * 4.2) for _ in (0, 1)]); ir /= np.sqrt((ir ** 2).sum(1, keepdims=True)); m = N + ir.shape[1]
room = np.fft.irfft(np.fft.rfft(wet, m) * np.fft.rfft(ir, m), m)[:, :N]
g = np.ones(N); x = np.arange(N) / SR
for b in range(int((end - first) / BEAT)):
    t0 = first + b * BEAT
    if build - .01 <= t0 < drop - .01: continue
    k = (x >= t0) & (x < t0 + BEAT); g[k] = 1 - (.38 if t0 >= drop - .01 else .2) * np.exp(-(x[k] - t0) * 9)
lift = np.interp(x, [drop - .02, drop], [.85, 1.3]); mix = music * (.55 + .45 * g) * lift + fx * np.interp(x, [drop - .02, drop], [.78, 1]) + room * .55 * g * lift; mix = np.tanh(mix * 1.5) / 1.5; fade = np.clip((LEN - x) / .5, 0, 1); mix *= fade; mix /= abs(mix).max() * 1.12
w = wave.open(sys.argv[2], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix.T * 32767).astype('<i2').tobytes()); w.close()
for a in range(0, int(LEN), 3): s = mix[:, a * SR:(a + 3) * SR]; print(f'{a:2d}s rms {20 * np.log10(np.sqrt((s ** 2).mean()) + 1e-9):6.1f} dB peak {abs(s).max():.2f}')
