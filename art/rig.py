"""Posed 3D volumes + simulated cloth/hair -> toon ramp -> low-res pixel sprite.

Axes: x forward (screen right), y up, z toward the viewer. One unit is one sprite pixel.
"""
import math
import numpy as np

W, H, OX, OY = 300, 230, 130, 196          # sprite canvas and the pixel that is the ground point
F = np.float32
LIGHT = np.array([-.42, .74, .53], F); LIGHT /= np.linalg.norm(LIGHT)
XS, YS = np.meshgrid(np.arange(W, dtype=F) + .5 - OX, OY - (np.arange(H, dtype=F) + .5))


class Canvas:
    """Depth, normal and material buffers with a few volumetric primitives."""

    def __init__(self, w=W, h=H, ox=OX, oy=OY, k=1.0):
        self.w, self.h, self.ox, self.oy, self.k = w, h, ox, oy, k
        self.XS, self.YS = (XS, YS) if (w, h, ox, oy) == (W, H, OX, OY) else np.meshgrid(np.arange(w, dtype=F) + .5 - ox, oy - (np.arange(h, dtype=F) + .5))
        self.z = np.full((h, w), -9999, F)
        self.n = np.zeros((h, w, 3), F)
        self.m = np.zeros((h, w), np.int16)

    def _win(self, x0, x1, y0, y1):
        a, b = max(0, int(math.floor(x0 + self.ox))), min(self.w, int(math.ceil(x1 + self.ox)) + 1)
        c, d = max(0, int(math.floor(self.oy - y1))), min(self.h, int(math.ceil(self.oy - y0)) + 1)
        return (slice(c, d), slice(a, b)) if a < b and c < d else None

    def _put(self, s, hit, z, nx, ny, nz, m):
        u = hit & (z > self.z[s])
        self.z[s] = np.where(u, z, self.z[s])
        n = self.n[s]; n[u] = np.stack([nx, ny, nz], -1)[u]
        self.m[s] = np.where(u, m, self.m[s])

    def cap(self, a, b, ra, rb, m, sq=1.0):
        """Tapered capsule drawn as a dense run of spheres. sq flattens it in depth."""
        a, b = np.asarray(a, F) * self.k, np.asarray(b, F) * self.k; ra, rb = ra * self.k, rb * self.k; r = max(ra, rb) + 1
        s = self._win(min(a[0], b[0]) - r, max(a[0], b[0]) + r, min(a[1], b[1]) - r, max(a[1], b[1]) + r)
        if s is None: return self
        X, Y = self.XS[s], self.YS[s]; k = max(2, int(np.linalg.norm(b - a) / 1.1) + 1)
        t = np.linspace(0, 1, k, dtype=F)[:, None, None]
        cx, cy, cz, rr = (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, ra + (rb - ra) * t)
        dx, dy = X - cx, Y - cy; q = rr * rr - dx * dx - dy * dy; h = np.sqrt(np.maximum(q, 0))
        z = np.where(q > 0, cz + h * sq, -9999); i = z.argmax(0)[None]
        g = lambda v: np.take_along_axis(np.broadcast_to(v, z.shape), i, 0)[0]
        zz = g(z); nx, ny, nz, rr = g(dx), g(dy), g(h), g(rr)
        l = np.maximum(np.sqrt(nx * nx + ny * ny + nz * nz), 1e-3)
        self._put(s, zz > -9000, zz, nx / l, ny / l, nz / l, m); return self

    def ell(self, c, r, m, rot=0.0):
        """Ellipsoid rotated in the picture plane."""
        c, r = np.asarray(c, F) * self.k, np.asarray(r, F) * self.k; R = max(r) + 1; s = self._win(c[0] - R, c[0] + R, c[1] - R, c[1] + R)
        if s is None: return self
        X, Y = self.XS[s] - c[0], self.YS[s] - c[1]; co, si = math.cos(rot), math.sin(rot)
        u, v = X * co + Y * si, -X * si + Y * co; q = 1 - (u / r[0]) ** 2 - (v / r[1]) ** 2
        w = np.sqrt(np.maximum(q, 0)) * r[2]
        nu, nv, nz = u / r[0] ** 2, v / r[1] ** 2, w / r[2] ** 2
        nx, ny = nu * co - nv * si, nu * si + nv * co; l = np.maximum(np.sqrt(nx * nx + ny * ny + nz * nz), 1e-4)
        self._put(s, q > 0, c[2] + w, nx / l, ny / l, nz / l, m); return self

    def tri(self, a, b, c, na, nb, nc, m, back=None):
        """Smooth-shaded triangle; `back` is the material seen from behind."""
        a, b, c = a * self.k, b * self.k, c * self.k; s = self._win(min(a[0], b[0], c[0]), max(a[0], b[0], c[0]), min(a[1], b[1], c[1]), max(a[1], b[1], c[1]))
        if s is None: return self
        X, Y = self.XS[s], self.YS[s]; d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(d) < 1e-3: return self
        u = ((b[1] - c[1]) * (X - c[0]) + (c[0] - b[0]) * (Y - c[1])) / d
        v = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (Y - c[1])) / d; w = 1 - u - v
        hit = (u >= -.04) & (v >= -.04) & (w >= -.04)
        n = [u * na[i] + v * nb[i] + w * nc[i] for i in range(3)]
        l = np.maximum(np.sqrt(n[0] ** 2 + n[1] ** 2 + n[2] ** 2), 1e-4); f = np.where(n[2] < 0, -1, 1)
        mm = np.where(n[2] < 0, back if back is not None else m, m)
        self._put(s, hit, u * a[2] + v * b[2] + w * c[2], n[0] / l * f, n[1] / l * f, n[2] / l * f, mm); return self

    def shade(self, pal, outline=(20, 16, 32), lo=.16, hi=.70, flat=()):
        """Three hard tones, one screen-space shadow, inner contour lines and an outer outline."""
        hit = self.z > -9000; li = self.n @ LIGHT; pal = np.asarray(pal, np.uint8)
        sh = np.zeros((self.h, self.w), bool); kk = self.k
        for t in (3, 5, 7.5, 10.5, 14):                       # march the height field toward the light
            dx, dy = int(round(LIGHT[0] * t * kk)), int(round(-LIGHT[1] * t * kk))
            sh |= np.roll(self.z, (-dy, -dx), (0, 1)) > self.z + (LIGHT[2] * t + 2.6) * kk
        tone = np.where(li > hi, 2, np.where(li > lo, 1, 0)); tone = np.where(sh, 0, tone)
        for k in flat: tone = np.where(self.m == k, np.maximum(tone, 1), tone)
        img = np.zeros((self.h, self.w, 4), np.uint8)
        img[hit, :3] = pal[self.m[hit], tone[hit]]; img[hit, 3] = 255
        out = np.zeros_like(hit)
        for d in ((0, 1), (1, 0), (0, -1), (-1, 0)):
            nb = np.roll(self.z, d, (0, 1)); e = hit & (nb - self.z > 4.2 * min(kk, 1.7)) & (nb > -9000)
            img[e, :3] = (pal[self.m[e], 0] * .5).astype(np.uint8); r = np.roll(hit, d, (0, 1)); r[0 if d[0] > 0 else -1 if d[0] < 0 else slice(None), 0 if d[1] > 0 else -1 if d[1] < 0 else slice(None)] = False; out |= r
        img[out & ~hit] = (*outline, 255)
        return img


