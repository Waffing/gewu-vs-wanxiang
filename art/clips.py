"""Writes every clip's key poses to src/assets/clips.json. The game blends between them live."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import anims
from rig import BASE
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'assets', 'clips.json')


def build():
    out = {}
    for c, table in [(c, t) for c, (_, t) in anims.CHARS.items()] + list(anims.AIDS.items()):
        out[c] = {}
        for n, a in table.items():
            keys, prev = [], {}
            for t, p, e in a.keys: keys.append([t, {k: (list(v) if isinstance(v, tuple) else v) for k, v in p.items() if prev.get(k, BASE.get(k)) != v}, e]); prev = p
            out[c][n] = dict(n=a.total, k=keys, **({'loop': 1} if a.loop else {}), **({'tr': a.trail} if a.trail else {}))
    json.dump(out, open(OUT, 'w'), separators=(',', ':')); print('clips.json', os.path.getsize(OUT) // 1024, 'KB')


if __name__ == '__main__': build()
