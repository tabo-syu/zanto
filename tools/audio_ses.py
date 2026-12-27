#!/usr/bin/env python3
"""A long render with its timeline: loudness curve, spectrogram strips and a search for clicks.  audio_ses.py dir id out.png [events.json]"""
import sys, json, numpy as np
sys.path[:0] = [__file__.rsplit('/', 1)[0]]
import audio_an as A
from PIL import Image, ImageDraw
d, i, out = sys.argv[1:4]; ev = json.load(open(sys.argv[4]))[0] if len(sys.argv) > 4 else {}; x = A.load(d, i); SR = A.SR; T = len(x) / SR; W = 1800; strip = 60.; rows = int(np.ceil(T / strip)); H = 190
k = A.kw(x); st = -.691 + 10 * np.log10(np.maximum(A.mov(k, int(.4 * SR))[::int(.05 * SR)], 1e-12)); im = Image.new('RGB', (W, rows * (H + 84)), (18, 16, 26)); dr = ImageDraw.Draw(im); m = np.abs(x).max(1)
for r in range(rows):
    a, b = int(r * strip * SR), min(len(x), int((r + 1) * strip * SR)); w = int((b - a) / SR / strip * W); y = r * (H + 84); im.paste(Image.fromarray(A.cmap(A.spec_img(x[a:b], w, H, 40, 14000, 80, ref=-18))), (0, y + 12))
    X = np.arange(w); q = st[np.clip(((r * strip + X / W * strip) / .05).astype(int), 0, len(st) - 1)]; dr.line([(int(c), int(y + 12 + H + 58 - np.clip((v + 60) / 50, 0, 1) * 56)) for c, v in zip(X, q)], fill=(111, 240, 236))
    for l in (-20, -30, -40): yy = y + 12 + H + 58 - (l + 60) / 50 * 56; dr.line([(0, yy), (W, yy)], fill=(60, 56, 80)); dr.text((2, yy - 10), str(l), fill=(120, 110, 140))
    for t, s in ev.get('timeline', []):
        if r * strip <= t < (r + 1) * strip: X0 = (t - r * strip) / strip * W; dr.line([(X0, y), (X0, y + 12 + H)], fill=(255, 195, 94)); dr.text((X0 + 3, y), ' '.join(f'{k}:{v if not isinstance(v, dict) else len(v)}' for k, v in s.items()), fill=(255, 195, 94))
    for t, n, _ in ev.get('sfx', []):
        if r * strip <= t < (r + 1) * strip: X0 = (t - r * strip) / strip * W; dr.text((X0, y + 12 + H - 12 - 10 * (int(X0) // 7 % 6)), n, fill=(230, 226, 240))
im.save(out); print(out, im.size, 'peak %.3f' % m.max(), 'nan' if np.isnan(x).any() else 'no nan')
# clicks: a jump between neighbouring samples far above what the surrounding 20 ms do
df = np.abs(np.diff(x.mean(1))); n = 960; pad = np.pad(df, (n, n), 'edge'); c = np.cumsum(np.insert(pad ** 2, 0, 0)); loc = np.sqrt((c[2 * n:-1][:len(df)] - c[:-2 * n - 1][:len(df)]) / (2 * n)) + 1e-5
z = df / loc; hits = []; last = -1
for s in np.where((z > 16) & (df > .003))[0]:
    if s - last > 2400: hits.append((round(s / SR, 3), round(float(z[s]), 1), round(float(df[s]), 4)))
    last = s
print('suspicious jumps:', hits[:40])