# ---------------------------------------------------------------- skeleton

def rz(p, a, o=(0, 0)):
    c, s = math.cos(math.radians(a)), math.sin(math.radians(a)); x, y = p[0] - o[0], p[1] - o[1]
    return np.array([o[0] + x * c - y * s, o[1] + x * s + y * c, p[2]], float)


def ik(a, t, l1, l2, pole):
    """Two-bone IK. Returns the middle joint and the reachable end."""
    a, t = np.asarray(a, float), np.asarray(t, float); d = t - a; L = np.linalg.norm(d) or 1e-6; u = d / L
    L = min(max(L, abs(l1 - l2) + .5), l1 + l2 - .15); e = a + u * L
    x = (l1 * l1 - l2 * l2 + L * L) / (2 * L); h = math.sqrt(max(0, l1 * l1 - x * x))
    p = np.asarray(pole, float); p = p - u * (p @ u); n = np.linalg.norm(p); p = p / n if n > 1e-4 else np.array([0, 0, 1.])
    return a + u * x + p * h, e


BASE = dict(ox=0, oy=0, hx=0, hy=45, lean=6, yaw=34, twist=0, head=0, nh=(20, -12, 14), fh=(12, -14, -12),
            nf=(12, 0, 6), ff=(-16, 0, -6), np=0, fp=0, rot=0, w=30, wz=0, vx=0, vy=0, face='n', nk=(1, .2, .25), fk=(1, .2, -.1),
            ne=(-.5, -1, .5), fe=(-.6, -1, -.5), pull=0)


