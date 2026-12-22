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


# Ordered dithering, 4 by 4.
BY = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16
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
