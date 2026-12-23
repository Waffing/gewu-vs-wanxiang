"""A small vocabulary of whole-body movements. Each word turns the timing of a technique into key poses: wind-up, blow, overshoot, a hold that keeps drifting, and a way back to the stance.
Angles are in degrees, 0 is forward, 90 is up. Turns are real turns of the body about its own axis or head over heels."""
import json, math, os
from rig import Anim
T = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'moves.json')))
cos, sin = lambda d: math.cos(math.radians(d)), lambda d: math.sin(math.radians(d))


def reach(a, r=1., z=13):
    """Where the hand is when the arm points along a: long in front, short behind the back."""
    k = (21.5 + 5 * cos(a)) * r; return (k * cos(a), k * sin(a) - 1, z)


class Kit:
    """The words, spoken with one fighter's body: S stance, two: both hands on the weapon, fl: a flourish on the way back, up: stance in the air."""
    def __init__(s, id, S, two=False, fl=None, air=None, tcol='w', light=1.):
        s.id, s.S, s.two, s.fl, s.tcol, s.light = id, S, two, fl or {}, tcol, light
        s.R = dict(S, hx=0, twist=0, vx=0, vy=0, ox=0, oy=0, rot=0, head=0, np=0, fp=S.get('fp', 0), face='n', wz=0, pull=S.get('pull', 0), nk=(1, .2, .25), fk=(1, .2, -.1))
        s.A = dict(S, **{**dict(hy=45, nf=(13, 14, 7), ff=(-8, 8, -6), np=14, fp=44, lean=8, face='n'), **(air or {})}); s.AR = {**s.R, **s.A}

    def m(s, k): return T[s.id][k]
    def first(s, k):
        m = s.m(k); q = [h[0] for h in m['hits']] or m['spawn'] or [m['boom'] or m['trade'] or 10]; return max(4, min(q))
    def times(s, k):
        """Every tick at which something lands."""
        o = []
        for a, b, e in s.m(k)['hits']: o += list(range(a, b + 1, e)) if e else [a]
        return sorted(set(o)) or [s.first(k)]
    def off(s, nh, w, fh=None):
        """The other hand: on the shaft, or swinging the opposite way for balance."""
        if fh: return fh
        if s.two: return (nh[0] - 6.5 * cos(w), nh[1] - 6.5 * sin(w) - 1, 2)
        return (-15 + max(0, -nh[0]) * .6, max(-10, min(16, -nh[1] * .45 + 5)), -11)
    def arm(s, a, w=None, r=1., fh=None, z=13):
        w = a if w is None else w; nh = reach(a, r, z); return dict(nh=nh, w=w, fh=s.off(nh, w, fh))
    def legs(s, air, k=0):
        if air: return [dict(nf=(14, 20, 7), ff=(-6, 13, -6), np=16, fp=50), dict(nf=(20, 12, 7), ff=(-18, 12, -6), np=0, fp=58)][k]
        return [dict(nf=(13, 2, 6), ff=(-20, 0, -6), np=-6, fp=14), dict(nf=(31, 0, 6), ff=(-21, 2, -6), np=0, fp=36)][k]
    def end(s, k, keys, trail, back=None):
        """Settles into the stance, by way of the flourish when there is time for it."""
        m = s.m(k); n = m['n']; last = keys[-1][0]; air = m['air']; R = s.AR if air else s.R; q = dict(R, **(back or {})); w0 = next((x[1]['w'] for x in reversed(keys) if 'w' in x[1]), R['w'])
        for c, v in (('w', w0), ('yaw', next((x[1]['yaw'] for x in reversed(keys) if 'yaw' in x[1]), R['yaw'])), ('rot', next((x[1]['rot'] for x in reversed(keys) if 'rot' in x[1]), 0)), ('twist', next((x[1]['twist'] for x in reversed(keys) if 'twist' in x[1]), 0)), ('wz', next((x[1]['wz'] for x in reversed(keys) if 'wz' in x[1]), 0))):
            q[c] = q.get(c, 0) + 360 * round((v - q.get(c, 0)) / 360)
        keys = [x for x in keys if x[0] < n - 1]
        if n - last > 17 and s.fl and not air and s.m(k)['cat'] < 3:
            f = dict(s.fl); f['w'] = f['w'] + 360 * round((w0 - f['w']) / 360) if 'w' in f else w0; keys.append((last + (n - last) * .52, {**{c: q[c] for c in ('yaw', 'rot', 'wz')}, **f}, 's'))
        keys.append((n, q)); return Anim(s.A if air else s.S, n, [((round(a[0], 2),) + tuple(a[1:])) if len(a) < 3 or a[2] != 's' else (round(a[0], 2), a[1]) for a in keys], trail=trail, tcol=s.tcol)

    # ------------------------------------------------------------------ blows with the weapon
    def cut(s, k, a0, a1, lag=48, low=0, tall=0, lean=(-12, 30), step=1., turn=0, flip=0, hop=0, tw=34, r=1., wide=0, face='a', start=None, fh=None, z=(13, 13)):
        """One great swing from a0 to a1. turn: whole turns of the body on the way in; flip: head over heels; hop: the front foot leaves the ground."""
        m = s.m(k); t = s.first(k); air = m['air']; d = 1 if a1 > a0 else -1; hy = s.S['hy']; am = a0 + (a1 - a0) * .62; L0, L1 = s.legs(air, 0), s.legs(air, 1); K = [(0, start or {})]; Y = s.S['yaw']; W = -d * lag
        if low: L1 = dict(nf=(29, 0, 6), ff=(-26, 3, -6), np=0, fp=52)
        if wide: L1 = dict(L1, nf=(L1['nf'][0] + wide, L1['nf'][1], 6))
        up = max(1.6, t * .56); K.append((up, dict(L0, **s.arm(a0, a0 + W, r, z=z[0]), hy=hy - 5 - low * .55 + tall * .2, hx=-3, lean=lean[0], head=-lean[0] * .4, twist=tw, face='z' if t > 12 else face), 'o'))
        if turn:
            q = 4 * abs(turn); g = 1 if turn > 0 else -1
            for i in range(1, q):
                f = 90 * i; c = cos(f); K.append((up + (t - up) * i / q, dict(yaw=Y + g * f, nh=(16 * cos(180 + f), 2 + (a0 > 90) * 8 - low * .3, 18 * sin(180 + f) * -g + 2), fh=(-12 * cos(180 + f), -4, -12 * sin(180 + f) * -g), w=a0 + W + (am - a0) * i / q, hy=hy - low * .7, lean=lean[0] * .3 + 10, hx=4 * i / q, nf=(14 * c, 3 + 4 * abs(sin(f)), 6 * c), ff=(-16 * c, 0, -6 * c), face=face), 'l'))
        F = dict(yaw=Y + 360 * turn, rot=0)
        if flip:
            g = 1 if flip > 0 else -1; K.append((up + (t - up) * .45, dict(rot=-190 * g, lean=44, hy=hy, nf=(12, 24, 7), ff=(4, 22, -6), np=20, fp=40, **s.arm(a0 + 20 * d, a0 + W * .6, .8)), 'l')); F['rot'] = -360 * flip
        K.append((t + 1, dict(L1, **F, **s.arm(am, am + W * .12, r * 1.02, fh, z[1]), hy=hy - 5 - low + tall, hx=9 * step + 3, lean=lean[1], head=-lean[1] * .16, twist=-tw, face=face, vx=6 * step, vy=0), 'l'))
        K.append((t + 4.5, dict(**s.arm(a1, a1 - W * .75, r * .94, fh, z[1]), lean=lean[1] + 5 * (1 if d < 0 else -1), hx=10 * step + 3, vx=1), 'o'))
        if hop: K[-2][1].update(ff=(-16, 5, -6), nf=(14, 7, 6), np=18, fp=52, hy=hy + 6 + tall)
        K.append((t + 11, dict(**s.arm(a1 + d * 4, a1 - W * .5, r * .9, fh, z[1]), hy=hy - 5 - low * .9 + tall * .7, vx=0)))
        return s.end(k, K, [(up, t + 5)])

    def chain(s, k, swings, lean=(4, 26), low=0, turn=0, air=None, finish=None):
        """Blow after blow at every tick that lands, the weapon travelling back and forth between the angles given; the last one is the longest."""
        m = s.m(k); q = s.times(k); a = m['air']; hy = s.S['hy']; Y = s.S['yaw']; K = [(0, {})]; tr = []; n = len(q); p = q[0]; K.append((max(1.5, p * .5), dict(s.legs(a, 0), **s.arm(swings[0][0], swings[0][0] + 30, .9), lean=lean[0], hy=hy - 5, twist=30, face='a'), 'o'))
        for i, t in enumerate(q):
            a0, a1 = swings[i % len(swings)]; last = i == n - 1; gap = (q[i + 1] - t) if not last else 9
            if last and finish: a0, a1 = finish; pre = t - max(2, (t - q[i - 1]) * .45) if i else t * .6; K.append((pre, dict(s.legs(a, 0), **s.arm(a0, a0 + (34 if a0 > a1 else -34), 1.), lean=-10, hx=3 + i * .8, hy=hy - 2, twist=34), 'o'))
            e = dict(yaw=Y + 360 * turn * (i + 1) / n) if turn else {}
            K.append((t + .5, dict(s.legs(a, 1), **e, **s.arm(a0 + (a1 - a0) * .6, a0 + (a1 - a0) * .62, 1.03), lean=lean[1] + (6 if last else 0), hx=6 + min(8, i * 1.5) + 3 * last, hy=hy - 6 - low - 2 * (i % 2), twist=-30 if i % 2 == 0 else 22, vx=5), 'l'))
            K.append((t + min(3.4, gap * .5), dict(**s.arm(a1, a1 + (a1 - a0) * .16, .95), lean=lean[1] - 3 + (8 if last else 0)), 'o')); tr.append((max(0, t - 3), t + 3))
        K.append((q[-1] + 11, dict(vx=0))); return s.end(k, K, tr)

    def thrust(s, k, a=0, back=(-13, -2), deep=0, lean=32, turn=0, hold=8, wide=4, head=None):
        """The whole body behind one point: drawn far back, then a lunge that slides on a little."""
        m = s.m(k); q = s.times(k); t = q[0]; air = m['air']; hy = s.S['hy']; Y = s.S['yaw']; up = max(1.6, t * .55); K = [(0, {}), (up, dict(s.legs(air, 0), nh=(*back, 15), fh=s.off((*back, 15), a + 6, None if s.two else (17, 4, -4)), w=a + 8, hy=hy - 7, hx=-5, lean=-4, twist=42, face='a'), 'o')]
        if turn: K += [(up + (t - up) * i / 4, dict(yaw=Y + 90 * i * turn, nh=(10 * cos(180 + 90 * i), 0, -14 * sin(90 * i) + 2), nf=(13 * cos(90 * i), 3, 6 * cos(90 * i)), ff=(-15 * cos(90 * i), 0, -6 * cos(90 * i)), w=a), 'l') for i in range(1, 4)]
        L = dict(nf=(24, 10, 7), ff=(-24, 14, -6), np=4, fp=66) if air else dict(nf=(33 + wide, 0, 6), ff=(-25, 4, -6), np=0, fp=48)
        for i, u in enumerate(q):
            if i: K.append((u - max(1.6, (u - q[i - 1]) * .5), dict(nh=(6, back[1] * .5, 15), lean=lean - 16, hx=8 + i, twist=14), 'o'))
            K.append((u + .4, dict(L, **s.arm(a, a, 1.05, None if s.two else (-20, 5, -12)), yaw=Y + 360 * turn, hy=hy - 9 - deep, hx=15 + min(5, i * 1.2), lean=lean + (5 if i == len(q) - 1 else 0), twist=-42, vx=8, head=-8 if head is None else head), 'l'))
        K.append((q[-1] + hold, dict(hx=18, vx=1), 'o')); return s.end(k, K, [(u - 2, u + 3) for u in q])

    def spin(s, k, turns=2, y=2, low=0, wtilt=0, rise=0, finish=None, lean=8, rot=0):
        """The weapon runs level round a turning body; a last blow may follow."""
        m = s.m(k); H = m['hits'] or [[s.first(k), s.first(k) + 12, 0]]; t0, t1 = H[0][0], (H[0][1] if len(H) > 1 or H[0][2] or not finish else H[0][0]); air = m['air']; hy = s.S['hy']; Y = s.S['yaw']; up = max(1.6, t0 * .6); t1 = max(t1, t0 + 7); K = [(0, {}), (up, dict(s.legs(air, 0), **s.arm(170, 176), hy=hy - 7 - low * .6, lean=lean - 4, twist=34, face='a'), 'o')]; q = 4 * turns
        for i in range(1, q + 1):
            f = 90 * i; c = cos(f); p = 180 + f; e = {} if not air else dict(np=20, fp=50); h = 15 if air else 0
            K.append((up + 1 + (t1 - up - 1) * i / q, dict(yaw=Y - f, nh=(23 * cos(p), y + 2 * sin(f * 1.5), 19 * sin(p) + 1), fh=(-17 * cos(p), y + 3, -15 * sin(p)), w=wtilt * cos(p) + 0, wz=p, lean=lean, hy=hy - 5 - low + rise * i / q, hx=6 * i / q, nf=(14 * c, h + 3 + 3 * abs(sin(f)), 6 * c), ff=(-16 * c, h * .6 + 1.5 * abs(c), -6 * c), rot=rot * i / q, face='a', **e), 'l'))
        base = dict(yaw=Y - 360 * turns, wz=180 + 360 * turns)
        if finish and len(H) > 1:
            u = H[1][0]; a0, a1 = finish; d = 1 if a1 > a0 else -1; K.append((t1 + (u - t1) * .5, dict(s.legs(air, 0), **base, **{**s.arm(a0, a0 - d * 44), 'wz': 360 * turns}, lean=-12, hy=hy, twist=34), 'o')); K.append((u + 1, dict(s.legs(air, 1), **s.arm(a0 + (a1 - a0) * .62, a0 + (a1 - a0) * .62), wz=360 * turns, lean=32, hx=14, hy=hy - 8, twist=-34, vx=6), 'l')); K.append((u + 5, dict(**s.arm(a1, a1 + d * 28, .94), lean=36), 'o')); K.append((u + 12, {}))
            return s.end(k, K, [(up, t1), (u - 3, u + 5)])
        K.append((t1 + 5, dict(**base, nh=(-14, y, 13), fh=(17, 6, -6), lean=lean + 6, hy=hy - 6 - low, nf=(20, 0, 6), ff=(-20, 0, -6)), 'o')); return s.end(k, K, [(up, t1 + 2)])

    # ------------------------------------------------------------------ head over heels, falling, rising
    def wheel(s, k, turns=2, a=0, finish=None):
        """Somersaults with the weapon out like a spoke."""
        m = s.m(k); H = m['hits']; t0, t1 = H[0][0], H[0][1]; hy = s.S['hy']; up = max(1.5, t0 * .6); K = [(0, {}), (up, dict(hy=hy, lean=30, nf=(14, 22, 7), ff=(2, 20, -6), np=20, fp=46, **s.arm(100 + a, 130 + a, .9), face='a'), 'o')]; q = 4 * turns
        for i in range(1, q + 1): K.append((up + (t1 + 1 - up) * i / q, dict(rot=-360 * turns * i / q, lean=40, nf=(12, 25, 7), ff=(5, 23, -6), **s.arm(20 + a, 20 + a, 1.05)), 'l'))
        if len(H) > 1 or finish:
            u = H[-1][0] if len(H) > 1 else t1 + 6; a0, a1 = finish or (110, -60); K.append((max(t1 + 1.2, u - 4), dict(**s.arm(a0, a0 + 44), lean=-14, nf=(16, 18, 7), ff=(-8, 12, -6)), 'o')); K.append((u + 1, dict(**s.arm(a0 + (a1 - a0) * .62), lean=34, nf=(18, 10, 7), ff=(-20, 14, -6), fp=62, twist=-30), 'l')); K.append((u + 5, dict(**s.arm(a1, a1 - 26, .94)), 'o'))
        return s.end(k, K, [(up, t1 + 1)] + ([(u - 3, u + 4)] if len(H) > 1 or finish else []))

    def drill(s, k, turns=3, a=0, tilt=80):
        """The body lies along its own path and bores forwards."""
        m = s.m(k); q = s.times(k); t0, t1 = q[0], max(q[-1], q[0] + 8); Y = s.S['yaw']; hy = s.S['hy']; up = max(1.5, t0 * .6); K = [(0, {}), (up, dict(hy=hy - 6, lean=18, nh=(-10, 2, 14), fh=(14, -4, -6), w=a + 10, twist=36, nf=(10, 8, 6), ff=(-16, 4, -6), fp=40, face='a'), 'o')]
        for i in range(0, 4 * turns + 1): K.append((t0 - 1 + (t1 - t0 + 2) * i / (4 * turns), dict(rot=-tilt + 14, lean=16, yaw=Y + 90 * i, nh=(6 + 3 * cos(90 * i), 25, 9 * cos(90 * i)), fh=(-4, -16, -8 * cos(90 * i)), w=a + tilt - 14 + 0, nf=(5, 0, 5 * cos(90 * i)), ff=(-3, 6, -5 * cos(90 * i)), np=50, fp=62, oy=4), 'l'))
        K.append((t1 + 6, dict(rot=0, oy=0, lean=30, hy=hy - 8, nh=(18, -6, 13), fh=(-15, 6, -11), w=a - 10, nf=(24, 0, 6), ff=(-20, 0, -6), np=0, fp=30), 'o')); return s.end(k, K, [(t0 - 1, t1 + 2)])

    def dive(s, k, mode='stab', a=-82, lean=10, flip=1, legs=None):
        """Up for a breath, over, then straight down and held until the ground comes."""
        m = s.m(k); t = s.first(k); n = m['n']; hy = s.S['hy']; F = -360 if flip else 0; K = [(0, {}), (t * .55, dict(hy=hy, lean=-10 if not flip else 34, head=-8, rot=F * .5, **s.arm(120, 150, .95), nf=(14, 24, 7), ff=(2, 21, -6), np=16, fp=44, face='a'), 'o')]
        if mode == 'stab': g = dict(nh=(8, -20, 12), fh=(5, -14, -3) if not s.two else s.off((8, -20, 12), a), w=a, lean=lean + 12, nf=(9, 24, 7), ff=(-9, 27, -6), np=30, fp=66)
        elif mode == 'kick': g = dict(**s.arm(150, 160, .9, (-14, 14, -10)), lean=-16, nf=(20, -7, 7), ff=(-6, 24, -6), np=34, fp=70, nk=(.8, .5, .3))
        elif mode == 'knees': g = dict(**s.arm(96, 100, 1., (-4, 22, -8)), lean=6, nf=(13, 14, 7), ff=(9, 11, -6), np=52, fp=60)
        else: g = dict(**s.arm(-24, -36, 1.), lean=40, nf=(2, 22, 7), ff=(-18, 24, -6), np=30, fp=66)
        if legs: g.update(legs)
        K.append((t, dict(g, rot=F, vy=-10), 'l'))
        for i in range(1, 6): K.append((t + (n - t) * i / 6, dict(lean=g['lean'] + (1.6 if i % 2 else -1.6), hx=.8 * (-1) ** i)))
        K.append((n, dict(g, rot=F, vy=-10))); return Anim(s.A, n, [(round(x[0], 2),) + tuple(x[1:]) for x in K], trail=[(t * .5, t + 3)], tcol=s.tcol)

    def rise(s, k, turns=1, a0=-100, a1=80, arms=None, kick=0):
        """Up off nothing: a turn about the long axis with the weapon climbing ahead."""
        m = s.m(k); t = s.first(k); t1 = max(s.times(k)[-1], t + 6); hy = s.S['hy']; Y = s.S['yaw']; K = [(0, {}), (max(1.5, t * .6), dict(hy=hy - 9, lean=26, **s.arm(a0, a0 - 30, .95), nf=(13, 17, 7), ff=(-3, 15, -6), np=10, fp=40, twist=24, face='a'), 'o')]
        for i in range(1, 4 * turns + 1):
            u = i / (4 * turns); f = 90 * i; c = cos(f); e = arms or s.arm(a0 + (a1 - a0) * min(1, u * 1.4), a0 + (a1 - a0) * min(1, u * 1.4) + 10, 1.03); K.append((t + (t1 + 1 - t) * (i - 1) / max(1, 4 * turns - 1), dict(e, yaw=Y + f, nh=(e['nh'][0] * (.4 + .6 * c), e['nh'][1], e['nh'][2] * (1 if c > -.3 else -1)), hy=hy + 3, lean=2, nf=(7 * c + 4, 6 + 8 * kick, 6 * c), ff=(-8 * c, 0, -6 * c), np=40, fp=62, vy=8), 'l'))
        K.append((t1 + 6, dict(**(arms or s.arm(a1 + 8, a1 + 18, .97)), lean=-8, head=-8, nf=(12, 16, 7), ff=(-8, 4, -6)), 'o')); return s.end(k, K, [(t - 2, t1 + 2)])

    # ------------------------------------------------------------------ hands and feet
    def kick(s, k, to=(52, 46), frm=(20, 14), lean=(4, -22), turn=0, arms=None, hold=5, low=0, second=None):
        """The leg does the work: knee up, foot out, body falling away from it."""
        m = s.m(k); q = s.times(k); t = q[0]; air = m['air']; hy = s.S['hy']; Y = s.S['yaw']; up = max(1.6, t * .55); o = 12 if air else 0; K = [(0, {}), (up, dict(hy=hy - 2 - low, hx=2, lean=lean[0], twist=26, nf=(frm[0], frm[1] + o, 7), np=22, ff=(-6, o * .8, -6), nh=(6, -4, 15), fh=(12, 2, -6), w=130, face='a'), 'o')]
        if turn: K += [(up + (t - up) * i / 4, dict(yaw=Y - 90 * i * turn, nf=(16 * cos(90 * i), 14 + o + 6 * i, 9 * cos(90 * i)), ff=(-6 * cos(90 * i), o * .8, -6 * cos(90 * i)), nh=(8 * cos(90 * i), 2, 12 * cos(90 * i)), fh=(-8 * cos(90 * i), 2, -12 * cos(90 * i)), lean=lean[0]), 'l') for i in range(1, 4)]
        for i, u in enumerate(q):
            g = to if i % 2 == 0 or not second else second; last = i == len(q) - 1
            if i: K.append((u - max(1.5, (u - q[i - 1]) * .48), dict(nf=(frm[0] + 4, frm[1] + 12 + o, 8), np=24, lean=lean[0] - 4, hx=8 + i), 'o'))
            K.append((u + .4, dict(nf=(g[0] + (4 if last else 0), g[1] + o * .4, 8), np=-46 if g[1] > 26 else -14, nk=(.25, 1, .6), ff=(-4, o * .7, -6), fp=20, hx=13 + min(6, i * 1.4), hy=hy + 1 - low, lean=lean[1] - (5 if last else 0), twist=-34, yaw=Y - 360 * turn, **(arms or dict(nh=(-13, -2, 14), fh=(14, 6, -8), w=190)), vx=6), 'l'))
        K.append((q[-1] + hold, dict(hx=15), 'o')); K.append((q[-1] + hold + 5, dict(nf=(24, 10 + o, 7), np=16, lean=8, nk=(1, .2, .25), yaw=Y - 360 * turn, twist=0))); return s.end(k, K, [])

    def palm(s, k, y=0, both=True, back=(-10, -4), lean=(-8, 30), low=0, hold=None, shake=1.6, w1=None, turn=0):
        """Drawn in to the hip, then given out through the hands, and held against the push of it."""
        m = s.m(k); t = s.first(k); q = s.times(k); t1 = hold or max(q[-1], t + 6); air = m['air']; hy = s.S['hy']; Y = s.S['yaw']; up = max(1.8, t * .62); w = s.S['w']; K = [(0, {}), (up * .5, dict(hy=hy - 3, lean=6, nh=(10, -10, 14), fh=(12, -9, -4), twist=0, face='a')), (up, dict(s.legs(air, 0), nh=(back[0], back[1], 15), fh=(back[0] + 4, back[1] - 3, 2) if both else (-14, 12, -10), w=w1 if w1 is not None else 150, hy=hy - 8 - low, hx=-6, lean=lean[0], twist=44, face='a' if t < 14 else 'z'), 'o')]
        if turn: K += [(up + (t - up) * i / 4, dict(yaw=Y - 90 * i, nh=(12 * cos(180 + 90 * i), -2, 14 * cos(90 * i)), fh=(12 * cos(180 + 90 * i), -4, -6 * cos(90 * i)), nf=(14 * cos(90 * i), 4, 6 * cos(90 * i)), ff=(-15 * cos(90 * i), 0, -6 * cos(90 * i))), 'l') for i in range(1, 4)]
        g = dict(nf=(20, 14, 7), ff=(-18, 13, -6), np=4, fp=60) if air else dict(nf=(32, 0, 6), ff=(-24, 3, -6), np=0, fp=42); K.append((t + .6, dict(g, nh=(25, y - 1, 9), fh=(26, y - 4, -4) if both else (-17, 8, -12), w=(w1 if w1 is not None else 90), yaw=Y - 360 * turn, hy=hy - 9 - low, hx=13, lean=lean[1], twist=-14 if both else -40, face='a', vx=7), 'l'))
        i = 0; u = t + 4
        while u < t1: K.append((u, dict(hx=10.5 + (shake if i % 2 else -shake), lean=lean[1] - 3 + (1.5 if i % 2 else 0), nh=(24 + (i % 2), y - 1 + (i % 2), 9), vx=-3))); u += 5; i += 1
        K.append((t1 + 2, dict(hx=15, lean=lean[1] + 5, nh=(27, y, 9)), 'o')); K.append((t1 + 8, dict(hx=12, vx=0))); return s.end(k, K, [])

    def throw(s, k, over=True, times=None, up=0, weapon=False, turn=0):
        """Something leaves the hand: over the shoulder, or from below. Repeats when several go."""
        m = s.m(k); q = times or m['spawn'] or [s.first(k)]; q = [x for i, x in enumerate(q) if i == 0 or x - q[i - 1] > 2]; air = m['air']; hy = s.S['hy']; Y = s.S['yaw']; K = [(0, {})]; tr = []
        for i, t in enumerate(q):
            p = q[i - 1] + 1.6 if i else 0; far = not weapon and i % 2 == 0 or (not weapon and not over); wu = p + (t - p) * .58; e = dict(yaw=Y + 360 * turn * i / max(1, len(q))) if turn else {}
            if weapon: a, b = (s.arm(128, 168), s.arm(12 + up, -8 + up, 1.04)) if over else (s.arm(-120, -160), s.arm(24 + up, 40 + up, 1.04)); tr.append((wu, t + 2))
            elif over: a, b = (dict(fh=(-13, 17, -10), nh=(16, 2, 14), w=60), dict(fh=(25, 3 + up * .3, -4), nh=(-10, -4, 14), w=170)) if far else (dict(nh=(-12, 17, 14), fh=(16, 2, -6), w=140), dict(nh=(26, 3 + up * .3, 12), fh=(-14, 0, -10), w=20))
            else: a, b = dict(fh=(-12, -18, -10), nh=(14, 4, 14), w=70), dict(fh=(22, 14 + up * .3, -4), nh=(-9, -8, 14), w=196)
            K.append((wu, dict(s.legs(air, 0), **a, **e, hy=hy - 4, hx=-3 + i, lean=-10 if over else 20, twist=-30 if far else 34, face='a'), 'o')); K.append((t, dict(s.legs(air, 1), **b, hy=hy - 6, hx=8 + i, lean=26 if over else 6, twist=26 if far else -34, vx=4), 'l'))
        K.append((q[-1] + 4, dict(lean=30 if over else 0, hx=9 + len(q)), 'o')); K.append((q[-1] + 10, {})); return s.end(k, K, tr)

    def ground(s, k, deep=1, weapon=False, both=False):
        """Down on one knee, the hand or the weapon driven into the floor; the shock comes back up the arm."""
        t = s.first(k); hy = s.S['hy']; up = max(2, t * .6); w = -84; a = s.arm(104, 110, 1.) if weapon else dict(fh=(6, 25, -5), nh=(8, 24, 13) if both else (-9, -6, 14), w=100 if both else 200)
        b = dict(nh=(17, -20, 11), w=w, fh=s.off((17, -20, 11), w) if s.two else (15, -21, -2)) if weapon else dict(fh=(19, -23, -3), nh=(16, -23, 10) if both else (-12, 8, 14), w=30 if both else 168)
        K = [(0, {}), (up, dict(a, hy=hy + 4, hx=-1, lean=-13, head=-12, nf=(12, 5, 6), ff=(-15, 0, -6), np=-6, fp=16, twist=16, face='a'), 'o'), (t + .5, dict(b, hy=hy - 17 * deep, hx=7, lean=38, head=-4, nf=(24, 0, 6), ff=(-17, 1, -6), np=0, fp=66, twist=-14, vy=-8), 'i'), (t + 4, dict(hy=hy - 15 * deep, lean=33), 'o'), (t + 9, dict(hy=hy - 16.5 * deep, lean=35)), (t + 15, {})]
        return s.end(k, K, [(up, t + 2)] if weapon else [])

    def raise_(s, k, weapon=True, far=(-18, 10, -12), hold=None, crouch=1, spread=0, tip=0):
        """Gathered low, then thrown open to the sky and kept there."""
        t = s.first(k); q = s.times(k); t1 = hold or max(q[-1], t + 9); m = s.m(k); air = m['air']; hy = s.S['hy']; up = max(2, t * .6); K = [(0, {}), (up, dict(s.legs(air, 0), hy=hy - 11 * crouch, lean=28, head=10, nh=(9, -14, 13), fh=(10, -12, -3), w=30, twist=18, face='z' if t > 9 else 'a'), 'o'), (t + 1, dict(hy=hy + 4, lean=-11, head=-15, **({**s.arm(88 + tip, 90 + tip, 1.05), 'fh': s.off((2, 25, 13), 90) if s.two else far} if weapon else dict(nh=(-12, 8, 14) if not spread else (17, 17, 15), fh=(8, 26, -5) if not spread else (-19, 15, -12), w=170 if not spread else 60)), nf=(14, 0, 6), ff=(-14, 0, -6), np=8, fp=26, twist=-12, face='a', vy=7), 'o')]
        i = 0; u = t + 7
        while u < t1: K.append((u, dict(lean=-9 + 3 * (i % 2), hy=hy + 2 - 1.6 * (i % 2)))); u += 7; i += 1
        K.append((t1 + 6, dict(hy=hy + 1, vy=0))); return s.end(k, K, [(up, t + 3)] if weapon else [])

    def ward(s, k, weapon=True, turn=0, strike=None):
        """A stance that waits for the blow: down, set, breathing, eyes up."""
        m = s.m(k); n = m['n']; hy = s.S['hy']; Y = s.S['yaw']; g = dict(**(dict(nh=(19, 3, 12), w=98, fh=s.off((19, 3, 12), 98) if s.two else (17, 8, -3)) if weapon else dict(nh=(17, 6, 13), fh=(19, 9, -4), w=110)), hy=hy - 8, hx=-2, lean=-3, twist=10, nf=(16, 0, 6), ff=(-22, 0, -6), fp=8, face='a'); K = [(0, {}), (4, g, 'o'), (12, dict(hy=hy - 9.5, lean=-1)), (20, dict(hy=hy - 7.5, lean=-4)), (n * .72, dict(hy=hy - 9))]
        return s.end(k, K, [])

    def conduct(s, k, last=None, weapon=True, hover=6, slam=True):
        """For the great areas: gathers, rises off the ground, both arms draw circles, and everything is brought down."""
        m = s.m(k); H = m['hits'] or [[s.first(k), s.first(k) + 14, 0]]; t = H[0][0]; u = H[-1][0] if len(H) > 1 else None; hy = s.S['hy']; Y = s.S['yaw']; e = (u or t + 20) - 5; f = dict(nf=(8, hover, 6), ff=(-9, hover + 3, -6), np=34, fp=48) if hover else dict(nf=(17, 0, 6), ff=(-19, 0, -6), np=0, fp=10)
        K = [(0, {}), (t * .55, dict(hy=hy - 13, lean=34, head=16, nh=(8, -12, 13), fh=(9, -11, -4), w=40, twist=20, nf=(14, 0, 6), ff=(-16, 0, -6), face='z'), 'o'), (t, dict(f, hy=hy + 5, lean=-13, head=-16, nh=(16, 17, 15), fh=(-19, 15, -12), w=70, twist=-10, face='a', vy=8), 'o')]
        i = 0; x = t + 6
        while x < e: a = 40 + i * 75; K.append((x, dict(nh=(17 * cos(a * .5) + 2, 12 + 11 * sin(a), 14), fh=(-17 * cos(a * .4), 12 + 10 * sin(a + 140), -11), w=70 + 28 * sin(a), twist=18 * sin(a), lean=-10 + 5 * sin(a), hy=hy + 5 + 2 * sin(a * 1.3)))); x += 6; i += 1
        if u and slam: K += [(e, dict(hy=hy + 9, lean=-18, head=-14, **s.arm(100, 126, 1.05), nf=(10, hover + 6, 6), ff=(-10, hover + 8, -6)), 'o'), (u + 1, dict(hy=hy - 14, hx=7, lean=40, head=-6, nh=(19, -17, 11), fh=(17, -19, -3), w=-62, nf=(25, 0, 6), ff=(-20, 2, -6), np=0, fp=46, twist=-20, vy=-9), 'i'), (u + 6, dict(hy=hy - 12, lean=36), 'o'), (u + 12, {})]
        else: K.append((e + 8, dict(nf=(14, 0, 6), ff=(-16, 0, -6), np=0, fp=6, hy=hy - 3)))
        return s.end(k, K, [(u - 5, u + 3)] if u and slam else [])

    def grab(s, k, end='slam', a=(120, -50), jab=None, turn=0, two=None, mid=None):
        """The hands go where the other one goes: seized at arm's length, carried, then let go in the way the technique ends.
        end: slam (thrown down), swing (struck away), push (both hands), toss (up)."""
        m = s.m(k); G = m['grab']; H = [h[0] for h in m['hits']]; t1 = H[-1]; hy = s.S['hy']; Y = s.S['yaw']; K = [(0, dict(nh=(18, 0, 13), fh=(20, 2, -4), w=60, face='a')), (4, dict(hx=7, hy=hy - 4, lean=16, nh=(22, 0, 12), fh=(25, 3, -4), w=70, nf=(24, 0, 6), twist=-10), 'o')]; tr = []
        def hold(x, y):
            dx, dy = x, y + 50 - 76; d = max(1, math.hypot(dx, dy)); r = min(27, d); return (r * dx / d, r * dy / d)
        P = [g for g in G if 5 < g[0] < t1 - (6 if end in ('swing', 'push') else 0)]
        for t, x, y in P:
            hx, hy2 = hold(x, y); hi = max(0, min(1, y / 110)); e = dict(yaw=Y + 360 * turn * (t - 5) / max(1, t1 - 5)) if turn else {}
            K.append((t, dict(e, fh=(hx, hy2, -4), nh=(hx * .8 - 2, hy2 - 5, 11) if two or s.two or not jab else (-8, 2, 14), w=(math.degrees(math.atan2(hy2, hx)) + 60), hy=hy - 5 + 9 * hi, hx=4 - x * .06, lean=14 - x * .14 - 20 * hi, twist=-14 if x > 0 else 40, nf=(22, 0, 6) if x > -10 else (12, 0, 6), ff=(-19, 0, -6) if x > -10 else (-24, 0, -6), np=0, fp=12)))
        if jab:
            for i, t in enumerate(H[:-1]): K += [(t - 1.9, dict(nh=(-9, 2 + (i % 2) * 8, 14), w=jab[i % 2] + 14, twist=30, lean=6)), (t + .4, dict(**{q: v for q, v in s.arm(jab[i % 2], jab[i % 2], 1.03).items() if q != 'fh'}, twist=-24, lean=20, hx=9), 'l')]; tr.append((t - 2, t + 2))
        if end == 'slam': K += [(t1 - 2, dict(lean=30, hy=hy - 6), 'i'), (t1 + .5, dict(hy=hy - 15, hx=8, lean=46, fh=(20, -21, -3), nh=(17, -20, 11), w=-60, nf=(26, 0, 6), ff=(-20, 2, -6), fp=48, twist=-16, vy=-9), 'l'), (t1 + 6, dict(hy=hy - 13, lean=40), 'o')]
        elif end == 'back': K += [(t1 + .5, dict(hy=hy - 14, hx=-9, lean=-42, head=10, fh=(-20, -12, -6), nh=(-18, -12, 13), w=210, nf=(18, 0, 6), ff=(-26, 0, -6), twist=70, vy=-9), 'l'), (t1 + 6, dict(hy=hy - 12, lean=-36), 'o'), (t1 + 14, dict(hy=hy - 6, lean=-8, hx=-3, twist=20))]
        elif end == 'swing': K += [(t1 - 4, dict(**s.arm(a[0], a[0] + (46 if a[1] < a[0] else -46), 1.), lean=-14, hx=0, hy=hy - 2, twist=36, nf=(16, 4, 6), np=-6), 'o'), (t1 + .5, dict(**s.arm(a[0] + (a[1] - a[0]) * .62), hy=hy - 9, hx=16, lean=34, twist=-36, nf=(35, 0, 6), ff=(-21, 3, -6), np=0, fp=42, vx=8), 'l'), (t1 + 5, dict(**s.arm(a[1], a[1] + (a[1] - a[0]) * .2, .94), lean=38), 'o')]; tr.append((t1 - 4, t1 + 4))
        elif end == 'push': K += [(t1 - 4, dict(nh=(-9, -4, 14), fh=(-6, -7, 2), w=60, hy=hy - 9, hx=-3, lean=0, twist=40), 'o'), (t1 + .5, dict(nh=(26, 0, 9), fh=(27, -3, -4), w=90, hx=16, hy=hy - 9, lean=32, twist=-12, nf=(35, 0, 6), ff=(-23, 3, -6), fp=44, vx=8), 'l'), (t1 + 6, dict(hx=17), 'o')]
        elif end == 'toss': K += [(t1 - 3, dict(hy=hy - 11, lean=26, fh=(18, -8, -4), nh=(16, -10, 12)), 'o'), (t1 + .5, dict(hy=hy + 6, lean=-16, head=-14, fh=(13, 25, -4), nh=(10, 25, 12), w=96, nf=(15, 0, 6), ff=(-14, 0, -6), np=14, fp=36, vy=8), 'l'), (t1 + 7, dict(lean=-10), 'o')]
        elif end == 'kick': K += [(t1 - 4, dict(hy=hy - 1, lean=4, nf=(18, 20, 7), np=24, ff=(-4, 0, -6), nh=(4, -2, 15), fh=(12, 4, -6), w=130, twist=26), 'o'), (t1 + .5, dict(hx=15, lean=-26, nf=(54, 44, 8), np=-46, nk=(.25, 1, .6), nh=(-13, -2, 14), fh=(14, 6, -8), w=190, twist=-34, vx=7), 'l'), (t1 + 6, {}), (t1 + 12, dict(nf=(24, 8, 7), np=14, nk=(1, .2, .25), lean=8))]
        K.append((t1 + 15, {})); K.sort(key=lambda q: q[0]); return s.end(k, K, tr)
