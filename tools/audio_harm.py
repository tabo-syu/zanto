#!/usr/bin/env python3
"""Reads a note log and checks the harmony: names the chord under every bar, flags melody notes that grind against bass or pads.
  audio_harm.py dir id [bar_seconds] [first_bar_offset_s]"""
import sys, json
N = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']; nn = lambda m: f"{N[m % 12]}{m // 12 - 1}"
DEG = {0: '1', 1: 'b9', 2: '9', 3: 'b3', 4: '3', 5: '11', 6: '#11', 7: '5', 8: 'b13', 9: '13', 10: 'b7', 11: 'maj7'}
d, i = sys.argv[1:3]; bar = float(sys.argv[3]) if len(sys.argv) > 3 else .2083333 * 16; off = float(sys.argv[4]) if len(sys.argv) > 4 else .06
log = [q for q in json.load(open(f'{d}/{i}.log.json')) if q['m']]; pads = [q for q in log if q['k'] in ('pad', 'bass')]; mel = [q for q in log if q['k'] in ('ep', 'bel', 'lead', 'kal', 'mar', 'str', 'call', 'drip')]
at = lambda t: sorted({q['m'] for q in pads if q['t'] - .05 <= t < q['t'] + q['d'] - .12 and q['v'] > .02}); end = max(q['t'] + q['d'] for q in log); last = max(q['t'] for q in log)
print('chords:'); b = 0; prev = None
while off + b * bar < last:
    for h in (.12, .62):
        c = at(off + (b + h) * bar)
        if c and c != prev: r = c[0]; print(f"  bar {b + (0 if h < .5 else .5):<5} {nn(r):4s}| " + ' '.join(f"{nn(m)}({DEG[(m - r) % 12]})" for m in c[1:])); prev = c
    b += 1
print('grinding notes (semitone or minor ninth against something held, longer than a passing touch):'); bad = 0
for q in sorted(mel, key=lambda q: q['t']):
    c = at(q['t'] + .1); nx = [r['t'] for r in mel if r['k'] == q['k'] and r['t'] > q['t'] + .02]; dur = (min(nx) - q['t']) if nx else 2
    for m in c:
        g = abs(q['m'] - m)
        if g in (1, 13) and dur > .3: print(f"  {q['t']:6.2f}s bar {(q['t'] - off) / bar:5.2f} {q['k']} {nn(q['m'])} against {nn(m)} for {dur:.2f}s over {nn(c[0])}"); bad += 1; break
print(bad, 'of', len(mel))
