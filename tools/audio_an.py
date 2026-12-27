#!/usr/bin/env python3
"""Measures and draws what tools/audio_render.js wrote.
  audio_an.py table  outdir [ids…]          peak, loudness (K-weighted), length, bands
  audio_an.py sheet  outdir out.png [ids…]  waveform + log spectrogram contact sheet
  audio_an.py spec   outdir id out.png [t0 t1]  one big spectrogram with note lines
  audio_an.py roll   outdir id out.png      piano roll from the note log
"""
import sys, json, os, numpy as np
from scipy import signal
SR = 48000
def load(d, i): return np.fromfile(os.path.join(d, i + '.f32'), dtype='<f4').reshape(-1, 2).astype(np.float64)
def kw(x):  # BS.1770 K-weighting at 48 kHz
    b1, a1 = [1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585]
    b2, a2 = [1., -2., 1.], [1, -1.99004745483398, .99007225036621]
    return signal.lfilter(b2, a2, signal.lfilter(b1, a1, x, axis=0), axis=0)
def lufs(x): return -.691 + 10 * np.log10(max(1e-12, (x ** 2).mean(0).sum()))
def mov(k, n):  # moving mean square summed over channels
    p = np.concatenate([[0], np.cumsum((k ** 2).sum(1))]); n = min(n, len(k)); return (p[n:] - p[:-n]) / n
def integ(x):  # gated integrated loudness
    k = kw(x); m = mov(k, int(.4 * SR))[::int(.1 * SR)]; l = -.691 + 10 * np.log10(m + 1e-12); g = l > -70
    if not g.any(): return -99
    r = -.691 + 10 * np.log10(m[g].mean()) - 10; g = l > max(-70, r); return -.691 + 10 * np.log10(m[g].mean())
BANDS = [(20, 80), (80, 250), (250, 600), (600, 2000), (2000, 5000), (5000, 16000)]
PH = signal.butter(2, 420, 'high', fs=SR, output='sos')
def phone(x): return signal.sosfilt(PH, x, axis=0)  # a small speaker: nothing much below 400 Hz
def stats(x):
    mono = x.mean(1); pk = np.abs(x).max(); k = kw(x); m100 = -.691 + 10 * np.log10(mov(k, int(.1 * SR)).max() + 1e-12); m400 = -.691 + 10 * np.log10(mov(k, int(.4 * SR)).max() + 1e-12)
    e = np.sqrt(mov(x, 480)); lv = 20 * np.log10(e + 1e-9); top = lv.max(); on = np.where(lv > top - 40)[0]; dur40 = (on[-1] - on[0]) / SR if len(on) else 0; on = np.where(lv > -62)[0]; dur = (on[-1] - on[0]) / SR if len(on) else 0
    f, p = signal.welch(mono, SR, nperseg=min(8192, len(mono))); tot = p.sum() + 1e-20; cent = (f * p).sum() / tot; b = [10 * np.log10(p[(f >= a) & (f < c)].sum() / tot + 1e-9) for a, c in BANDS]
    kp = kw(phone(x)); ph = -.691 + 10 * np.log10(mov(kp, int(.1 * SR)).max() + 1e-12)
    return dict(peak=pk, ph=ph, rms=20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9), m100=m100, m400=m400, int=integ(x), d40=dur40, dur=dur, cent=cent, bands=b, nan=bool(np.isnan(x).any()), corr=float(np.corrcoef(x[:, 0], x[:, 1])[0, 1]) if pk > 1e-6 else 0)
def table(d, ids):
    ids = ids or [j['id'] for j in json.load(open(os.path.join(d, 'index.json')))]
    print(f"{'id':14s} {'peak':>5s} {'m100':>6s} {'phone':>6s} {'m400':>6s} {'integ':>6s} {'rms':>6s} {'d-40':>5s} {'len':>5s} {'cent':>5s}  sub   low  lomid  mid  himid high  corr")
    for i in ids:
        s = stats(load(d, i)); print(f"{i:14s} {s['peak']:5.3f} {s['m100']:6.1f} {s['ph']:6.1f} {s['m400']:6.1f} {s['int']:6.1f} {s['rms']:6.1f} {s['d40']:5.2f} {s['dur']:5.2f} {s['cent']:5.0f} " + ' '.join(f'{b:5.0f}' for b in s['bands']) + f"  {s['corr']:.2f}" + (' NAN!' if s['nan'] else '') + (' CLIP' if s['peak'] >= 1 else ''))
