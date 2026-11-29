#!/usr/bin/env python3
"""WCAG contrast check for the site's text/background pairs.

Reads the five palette colors, --tint, --muted and --surface from the :root
block of assets/site.css (dark base: everything sits on --ink), composites any
alpha over its background, and reports the ratio against AA (4.5 small, 3.0 large text:
>= 24px, or >= 18.66px bold). Also lists every rule that colors text sage or
moss so new uses get noticed. Exit code 1 if any pair fails.

Usage: python3 tools/contrast.py [path/to/site.css]
"""
import re
import sys
from pathlib import Path

css_path = Path(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent / 'assets/site.css')
css = re.sub(r'/\*.*?\*/', '', css_path.read_text(), flags=re.S)


def block(selector):
    m = re.search(re.escape(selector) + r'\s*\{([^}]*)\}', css)
    return m.group(1) if m else ''


def props(body):
    return dict(re.findall(r'--([\w-]+)\s*:\s*([^;]+);', body))


def parse(val, env):
    val = val.strip()
    m = re.fullmatch(r'var\(--([\w-]+)\)', val)
    if m:
        return parse(env[m.group(1)], env)
    m = re.fullmatch(r'#([0-9a-fA-F]{6})', val)
    if m:
        h = m.group(1)
        return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (1.0,)
    m = re.fullmatch(r'rgba?\(([^)]*)\)', val)
    if m:
        parts = [float(x) for x in m.group(1).split(',')]
        return tuple(parts[:3]) + ((parts[3],) if len(parts) > 3 else (1.0,))
    raise ValueError('cannot parse color: ' + val)


def over(fg, bg):
    a = fg[3]
    return tuple(fg[i] * a + bg[i] * (1 - a) for i in range(3)) + (1.0,)


def lum(c):
    def ch(v):
        v /= 255
        return v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
    r, g, b = (ch(v) for v in c[:3])
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def ratio(a, b):
    la, lb = sorted((lum(a), lum(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)


root = props(block(':root'))
palette = {k: root[k] for k in ('paper', 'sage', 'moss', 'forest', 'ink', 'tint')}
base = dict(palette, muted=root['muted'], surface=root['surface'])
ink = parse('var(--ink)', base)
# Backgrounds that are alpha layers over the ink page, flattened once.
layers = {
    'page': ink,
    'surface (cards, demos)': over(parse(root['surface'], base), ink),
    'panel (forest .6)': over(parse('rgba(28, 57, 39, .6)', base), ink),
    'badge (sage .2)': over(parse('rgba(132, 147, 128, .2)', base), ink),
    'sage': parse('var(--sage)', base),
    'paper': parse('var(--paper)', base),
}

# (where, text color, background layer, px, bold)
PAIRS = [
    ('body text on page', 'var(--paper)', 'page', 16, False),
    ('muted text on page (.lede, .when, .m)', 'var(--muted)', 'page', 13, False),
    ('muted text on card surface', 'var(--muted)', 'surface (cards, demos)', 13, False),
    ('sage on page (.eyebrow, .org, entries, .tm)', 'var(--sage)', 'page', 12, True),
    ('sage on card surface (.fact a, role toggle)', 'var(--sage)', 'surface (cards, demos)', 13, False),
    ('sage on panel (.k, stats)', 'var(--sage)', 'panel (forest .6)', 12, True),
    ('muted on panel', 'var(--muted)', 'panel (forest .6)', 13, False),
    ('.badge tint on sage .2', 'var(--tint)', 'badge (sage .2)', 12, True),
    ('.btn / chip pressed / .badge--solid', 'var(--ink)', 'sage', 12, True),
    ('.term text', 'var(--paper)', 'page', 12.5, False),
    ('.term .ln b sage', 'var(--sage)', 'page', 12, False),
    ('.term .ln em tint', 'var(--tint)', 'page', 12.5, False),
    ('.term .idle', 'rgba(222, 219, 214, .7)', 'page', 12.5, False),
    ('.score text', 'var(--ink)', 'paper', 14, False),
    ('.score .hd span moss', 'var(--moss)', 'paper', 13, False),
]
fails = 0
print(f'{"pair":46} {"ratio":>6}  need  result')
for name, fg, layer, px, bold in PAIRS:
    bg = layers[layer]
    col = over(parse(fg, base), bg)
    r = ratio(col, bg)
    large = px >= 24 or (bold and px >= 18.66)
    need = 3.0 if large else 4.5
    ok = r >= need
    fails += not ok
    print(f'{name:46} {r:6.2f}  {need:>4}  {"ok" if ok else "FAIL"}')

print('\nRules that color text sage or moss (check their background):')
for sel, body in re.findall(r'([^{}]+)\{([^}]*)\}', css):
    if re.search(r'(?<![-\w])color:\s*var\(--(sage|moss)\)', body):
        print('  ' + ' '.join(sel.split()))

print(f'\n{fails} failing pair(s)')
sys.exit(1 if fails else 0)