def mix(a, b, t):
    if isinstance(a, tuple): return tuple(mix(x, y, t) for x, y in zip(a, b))
    if isinstance(a, str): return b if t >= .5 else a
    return a + (b - a) * t


EASE = {'l': lambda t: t, 'io': lambda t: t * t * (3 - 2 * t), 'o': lambda t: 1 - (1 - t) ** 3, 'i': lambda t: t * t * t,
        'o2': lambda t: 1 - (1 - t) ** 2, 's': lambda t: 0 if t < 1 else 1,
        'b': lambda t: 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2}


class Anim:
    """keys: [(tick, pose changes, ease into this key)]. Changes accumulate from key to key."""

    def __init__(self, stance, total, keys, step=3, loop=False, trail=(), cuts=None, tcol='w'):
        self.total, self.loop, self.trail, self.tcol = total, loop, trail, tcol
        cur = {**BASE, **stance}; self.keys = []
        for k in keys:
            cur = {**cur, **k[1]}; self.keys.append((k[0], cur, k[2] if len(k) > 2 else 'io'))
        if loop: self.keys.append((total, self.keys[0][1], 'io'))
        self.cuts = cuts or list(range(0, total, step))       # the ticks at which a new drawing starts

    def at(self, t):
        ks = self.keys
        if t <= ks[0][0]: return ks[0][1]
        for (t0, a, _), (t1, b, e) in zip(ks, ks[1:]):
            if t <= t1:
                u = EASE[e]((t - t0) / max(1e-6, t1 - t0)); return {k: mix(a[k], b[k], u) for k in a}
        return ks[-1][1]


