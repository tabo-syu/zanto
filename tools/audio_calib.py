#!/usr/bin/env python3
"""Brings every effect of src/audio.ts to the loudness written in its DB table by editing the level in front of each recipe.
  audio_calib.py [rounds] [name,name…] [port]      needs tools/serve.js running (default port 8177)"""
import json, os, re, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); import audio_an as A
P = os.path.join(HERE, '..', 'src', 'audio.ts'); src = open(P).read()
T = {k: -int(d) for d, l in re.findall(r"(\d+): '([^']*)'", re.search(r"const DB[^=]*= \{\};.*?\}\)\)", src, re.S).group(0)) for k in l.split()}
rounds = int(sys.argv[1]) if len(sys.argv) > 1 else 1; names = sys.argv[2].split(',') if len(sys.argv) > 2 and sys.argv[2] else list(T); port = sys.argv[3] if len(sys.argv) > 3 else '8177'
LONG = dict(gate=6.5, drain=7.5, bell=9, shortcut=6, kindle=7, ending=8, bossDie=7.5, bossIntro=4, bossScream=4, die=5, golemUp=4, zone=6, groove=5, fog=4, rest=5, level=4, itemBig=4.5)
out = tempfile.mkdtemp(); jobs = os.path.join(out, 'jobs.json')
for r in range(rounds):
    json.dump([dict(id=n, dur=LONG.get(n, 3), noUpdate=True, raw=True, sfx=[[0, n, {}]]) for n in names], open(jobs, 'w'))
    for l in subprocess.run(['node', os.path.join(HERE, 'audio_render.js'), jobs, out, port], capture_output=True, text=True).stdout.splitlines():
        if 'ERR' in l or 'pageerror' in l: print(l)
    s = open(P).read(); worst = 0
    for n in names:
        if n == 'ewind': continue  # its eight kinds carry their own levels
        d = T[n] - A.stats(A.load(out, n))['m100']; worst = max(worst, abs(d)); m = re.compile(r"^    " + n + r": \[\s*([\d.]+),", re.M).search(s, s.index("const SFX")); g = '%.3g' % (float(m.group(1)) * 10 ** (d / 20)); s = s[:m.start(1)] + g.lstrip('0') + s[m.end(1):]
    open(P, 'w').write(s); subprocess.run(['node', os.path.join(HERE, 'bundle.js')], check=True, capture_output=True); print(f'round {r + 1}: worst error {worst:.1f} dB')
