#!/usr/bin/env python3
"""WCAG contrast check for the site's text/background pairs.

Reads the five palette colors (and --tint) from the :root block of
assets/site.css, plus each context's --muted token, composites any alpha over
its background, and reports the ratio against AA (4.5 small, 3.0 large text:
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
ctx = {
    'light': dict(palette, bg='var(--paper)', muted=root['muted']),
    'dark': dict(palette, bg='var(--forest)', **{k: v for k, v in props(block('.band--dark')).items() if k == 'muted'}),
    'ink': dict(palette, bg='var(--ink)', **{k: v for k, v in props(block('.band--ink')).items() if k == 'muted'}),
    'foot': dict(palette, bg='var(--ink)', **{k: v for k, v in props(block('.foot {')).items() if k == 'muted'}),
}
if 'muted' not in ctx['foot']:  # .foot sets tokens inline with its other declarations
    ctx['foot']['muted'] = re.search(r'\.foot\s*\{[^}]*--muted:\s*([^;]+);', css).group(1)

# (where, context, text color, background override or None, px, bold)
PAIRS = [
    ('body text', 'light', 'var(--ink)', None, 18, False),
    ('muted text (.line, .org, .when, .m)', 'light', 'var(--muted)', None, 15, False),
    ('.hero-line .loc', 'light', 'var(--moss)', None, 15, True),
    ('.score .hd span (on paper card)', 'light', 'var(--moss)', None, 14, False),
    ('.stages li.on / .badge--sage', 'light', 'var(--ink)', 'var(--sage)', 13, False),
    ('.chip pressed', 'light', 'var(--paper)', 'var(--ink)', 16, False),
    ('.rrow .m .badge', 'light', 'var(--paper)', 'var(--forest)', 12, False),
    ('.year > h3 (large)', 'light', 'var(--moss)', None, 40, True),
    ('.dest-head .no on light (large)', 'light', 'var(--moss)', None, 56, True),
    ('dark band text', 'dark', 'var(--paper)', None, 18, False),
    ('dark band muted (.stat span, .pb small)', 'dark', 'var(--muted)', None, 14, False),
    ('.dest-head .no on dark (large)', 'dark', 'var(--sage)', None, 56, True),
    ('ink band muted (.stages li, .legend, .note)', 'ink', 'var(--muted)', None, 14, False),
    ('.term text', 'ink', 'var(--paper)', None, 13, False),
    ('.term .ln b (sage tag)', 'ink', 'var(--sage)', None, 12, False),
    ('.term .ln em (tint)', 'ink', 'var(--tint)', None, 13, False),
    ('.term .idle', 'ink', 'rgba(222, 219, 214, .7)', None, 13, False),
    ('.gatebar .yes', 'ink', 'var(--ink)', 'var(--sage)', 15, True),
    ('.ticker (sage on ink)', 'ink', 'var(--sage)', None, 18, True),
    ('footer muted', 'foot', 'var(--muted)', None, 14, False),
    ('.foot-name', 'foot', 'var(--sage)', None, 32, True),
]

fails = 0
print(f'{"pair":46} {"ratio":>6}  need  result')
for name, c, fg, bgv, px, bold in PAIRS:
    env = ctx[c]
    bg = parse(bgv or env['bg'], env)
    col = over(parse(fg, env), bg)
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
