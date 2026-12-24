"""How everybody stands between blows. Each stance is a silhouette of its own: nobody else may share it.
clips.py puts it in place of the plain resting pose at the start and the end of every move, so an attack always grows out of it."""
from rig import BASE

TURN = 13           # how much further the chest opens to the viewer in every clip
STANCE = {
    # a swordsman about to draw: deep lunge, blade trailing behind, open hand in front
    'newton': dict(hy=36, lean=15, yaw=58, twist=6, nh=(-9, -15, 17), fh=(19, -5, -4), nf=(22, 0, 9), ff=(-27, 0, -7), w=197, fp=14, nk=(1, .3, .7), fk=(.3, .2, -1), ne=(-.8, -.4, .8), fe=(-.2, -1, -.4), sp=8),
    # hammer over the shoulder, weight on the back foot, a cheeky tilt
    'anning': dict(hy=38.5, lean=-7, yaw=56, head=6, nh=(8, -7, 15), fh=(15, -14, 2), nf=(18, 0, 8), ff=(-11, 0, -6), w=138, np=-14, nk=(1, .3, .4), fk=(1, .2, -.7), ne=(-.6, -1, .6), fe=(-.1, -1, -.4), sp=-6),
    # a boxer on his toes: both fists high, rear heel up
    'faraday': dict(hy=38.5, lean=17, yaw=50, head=-3, nh=(15, 2, 15), fh=(12, 5, -7), nf=(17, 0, 7), ff=(-20, 0, -6), w=66, fp=34, nk=(1, .3, .4), fk=(1, .1, -.5), ne=(.1, -1, .4), fe=(.1, -1, -.5), sp=10),
    # a wall: horse stance behind the upright chest, one palm forward
    'mozi': dict(hy=32.5, lean=1, yaw=70, nh=(17, .5, 15), fh=(-15, -3, -6), nf=(22, 0, 12), ff=(-22, 0, -8), w=-88, nk=(.7, .3, 1), fk=(-.7, .3, -.9), ne=(-.7, -.7, .7), fe=(-.9, -.6, -.4)),
    # a showman: leaning back, tube held high, the other hand presenting the sky
    'galileo': dict(hy=41.5, lean=-10, yaw=58, head=-6, nh=(7, 9, 16), fh=(21, -3, -5), nf=(20, 0, 8), ff=(-12, 0, -6), w=58, np=-10, nk=(1, .2, .3), fk=(1, .2, -.6), ne=(-.7, -.8, .6), fe=(0, -1, -.4), sp=-8),
    # circles: a low bow step, ring behind the head, palm out in front
    'zhangheng': dict(hy=36, lean=4, yaw=60, twist=4, nh=(-13, 10, 15), fh=(23, 3, -5), nf=(23, 0, 9), ff=(-22, 0, -7), w=136, nk=(1, .3, .7), fk=(.2, .2, -1), ne=(-1, .1, .5), fe=(.1, -1, -.4), sp=3),
    # a crane: all the weight behind, the front toe barely down, dividers spread like a wing
    'davinci': dict(hy=39, lean=-4, yaw=54, nh=(-14, 7, 15), fh=(20, 8, -6), nf=(12, 1, 8), ff=(-9, 0, -6), w=148, np=44, nk=(1, .5, .3), fk=(1, .2, -.8), ne=(-1, -.3, .5), fe=(.1, -1, -.4), sp=-5, pull=6),
    # the lever across his back, legs planted wide
    'archimedes': dict(hy=34, lean=9, yaw=66, head=2, nh=(-3, -4, 18), fh=(24, -3, -5), nf=(24, 0, 9), ff=(-25, 0, -7), w=152, fp=6, nk=(1, .4, .9), fk=(-.4, .3, -1), ne=(.2, -1, .8), fe=(-1, -.2, -.6), sp=6),
    # a fencer: rod out along one line, the free arm arched high behind
    'franklin': dict(hy=38, lean=-3, yaw=38, nh=(24, 0, 11), fh=(-20, 21, -5), nf=(23, 0, 6), ff=(-14, 0, -7), w=14, nk=(1, .3, .2), fk=(.1, .3, -1), ne=(.1, -1, .4), fe=(-1, -.2, -.5), sp=-2),
    # a master who need not hurry: tall and narrow, the curved blade pointing at the ground, one hand behind his back
    'alhazen': dict(hy=43.5, lean=-3, yaw=54, head=3, nh=(19, -2, 14), fh=(-12, -15, -9), nf=(13, 0, 7), ff=(-11, 0, -6), w=-34, fp=10, nk=(1, .2, .3), fk=(1, .2, -.4), ne=(-.1, -1, .6), fe=(-1, -.3, -.5), sp=-4),
    # a duellist at court: upright, one long line from shoulder to point
    'lovelace': dict(hy=43, lean=-5, yaw=56, head=4, nh=(22, -1, 12), fh=(-13, -17, -8), nf=(13, 0, 5), ff=(-11, 0, -5), w=24, fp=26, nk=(1, .2, .3), fk=(1, .2, -.1), ne=(.1, -1, .5), fe=(-1, -.3, -.5), sp=-6),
    # a bear rearing up: both arms high, staff cocked over the shoulder, an open claw
    'mendeleev': dict(hy=39.5, lean=2, yaw=66, head=8, nh=(-9, 19, 16), fh=(19, 17, -4), nf=(20, 0, 11), ff=(-19, 0, -8), w=158, fp=4, nk=(1, .3, .9), fk=(-.4, .3, -1), ne=(-1, .2, .6), fe=(.6, -.8, -.4), sp=4),
    'volta': dict(hy=43.5, lean=-6, yaw=56, head=4, nh=(18, -2, 14), fh=(-9, -15, -9), nf=(15, 0, 7), ff=(-11, 0, -6), np=-8, sp=-5),
    'darwin': dict(hy=41, lean=12, yaw=58, head=-6, nh=(16, -9, 14), fh=(-6, -15, -9), nf=(13, 0, 8), ff=(-15, 0, -6), sp=8),
    'copernicus': dict(hy=44, lean=0, yaw=62, nh=(12, 3, 15), fh=(16, -6, -5), nf=(11, 0, 7), ff=(-12, 0, -6)),
}
CORE = ('hy', 'nh', 'w', 'nf')


def install(name, table):
    """Gives a table of clips its stance: the idle clip whole, every other one where it rests; and opens the chest a little everywhere."""
    if name not in STANCE: return table
    T = STANCE[name]; S = table['idle'].keys[0][1]; plus = lambda a, *b: tuple(x + y for x, y in zip(a, b)); rest = lambda p: all(p.get(k, BASE.get(k)) == S.get(k, BASE.get(k)) for k in CORE)
    zero = {k: BASE.get(k, 0) for k in T}; up = {**S, **T}; down = {**up, 'hy': T['hy'] - 1.7, 'lean': T['lean'] + 2.2, 'nh': plus(T['nh'], 0, -1.4, 0), 'fh': plus(T['fh'], 0, -1.6, 0)}; out = {}
    for n, a in table.items():
        if n == 'idle': out[n] = [(0, up, 'io'), (a.total // 2, down, 'io'), (a.total, up, 'io')]; continue
        K = []
        for t, p, e in a.keys: q = {**zero, **p}; K.append((t, {**q, **T, **({'rot': p['rot']} if p.get('rot') else {})}, e) if rest(p) and not a.loop else (t, {**q, 'yaw': q['yaw'] + TURN}, e))
        out[n] = K
    return out
