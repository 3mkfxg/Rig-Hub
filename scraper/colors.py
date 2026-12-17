# Reads the main colours of each item's picture, for the 3D models.  Needs Python with: pip install pillow numpy
#   node scraper/color-list.mjs > data/color-list.txt     (the pictures that matter, one address per line)
#   python scraper/colors.py data/color-list.txt          (only new pictures are read; it can be stopped and started again)
# Writes scraper/colors.json: { key of the picture's address: "whole|edge" }, each a list of colour+share, like "5a213762" = #5a2137 covers 62% of the item.
import os
os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')
import base64, hashlib, io, json, os, sys, threading, time, urllib.parse, urllib.request
from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, 'colors.json')
PER_SHOP, LIMIT = 5, 12_000_000
Image.MAX_IMAGE_PIXELS = 60_000_000

def key(url): return base64.urlsafe_b64encode(hashlib.sha1(url.encode()).digest()).decode()[:9]

def lab(rgb):
    c = rgb / 255.0; c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    xyz = c @ np.array([[.4124, .2126, .0193], [.3576, .7152, .1192], [.1805, .0722, .9505]]) / np.array([.9505, 1, 1.089])
    f = np.where(xyz > .008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[:, 1] - 16, 500 * (f[:, 0] - f[:, 1]), 200 * (f[:, 1] - f[:, 2])], 1)

def grow(m):
    o = m.copy(); o[1:] |= m[:-1]; o[:-1] |= m[1:]; o[:, 1:] |= m[:, :-1]; o[:, :-1] |= m[:, 1:]; return o

def clusters(px, k=5):
    if len(px) < 25: return []
    L = lab(px.astype(float)); w = L * np.array([.6, 1.2, 1.2])  # light and shade count less than the colour itself
    rng = np.random.default_rng(1); c = [w[rng.integers(len(w))]]
    for _ in range(k - 1): d = np.min([((w - q) ** 2).sum(1) for q in c], 0); c.append(w[int(d.argmax())])
    c = np.array(c)
    for _ in range(12):
        a = ((w[:, None] - c[None]) ** 2).sum(2).argmin(1); c = np.array([w[a == i].mean(0) if (a == i).any() else c[i] for i in range(k)])
    groups = [[i] for i in range(k) if (a == i).any()]; joined = True
    while joined:  # join clusters that are only lighter or darker parts of one colour
        joined = False
        for x in range(len(groups)):
            for y in range(x + 1, len(groups)):
                p, q = (w[np.isin(a, g)].mean(0) for g in (groups[x], groups[y])); tint = np.hypot(*(p - q)[1:])
                if tint < 9 and abs(p[0] - q[0]) < 11: groups[x] += groups.pop(y); joined = True; break
            if joined: break
    out = []
    for g in groups:
        m = np.isin(a, g); s = round(100 * m.mean()); mid = np.median(px[m], 0).astype(int)
        if s >= 4: out.append((s, '%02x%02x%02x' % tuple(mid)))
    return sorted(out, reverse=True)[:4]

def read(data):
    im = Image.open(io.BytesIO(data)); im.draft('RGB', (240, 240)); im = im.convert('RGBA'); im.thumbnail((110, 110), Image.BILINEAR)
    a = np.asarray(im); rgb = a[:, :, :3].astype(int); h, w = rgb.shape[:2]
    if h < 20 or w < 20: return None
    edge = np.ones((h, w), bool); edge[1:-1, 1:-1] = False; clear = a[:, :, 3] < 128
    if clear[edge].mean() > .5: item = ~clear
    else:
        bg = np.median(rgb[edge], 0); near = np.abs(rgb - bg).max(2); tol = 8 if bg.min() > 244 else 16
        if (near[edge] <= tol + 8).mean() < .72: # a scene, or an item that fills the picture: only useful for some shapes, so it is marked with ~
            return '~' + ''.join('%s%02d' % (c, min(99, s)) for s, c in clusters(rgb[rgb.min(2) < 240])) + '|'
        ok = near <= tol; out = ok & edge
        for _ in range(400):
            n = grow(out) & ok
            if (n == out).all(): break
            out = n
        item = ~out
        if bg.min() > 244:  # a white item on white: only its outline and shadows are left
            ys, xs = np.where(item)
            if len(ys) and item.sum() < .3 * (np.ptp(ys) + 1) * (np.ptp(xs) + 1) and rgb[item].min(1).mean() > 170 and np.ptp(rgb[item], 1).mean() < 9: return 'f2f2f0' + '60|'
    fmt = lambda l: ''.join('%s%02d' % (c, min(99, s)) for s, c in l)
    if item.sum() < 120: return None
    core = ~grow(~item); core = core if core.sum() > 100 else item; inner = core
    for _ in range(3): inner = ~grow(~inner)
    ring = core & ~inner
    return fmt(clusters(rgb[core])) + '|' + fmt(clusters(rgb[ring], 4)[:3])

def small(url):  # this host can send a small copy itself
    return url + ('&' if '?' in url else '?') + 'width=200' if 'cdn.shopify.com' in url else url

def main():
    urls = list(dict.fromkeys(l.strip() for l in open(sys.argv[1], encoding='utf8') if l.strip()))
    done = json.load(open(OUT)) if os.path.exists(OUT) else {}; seen = set(done); todo = [u for u in urls if key(u) not in seen]; print(len(urls), 'pictures,', len(todo), 'to read', flush=True)
    by = defaultdict(list)
    for u in todo: by[urllib.parse.urlsplit(u).netloc].append(u)
    work = ProcessPoolExecutor(max(1, (os.cpu_count() or 2) - 4)); lock, count, stop = threading.Lock(), defaultdict(int), time.time() + 60 * float(sys.argv[2] if len(sys.argv) > 2 else 600)
    def save():
        with lock: text = json.dumps(dict(sorted(done.items())), separators=(',', ':')).replace('","', '",\n"')
        open(OUT + '.tmp', 'w').write(text); os.replace(OUT + '.tmp', OUT)
    def one(u):
        if time.time() > stop: return
        try:
            q = urllib.parse.quote(small(u), safe="%/:=&?~#+!$,;'@()*[]")
            with urllib.request.urlopen(urllib.request.Request(q, headers={'User-Agent': 'Mozilla/5.0', 'Accept': 'image/*'}), timeout=20) as r: data = r.read(LIMIT)
            v = work.submit(read, data).result() or ''; count['read' if v else 'no plain item'] += 1
        except Exception as e: count['failed ' + (str(e.code) if hasattr(e, 'code') else type(e).__name__)] += 1; v = None
        if v is not None:
            with lock: done[key(u)] = v
    pools = []
    for l in by.values(): p = ThreadPoolExecutor(PER_SHOP); pools.append(p); [p.submit(one, u) for u in l]
    t = threading.Thread(target=lambda: [p.shutdown(wait=True) for p in pools]); t.start()
    while t.is_alive(): t.join(30); save(); print(dict(count), flush=True)
    save()
if __name__ == '__main__': main()