class Rig:
    thigh, shin, arm, fore, spine, neck = 21.5, 21.5, 14.5, 14.5, 21, 18.5
    shw, hipw = 9.0, 4.4

    def joints(self, p):
        J = {}; hip = np.array([p['hx'], p['hy'], 0.]); le = math.radians(p['lean'])
        ya = math.radians(p['yaw'] + p['twist']); yh = math.radians(p['yaw'] * .75)
        up = np.array([math.sin(le), math.cos(le), 0]); J['hip'] = hip; J['up'] = up
        J['ch'] = ch = hip + up * self.spine; hl = math.radians(p['lean'] * .45 + p['head'])
        J['hd'] = ch + np.array([math.sin(hl), math.cos(hl), 0]) * self.neck + np.array([2.2, 0, 1.5]); J['ha'] = p['head'] + p['lean'] * .35
        f = np.array([math.cos(ya), 0, math.sin(ya)]); s = np.array([-math.sin(ya), 0, math.cos(ya)])
        f = f - up * (f @ up); f /= np.linalg.norm(f)
        J['f'], J['s'] = f, s; sn, sf = ch + s * self.shw + up * 4, ch - s * self.shw + up * 4
        J['ns'], J['fs'] = sn, sf
        J['ne'], J['nh'] = ik(sn, ch + np.array(p['nh'], float), self.arm, self.fore, p['ne'])
        J['fe'], J['fh'] = ik(sf, ch + np.array(p['fh'], float), self.arm, self.fore, p['fe'])
        h = np.array([-math.sin(yh), 0, math.cos(yh)]) * self.hipw; J['nl'], J['fl'] = hip + h, hip - h
        for k, q, pk in (('n', 'np', 'nk'), ('f', 'fp', 'fk')):
            t = np.array(p[k + 'f'], float); a = math.radians(p[q]); ank = t + np.array([-math.sin(a) * 3, 4.2 + abs(math.sin(a)) * 3, 0])
            J[k + 'k'], e = ik(J[k + 'l'], ank, self.thigh, self.shin, p[pk]); J[k + 'a'] = e
            J[k + 't'] = e + np.array([math.cos(a) * 7.5, -2.2 * math.cos(a) - math.sin(a) * 7.5, .6]); J[k + 'q'] = e + np.array([-math.cos(a) * 1.2, -2.0, 0])
        wa = math.radians(p['w']); J['wd'] = np.array([math.cos(wa) * math.cos(math.radians(p['wz'])), math.sin(wa) * math.cos(math.radians(p['wz'])), math.sin(math.radians(p['wz']))])
        o = (p['hx'], p['hy'] + 6)
        for k in list(J):
            v = J[k]
            if k in ('up', 'f', 's', 'wd'): J[k] = rz(v, p['rot'])
            elif k != 'ha': J[k] = rz(v, p['rot'], o) + np.array([p['ox'], p['oy'], 0.])
        J['rot'] = p['rot']; J['p'] = p; return J

    # -- cloth and hair --------------------------------------------------
    rings = ()       # (name, anchor fn, [angles], segments, seg length, flare, closed)
    strands = ()     # (offset in head space, rest direction, segments, seg length, r0, r1, stiffness)

    def _anchors(self, J, ring):
        c, r1, r2, drop = ring['at'](J); f, s, u = J['f'], J['s'], J['up']; out = []
        for a in ring['ang']:
            a = math.radians(a); d = f * math.cos(a) * r1 + s * math.sin(a) * r2; out.append((c + d - u * drop, d / (np.linalg.norm(d) or 1)))
        return out

    def _limbs(self, J): return [(J['nl'], J['nk'], 8.6), (J['nk'], J['na'], 6.6), (J['fl'], J['fk'], 8.6), (J['fk'], J['fa'], 6.6)]

    def reset(self, J):
        self.S = []
        for r in self.rings:
            A = self._anchors(J, r); P = np.array([[a + (d * r['flare'] - J['up']) * r['len'] * i for i in range(r['seg'] + 1)] for a, d in A]); self.S.append([P, P.copy()])
        self.Hs = []
        for st in self.strands:
            P = self._rest(J, st); self.Hs.append([P, P.copy()])

    def _rest(self, J, st):
        off, d, n, l = st[0], st[1], st[2], st[3]; a = -J['ha'] + J['rot']; pts = [np.array(off, float)]; ang = d[0]
        for i in range(n): r = math.radians(ang + d[1] * i); pts.append(pts[-1] + np.array([math.cos(r), math.sin(r), d[2]]) * l)
        return np.array([J['hd'] + rz(q, a) for q in pts])

    def step(self, J, sub=2):
        p = J['p']; wind = np.array([-p['vx'], -p['vy'], 0.]) ; limbs = self._limbs(J)
        for r, S in zip(self.rings, self.S):
            A = self._anchors(J, r); P, Q = S
            g = np.array([0, -.42, 0]) * r.get('g', 1); L = r['len']; closed = r.get('closed')
            v = (P - Q) * .86; nw = P + v + g + (wind - v) * .045 * r.get('w', 1); Q[:] = P; P[:] = nw
            nat = [np.linalg.norm(A[i][0] + A[i][1] * r['flare'] * L - A[(i + 1) % len(A)][0] - A[(i + 1) % len(A)][1] * r['flare'] * L) for i in range(len(A))]
            for _ in range(7):
                for i, (a, d) in enumerate(A):
                    P[i, 0] = a; P[i, 1] += (a + (d * r['flare'] - J['up']) * L / math.hypot(1, r['flare']) - P[i, 1]) * .22
                for k in range(1, r['seg'] + 1):
                    d = P[:, k] - P[:, k - 1]; l = np.linalg.norm(d, axis=1, keepdims=True) + 1e-6; c = d * (1 - L / l)
                    if k == 1: P[:, k] -= c
                    else: P[:, k] -= c * .55; P[:, k - 1] += c * .45
                    m = len(A)
                    for i in range(m if closed else m - 1):
                        j = (i + 1) % m; d = P[j, k] - P[i, k]; l = np.linalg.norm(d) + 1e-6; want = nat[i] * (1 + .16 * k)
                        c = d * (1 - want / l) * (.5 if l > want else .3) * .5; P[i, k] += c; P[j, k] -= c
                if r.get('legs'):
                    for a, b, rad in limbs:
                        ba = b - a; q = P[:, 1:] - a; h = np.clip((q @ ba) / max(ba @ ba, 1e-6), 0, 1)[..., None]; dv = q - ba * h
                        l = np.linalg.norm(dv, axis=-1, keepdims=True) + 1e-6; P[:, 1:] += np.where(l < rad, dv / l * (rad - l), 0)
            if p['rot'] == 0: P[..., 1] = np.maximum(P[..., 1], 1.5)
        for st, S in zip(self.strands, self.Hs):
            R = self._rest(J, st); P, Q = S; k = st[6]; v = (P - Q) * .8
            nw = P + v + np.array([0, -.16, 0]) + (wind - v) * .05 + (R - P) * k; Q[:] = P; P[:] = nw; P[0] = R[0]
            for _ in range(4):
                P[0] = R[0]
                for i in range(1, len(P)): d = P[i] - P[i - 1]; l = np.linalg.norm(d) + 1e-6; P[i] = P[i - 1] + d / l * st[3]

    def draw_ring(self, c, r, P):
        n, k = P.shape[0], P.shape[1]; m, b, tm = r['m'], r['back'], r.get('trim'); closed = r.get('closed')
        nr = np.zeros_like(P)
        for i in range(n):
            a = P[(i + 1) % n] if closed or i < n - 1 else P[i]; e = P[i - 1] if closed or i > 0 else P[i]; du = a - e
            for j in range(k): dv = P[i, min(j + 1, k - 1)] - P[i, max(j - 1, 0)]; q = np.cross(dv, du[j]); nr[i, j] = q / (np.linalg.norm(q) or 1)
        cen = P.mean((0, 1)); sg = np.sign(((P - cen) * nr).sum(-1).mean()) or 1; nr *= sg
        for i in range(n if closed else n - 1):
            j = (i + 1) % n
            for q in range(k - 1):
                mm = tm if tm and q == k - 2 else m
                a, b2, d, e = P[i, q], P[j, q], P[j, q + 1], P[i, q + 1]; A, B, D, E = nr[i, q], nr[j, q], nr[j, q + 1], nr[i, q + 1]
                c.tri(a, b2, d, A, B, D, mm, b); c.tri(a, d, e, A, D, E, mm, b)

    def draw_hair(self, c):
        for st, (P, _) in zip(self.strands, self.Hs):
            n = len(P) - 1
            for i in range(n): c.cap(P[i], P[i + 1], st[4] + (st[5] - st[4]) * i / n, st[4] + (st[5] - st[4]) * (i + 1) / n, st[7])