def spec_img(x, w, h, f0=40, f1=16000, rng=75, t0=0, t1=None, ref=None):
    m = x.mean(1); n = 4096 if len(m) > SR * 6 else 1024; hop = max(1, len(m) // (w * 2)); 
    pad = np.pad(m, (n // 2, n // 2)); idx = np.linspace(0, len(m) - 1, w).astype(int); win = np.hanning(n); zp = max(n, 4096)
    S = np.abs(np.fft.rfft(np.stack([pad[i:i + n] * win for i in idx]), zp)) / (win.sum() / 2); fr = np.geomspace(f0, f1, h); bins = np.clip(fr * zp / SR, 1, S.shape[1] - 1.01); lo = np.floor(bins).astype(int); fcc = bins - lo; Y = S[:, lo] * (1 - fcc) + S[:, lo + 1] * fcc
    db = 20 * np.log10(Y + 1e-9); top = ref if ref is not None else db.max(); return np.clip((db - top) / rng + 1, 0, 1).T[::-1]
def cmap(a):
    from matplotlib import colormaps; return (colormaps['magma'](a)[..., :3] * 255).astype(np.uint8)
def sheet(d, out, ids, cols=6, w=230, h=120):
    from PIL import Image, ImageDraw
    ids = ids or [j['id'] for j in json.load(open(os.path.join(d, 'index.json')))]; rows = -(-len(ids) // cols); im = Image.new('RGB', (cols * (w + 6), rows * (h + 46)), (18, 16, 26)); dr = ImageDraw.Draw(im)
    for n, i in enumerate(ids):
        x = load(d, i); s = stats(x); L = max(.12, min(len(x) / SR, s['dur'] + .06)); x = x[:int(L * SR)]; X, Y = (n % cols) * (w + 6), (n // cols) * (h + 46)
        im.paste(Image.fromarray(cmap(spec_img(x, w, h))), (X, Y + 14)); m = x.mean(1); st = np.array_split(m, w)
        for c, q in enumerate(st): a, b = q.min(), q.max(); dr.line([(X + c, Y + 14 + h + 15 - b * 15), (X + c, Y + 14 + h + 15 - a * 15)], fill=(255, 195, 94))
        dr.text((X + 2, Y + 1), f"{i}  {L:.2f}s pk{s['peak']:.2f} {s['m100']:.0f}", fill=(230, 226, 240))
        for f in (100, 1000, 10000): y = Y + 14 + h - 1 - int(h * np.log(f / 40) / np.log(400)); dr.line([(X, y), (X + 4, y)], fill=(120, 240, 236))
    im.save(out); print(out, im.size)
NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
def nn(m): return f"{NAMES[int(m) % 12]}{int(m) // 12 - 1}"
def roll(d, i, out, tick=.2083333, bar=16):
    from PIL import Image, ImageDraw
    log = json.load(open(os.path.join(d, i + '.log.json'))); ns = [q for q in log if q['m']]; T = max(q['t'] + q['d'] for q in log); T = min(T, max(q['t'] for q in log) + 3); lo, hi = int(min(q['m'] for q in ns)) - 2, int(max(q['m'] for q in ns)) + 3; px = max(26, min(48, 1900 / T)); rh = 9; W, H = int(T * px) + 40, (hi - lo) * rh + 60
    im = Image.new('RGB', (W, H), (18, 16, 26)); dr = ImageDraw.Draw(im); y = lambda m: (hi - m) * rh
    for m in range(lo, hi):
        pc = m % 12; dr.rectangle([40, y(m), W, y(m) + rh - 1], fill=(26, 23, 36) if pc in (1, 3, 5, 6, 8, 10, 0) else (14, 12, 20)); 
        if pc in (1, 6): dr.text((2, y(m) - 2), nn(m), fill=(150, 140, 170))
    for b in range(int(T / tick / bar) + 1): X = 40 + b * bar * tick * px; dr.line([(X, 0), (X, H)], fill=(70, 62, 96)); dr.text((X + 2, H - 12), str(b), fill=(150, 140, 170))
    C = dict(pad=(90, 84, 170), ep=(255, 195, 94), bass=(236, 138, 50), bel=(111, 240, 236), kal=(150, 220, 130), mar=(190, 150, 90), str=(220, 160, 120), lead=(255, 106, 156), call=(230, 230, 250), air=(120, 160, 200), drip=(160, 200, 255))
    for q in ns: c = C.get(q['k'], (200, 200, 200)); X = 40 + q['t'] * px; X1 = 40 + (q['t'] + max(q['d'] if q['k'] in ('pad', 'bass', 'lead', 'call') else .16, .08)) * px; dr.rectangle([X, y(q['m']) + 1, X1, y(q['m']) + rh - 2], fill=c, outline=(10, 8, 16))
    dn = {}; 
    for q in log:
        if not q['m']: r = dn.setdefault(q['k'], len(dn)); X = 40 + q['t'] * px; Y = H - 52 + r * 7; dr.rectangle([X, Y, X + 3, Y + 4], fill=(int(120 + 135 * min(1, q['v'])),) * 3)
    for k, r in dn.items(): dr.text((2, H - 55 + r * 7), k, fill=(150, 140, 170))
    im.save(out); print(out, im.size)
def spec(d, i, out, t0=0, t1=None):
    from PIL import Image, ImageDraw
    x = load(d, i); t1 = t1 or len(x) / SR; x = x[int(t0 * SR):int(t1 * SR)]; W, H = 1700, 620; im = Image.fromarray(cmap(spec_img(x, W, H, 30, 12000, 80))); dr = ImageDraw.Draw(im)
    for m in range(24, 120):
        if m % 12 == 1: Y = H - 1 - int(H * np.log(440 * 2 ** ((m - 69) / 12) / 30) / np.log(400)); dr.line([(0, Y), (10, Y)], fill=(120, 240, 236)); dr.text((12, Y - 6), nn(m), fill=(160, 240, 236))
    for s in range(int(t1 - t0) + 1): dr.line([(s * W / (t1 - t0), H - 6), (s * W / (t1 - t0), H)], fill=(255, 255, 255))
    im.save(out); print(out)
if __name__ == '__main__':
    c, d, *r = sys.argv[1:]
    if c == 'table': table(d, r)
    elif c == 'sheet': sheet(d, r[0], r[1:])
    elif c == 'spec': spec(d, r[0], r[1], *[float(v) for v in r[2:]])
    elif c == 'roll': roll(d, r[0], r[1], *[float(v) if '.' in v else int(v) for v in r[2:]])