TR = {'w': ((255, 255, 255), (206, 236, 255), (120, 178, 240), (66, 108, 196)), 'o': ((255, 255, 246), (255, 230, 150), (244, 158, 66), (190, 84, 40)),
      'g': ((255, 255, 250), (232, 226, 200), (170, 150, 120), (104, 86, 84))}
BY = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16


def draw_trail(img, seg, col):
    """seg: blade (base, tip) from oldest to newest. Bakes a crescent behind the figure."""
    n = len(seg) - 1
    if n < 2: return
    lay = np.full((H, W), -1, F); al = np.zeros((H, W), F)
    for i in range(n):
        (a0, t0), (a1, t1) = seg[i], seg[i + 1]
        for tri in (((a0, 0, i), (t0, 1, i), (t1, 1, i + 1)), ((a0, 0, i), (t1, 1, i + 1), (a1, 0, i + 1))):
            (a, ua, ia), (b, ub, ib), (c, uc, ic) = tri; d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
            if abs(d) < 1e-3: continue
            u = ((b[1] - c[1]) * (XS - c[0]) + (c[0] - b[0]) * (YS - c[1])) / d; v = ((c[1] - a[1]) * (XS - c[0]) + (a[0] - c[0]) * (YS - c[1])) / d; w = 1 - u - v
            hit = (u >= -.02) & (v >= -.02) & (w >= -.02); age = (u * ia + v * ib + w * ic) / n; r = u * ua + v * ub + w * uc
            up = hit & (age > lay); lay[up] = age[up]; al[up] = r[up]
    th = .06 + .62 * np.clip(lay, 0, 1) ** 1.3; k = np.where(lay >= 0, (al - (1 - th)) / np.maximum(th, .01), -1)
    dy, dx = np.indices((H, W)); by = BY[dy % 4, dx % 4]
    v = k * .75 + np.clip(lay, 0, 1) * .5; cols = np.array(TR[col], np.uint8)
    idx = np.where(v > .98, 0, np.where(v > .66, 1, np.where(v > .36, 2, 3)))
    show = (k > 0) & (lay * 1.15 + .02 > by * .55) & (img[..., 3] == 0)
    img[show, :3] = cols[idx[show]]; img[show, 3] = 255


def bake(rig, anim):
    """Runs cloth through the whole clip and returns [(start tick, RGBA, anchors)]."""
    J = rig.joints(anim.at(0)); rig.reset(J)
    for _ in range(50): rig.step(J)
    if anim.loop:
        for t in range(anim.total): rig.step(rig.joints(anim.at(t)))
    out = []; blade = []
    for t in range(anim.total):
        J = rig.joints(anim.at(t)); rig.step(J)
        for q in (.0, .34, .67): blade.append((t + q, rig.blade(rig.joints(anim.at(t + q)))))
        if t in anim.cuts:
            img = rig.draw(J)
            for a, b in anim.trail:
                if a < t <= b + 5:
                    lo = max(a, t - 5) + max(0, t - b) * .9; draw_trail(img, [s for q, s in blade if lo <= q <= min(t, b)], anim.tcol)
            out.append((t, img, J))
    return out
