"""Every clip of both fighters. Ticks are 1/60 s and match the move timings in src/data."""
from rig import Anim
import anims_new as new
import anims_new2 as new2
import anims_new3 as new3
NS = dict(hy=43.5, lean=8, yaw=40, nh=(23, -9, 13), fh=(-14, -10, -9), nf=(15, 0, 6), ff=(-19, 0, -6), w=28, fe=(-1, -.3, -.6))
AS = dict(hy=41, lean=9, yaw=38, nh=(13, -13, 14), fh=(20, -15, 1), nf=(14, 0, 6), ff=(-17, 0, -6), w=146, fe=(.2, -1, -.3), ne=(-1, -.6, .5))


def common(S, o):
    """Clips both fighters share, shaped by their stance S and overrides o."""
    hy = S['hy']; n = {}
    n['idle'] = Anim(S, 48, [(0, {}), (24, dict(hy=hy - 1.6, lean=S['lean'] + 2, w=S['w'] - 3, nh=tuple(a + b for a, b in zip(S['nh'], (0, -1.3, 0))), fh=tuple(a + b for a, b in zip(S['fh'], (0, -1.4, 0)))))], step=6, loop=True)
    r = o['run']
    n['run'] = Anim({**S, **r}, 28, [
        (0, dict(hy=hy - 1, nf=(17, 2, 5), ff=(-19, 9, -5), np=-14, fp=58, fh=r['fA'], vx=4)),
        (4, dict(hy=hy - 3.5, nf=(8, 0, 5), ff=(-11, 14, -5), np=0, fp=60)),
        (9, dict(hy=hy + 1, nf=(-9, 1, 5), ff=(9, 14, -5), np=22, fp=12)),
        (14, dict(hy=hy - 1, nf=(-19, 9, 5), ff=(17, 2, -5), np=58, fp=-14, fh=r['fB'])),
        (18, dict(hy=hy - 3.5, nf=(-11, 14, 5), ff=(8, 0, -5), np=60, fp=0)),
        (23, dict(hy=hy + 1, nf=(9, 14, 5), ff=(-9, 1, -5), np=12, fp=22))], step=4, loop=True)
    a = o['air']
    n['jump'] = Anim(S, 24, [(0, dict(hy=hy - 9, lean=16, nf=(10, 0, 6), ff=(-12, 0, -6), vy=0)), (4, dict(a, hy=hy + 4, lean=12, nf=(4, -3, 6), ff=(-15, -3, -6), np=52, fp=72, vy=7), 'o'),
                             (13, dict(nf=(14, 13, 7), ff=(-12, 3, -6), np=10, fp=56, lean=8, vy=4)), (24, dict(vy=1, nf=(13, 19, 7), ff=(-3, 11, -6), lean=14))], cuts=[0, 3, 6, 12, 18])
    n['fall'] = Anim({**S, **a, 'hy': hy + 3, 'vy': 1, 'nf': (13, 19, 7), 'ff': (-3, 11, -6), 'np': 10, 'fp': 56, 'lean': 14}, 24, [(0, {}), (10, dict(vy=-6, nf=(13, 9, 7), ff=(-9, 9, -6), np=6, fp=40, lean=4)), (24, dict(vy=-8, nf=(9, -1, 7), ff=(-12, 3, -6), np=20, fp=44, lean=-2))], cuts=[0, 6, 12, 18])
    n['land'] = Anim(S, 10, [(0, dict(hy=hy - 12, lean=22, vy=-3, nf=(13, 0, 6), ff=(-14, 0, -6))), (10, dict(hy=hy - 1, lean=S['lean'], vy=0, nf=S['nf'], ff=S['ff']))], cuts=[0, 3, 6])
    d = o['dash']
    n['dash'] = Anim(S, 16, [(0, dict(hy=hy - 6, lean=26, vx=4)), (3, dict(d, hy=hy - 9, lean=52, head=-24, nf=(19, 4, 6), ff=(-31, 11, -6), np=-10, fp=62, vx=11, face='a'), 'o'), (12, dict(nf=(14, 5, 6), ff=(-34, 13, -6), vx=11)), (16, dict(hy=hy - 5, lean=20, nf=(18, 0, 6), ff=(-20, 0, -6), np=0, fp=20, vx=3))], cuts=[0, 2, 5, 9, 13])
    g = o['guard']
    n['guard'] = Anim(S, 8, [(0, {}), (3, dict(g), 'o')], cuts=[0, 2, 4])
    n['guardhit'] = Anim({**S, **g}, 12, [(0, dict(ox=-4, lean=g['lean'] - 12, face='x')), (12, dict(ox=0, lean=g['lean'], face='n'))], cuts=[0, 3, 7])
    n['hurt'] = Anim({**S, **o['hurt']}, 24, [(0, dict(lean=-6, head=-18, hx=-3, face='x', vx=-5)), (4, dict(lean=-24, head=-26, hx=-7, hy=hy - 2, vx=-3), 'o'), (24, dict(lean=-2, head=0, hx=-2, hy=hy - 3, vx=0))], cuts=[0, 3, 8, 14, 19])
    n['hurt2'] = Anim({**S, **o['hurt2']}, 24, [(0, dict(lean=26, head=14, hx=-4, hy=hy - 4, face='x', vx=-5)), (4, dict(lean=46, head=22, hx=-9, hy=hy - 8), 'o'), (24, dict(lean=22, head=6, hx=-3, vx=0))], cuts=[0, 3, 8, 14, 19])
    lf = dict(o['fly'], face='x', np=40, fp=50, hy=hy)
    n['fly'] = Anim({**S, **lf}, 24, [(0, dict(rot=28, lean=-14, nf=(16, 10, 6), ff=(4, 2, -6), vx=-6, vy=3)), (10, dict(rot=66, lean=-22, nf=(20, 14, 6), ff=(8, 5, -6))), (24, dict(rot=84, lean=-20, nf=(22, 14, 6), ff=(9, 9, -6), vy=0))], cuts=[0, 4, 9, 14, 19])
    n['drop'] = Anim({**S, **lf}, 24, [(0, dict(rot=88, lean=-20, nf=(20, 12, 6), ff=(9, 9, -6), vx=-3, vy=-2)), (24, dict(rot=122, lean=-14, nf=(18, 18, 6), ff=(10, 10, -6), vy=-7))], cuts=[0, 6, 12, 18])
    low = hy - 7
    n['bounce'] = Anim({**S, **lf}, 16, [(0, dict(rot=96, lean=-6, oy=-low, nf=(12, 14, 6), ff=(4, 10, -6))), (6, dict(rot=100, lean=-26, oy=-low + 9, nf=(20, 14, 6), ff=(12, 8, -6)), 'o'), (16, dict(rot=92, lean=-8, oy=-low + 2, nf=(10, 8, 6), ff=(4, 4, -6)), 'i')], cuts=[0, 4, 8, 12])
    n['lie'] = Anim({**S, **lf}, 8, [(0, dict(rot=90, lean=-2, oy=-low, nf=(4, 1, 6), ff=(0, 0, -6), np=20, fp=30, face='z'))], cuts=[0])
    n['getup'] = Anim({**S, **lf}, 24, [(0, dict(rot=90, lean=-2, oy=-low, nf=(4, 1, 6), ff=(0, 0, -6), face='z')), (9, dict(S, rot=22, lean=30, oy=-15, ox=-6, hy=hy, nf=(18, 16, 6), ff=(-6, 12, -6), np=0, fp=30, face='z')), (15, dict(rot=0, oy=0, ox=0, hy=hy - 17, lean=30, nf=(14, 0, 6), ff=(-14, 0, -6), fp=30)), (24, dict(S, fp=0, face='n'))], cuts=[0, 4, 8, 12, 16, 20])
    n['tech'] = Anim(S, 22, [(0, dict(rot=96, oy=-22, lean=40, nf=(12, 24, 6), ff=(4, 20, -6), nh=(14, -14, 12), fh=(14, -16, -8), face='a')), (12, dict(rot=360, oy=-10, lean=44, nf=(12, 14, 6), ff=(-8, 12, -6)), 'l'), (15, dict(oy=0, hy=hy - 15, lean=30, nf=(16, 0, 6), ff=(-16, 0, -6))), (22, dict(S, rot=360))], cuts=[0, 2, 4, 6, 8, 10, 12, 16, 19])
    n['stun'] = Anim({**S, **o['hurt2']}, 36, [(0, dict(hy=hy - 7, lean=24, head=16, face='x')), (18, dict(hy=hy - 9, lean=30, head=8, hx=-3))], step=9, loop=True)
    n['ko'] = Anim({**S, **o['hurt2']}, 40, [(0, dict(hy=hy - 6, lean=20, face='x')), (16, dict(hy=hy - 20, lean=34, head=20, nf=(14, 0, 6), ff=(-20, 2, -6), fp=70, face='z')), (40, dict(hy=hy - 21, lean=40, head=26))], cuts=[0, 5, 10, 15, 22, 30])
    n['burst'] = Anim(S, 30, [(0, dict(hy=hy - 12, lean=34, head=16, nh=(10, -8, 14), fh=(10, -8, -10), face='x')), (6, dict(hy=hy - 14, lean=38), 'o'), (10, dict(hy=hy + 2, lean=-12, head=-14, nh=(16, 16, 16), fh=(-18, 14, -14), w=80, nf=(17, 0, 6), ff=(-19, 0, -6), face='a', vy=-6), 'o'), (20, {}), (30, dict(S, vy=0, face='n'))], cuts=[0, 4, 7, 9, 13, 17, 24])
    return n


# ---------------------------------------------------------------- Newton: crystal rapier
N = common(NS, dict(
    run=dict(lean=28, head=-8, nh=(-9, -15, 15), w=196, face='a', fA=(16, -9, -10), fB=(-14, -10, -10)),
    air=dict(nh=(14, 6, 15), fh=(-15, 7, -11), w=62), dash=dict(nh=(-15, -4, 14), fh=(-17, 0, -11), w=186),
    guard=dict(hy=39, lean=-2, nh=(17, -3, 15), fh=(-15, -4, -10), w=98, twist=12, nf=(15, 0, 6), ff=(-21, 0, -6)),
    hurt=dict(nh=(4, 6, 16), fh=(-13, 7, -12), w=70), hurt2=dict(nh=(6, -14, 13), fh=(9, -16, -8), w=-30), fly=dict(nh=(4, 15, 15), fh=(2, 16, -11), w=96)))
R = dict(NS, hx=0, twist=0, vx=0, vy=0, ox=0, oy=0, rot=0, head=0, np=0, fp=0, face='n', wz=0)
N['j1'] = Anim(NS, 22, [(0, {}), (4, dict(hy=42, lean=2, twist=30, nh=(-8, 8, 14), w=128, face='a'), 'o'), (7, dict(hy=39, hx=7, lean=20, twist=-34, nh=(27, -4, 12), w=-18, nf=(24, 0, 6), vx=5), 'l'),
     (10, dict(nh=(22, -14, 12), w=-52, vx=1), 'o'), (22, R)], cuts=[0, 2, 4, 5, 6, 7, 9, 12, 15, 19], trail=[(4, 9)])
N['j2'] = Anim(NS, 22, [(0, dict(hy=39, hx=7, lean=22, nh=(16, -16, 12), w=-62, nf=(24, 0, 6), twist=-20, face='a')), (4, dict(nh=(-4, -20, 14), w=-128, lean=26), 'o'), (7, dict(hx=10, hy=42, lean=6, twist=14, nh=(25, 6, 14), w=32, nf=(26, 0, 6), vx=5), 'l'),
     (10, dict(nh=(14, 18, 14), w=92, lean=-3, vx=1), 'o'), (22, R)], cuts=[0, 2, 4, 5, 6, 7, 9, 12, 16, 19], trail=[(4, 9)])
N['j3'] = Anim(NS, 28, [(0, dict(hx=8, nf=(25, 0, 6), nh=(8, 6, 14), w=70, face='a')), (4, dict(nh=(-13, -1, 14), w=4, lean=12, twist=26, hx=6), 'o'), (7, dict(hx=15, hy=37, lean=26, twist=-38, nh=(28, -1, 12), w=0, nf=(33, 0, 6), ff=(-18, 2, -6), fp=30, vx=7), 'l'),
     (10, dict(nh=(2, 0, 14), w=6, lean=18, twist=10)), (13, dict(nh=(28, 3, 12), w=5, lean=28, twist=-40, hx=17, vx=7), 'l'), (17, {}), (28, R)], cuts=[0, 2, 4, 6, 7, 9, 11, 13, 15, 18, 22, 25], trail=[(5, 8), (11, 14)])
N['j4'] = Anim(NS, 36, [(0, dict(hx=8, nf=(25, 0, 6), face='a')), (8, dict(hx=2, hy=38, lean=-6, twist=50, nh=(-17, 7, 13), w=168, nf=(20, 0, 6)), 'o'), (12, dict(hx=16, hy=35, lean=30, twist=-46, nh=(27, -6, 12), w=-26, nf=(36, 0, 6), ff=(-20, 3, -6), fp=40, vx=8), 'l'),
     (15, dict(nh=(12, -18, 10), w=-84, vx=2), 'o'), (22, {}), (36, R)], cuts=[0, 3, 6, 8, 9, 10, 11, 12, 14, 17, 21, 25, 30], trail=[(8, 14)])
N['sj'] = Anim(NS, 34, [(0, {}), (6, dict(hy=30, lean=30, nh=(-14, -4, 14), w=4, twist=26, nf=(18, 0, 6), ff=(-22, 3, -6), fp=40, face='a'), 'o'), (9, dict(hy=26, hx=6, lean=44, head=-18, nh=(27, -7, 12), w=-6, twist=-34, nf=(34, 1, 6), ff=(-28, 5, -6), fp=66, vx=10), 'l'),
     (20, dict(hx=5)), (34, R)], cuts=[0, 3, 6, 8, 9, 12, 16, 20, 25, 30], trail=[(6, 11)])
N['wj'] = Anim(NS, 36, [(0, {}), (6, dict(hy=30, lean=34, nh=(2, -20, 14), w=-116, twist=18, nf=(18, 0, 6), face='a'), 'o'), (10, dict(hy=48, hx=6, lean=-4, twist=-8, nh=(20, 12, 15), w=58, np=24, fp=50, ff=(-12, 3, -6), vy=6), 'l'),
     (13, dict(nh=(2, 25, 14), w=112, lean=-14, hy=49), 'o'), (22, {}), (36, dict(R))], cuts=[0, 3, 6, 7, 8, 9, 10, 12, 15, 19, 24, 30], trail=[(6, 13)])
N['u'] = Anim(NS, 40, [(0, {}), (9, dict(hy=40, lean=-4, twist=24, nh=(-10, 10, 14), w=40, fh=(18, 0, -8), face='a'), 'o'), (13, dict(hy=38, hx=5, lean=20, twist=-34, nh=(28, 0, 12), w=2, fh=(-16, 4, -10), nf=(25, 0, 6), vx=-3), 'o'), (26, dict(hx=2, lean=15)), (40, R)], cuts=[0, 3, 6, 9, 11, 13, 17, 21, 25, 30, 35])
N['wu'] = Anim(NS, 34, [(0, {}), (4, dict(hy=30, lean=38, nh=(9, -20, 14), w=-88, face='a'), 'o'), (8, dict(hy=50, lean=6, nh=(8, -20, 14), w=-92, fh=(-14, 14, -10), nf=(9, 10, 6), ff=(-10, 1, -6), np=30, fp=60, vy=11), 'o'), (20, dict(nf=(14, 18, 6), ff=(-4, 9, -6), vy=6)), (34, dict(nh=(14, 6, 15), w=62, lean=4, vy=1, nf=(13, 17, 7), ff=(-6, 9, -6), np=10, fp=40, face='n'))], cuts=[0, 2, 4, 6, 8, 12, 17, 22, 28])
N['su'] = Anim(NS, 42, [(0, {}), (10, dict(lean=0, twist=30, nh=(-10, -8, 14), w=210, fh=(12, 14, -8), head=-10, face='a'), 'o'), (15, dict(hy=39, lean=20, hx=5, fh=(23, 5, -6), twist=20, nf=(23, 0, 6)), 'o'), (28, dict(fh=(22, 2, -6))), (42, R)], cuts=[0, 3, 7, 10, 12, 15, 20, 26, 32, 37])
N['i'] = Anim(NS, 70, [(0, {}), (8, dict(hy=37, lean=26, nh=(-6, -16, 14), w=-132, twist=20, face='a'), 'o'), (13, dict(hy=48, hx=8, lean=-6, nh=(18, 15, 15), w=70, np=20, fp=40, vy=6), 'l'), (17, dict(nh=(0, 26, 14), w=96, lean=-10, hy=45, np=0, fp=20, vy=0), 'o'), (34, dict(nh=(-4, 27, 14), w=110, lean=-14)),
     (39, dict(hy=33, hx=10, lean=36, nh=(20, -13, 12), w=-62, nf=(28, 0, 6), ff=(-20, 3, -6), fp=40, vy=-6), 'i'), (52, {}), (70, R)], cuts=[0, 3, 6, 8, 10, 12, 14, 17, 22, 28, 34, 36, 37, 38, 39, 42, 47, 53, 59, 64], trail=[(8, 15), (34, 41)])
N['wi'] = Anim(NS, 56, [(0, {}), (10, dict(hy=38, lean=16, nh=(6, -8, 15), w=90, fh=(8, -10, -6), head=8, face='z'), 'o'), (16, dict(hy=46, lean=-10, head=-16, nh=(9, 24, 14), w=84, fh=(-19, -4, -12), face='a', vy=-4), 'o'), (38, dict(lean=-12)), (56, R)], cuts=[0, 4, 8, 12, 14, 17, 22, 28, 34, 40, 46, 51])
N['si'] = Anim(NS, 116, [(0, {}), (14, dict(hy=40, lean=8, nh=(14, 0, 15), w=88, fh=(12, -4, -4), head=6, face='z'), 'o'), (30, dict(hy=39)), (38, dict(hy=47, lean=-8, head=-14, nh=(-2, 26, 14), w=100, fh=(-20, 6, -12), face='a', vy=-5), 'o'), (74, dict(lean=-12)),
     (80, dict(hy=34, hx=10, lean=34, twist=-30, nh=(27, -6, 12), w=-8, nf=(30, 0, 6), ff=(-22, 3, -6), fp=40, vx=7), 'i'), (98, {}), (116, R)], cuts=[0, 5, 10, 14, 22, 32, 35, 38, 44, 50, 56, 62, 68, 75, 77, 79, 81, 86, 92, 99, 105, 111], trail=[(74, 82)])
AIR = dict(NS, hy=46, nf=(13, 14, 7), ff=(-8, 8, -6), np=14, fp=44)
N['aj'] = Anim(AIR, 24, [(0, {}), (5, dict(lean=-8, twist=36, nh=(-10, 12, 14), w=142, face='a'), 'o'), (9, dict(lean=26, twist=-32, nh=(24, -10, 12), w=-38, nf=(6, 12, 7), ff=(-16, 12, -6)), 'l'), (12, dict(nh=(10, -20, 12), w=-92), 'o'), (24, dict(lean=6, twist=0, w=-40))], cuts=[0, 3, 5, 6, 7, 8, 9, 11, 14, 19], trail=[(5, 11)])
N['au'] = Anim(AIR, 32, [(0, {}), (8, dict(lean=-6, nh=(-8, 12, 14), w=20, twist=24, face='a'), 'o'), (12, dict(lean=24, twist=-24, nh=(22, -15, 12), w=-40, fh=(-16, 10, -10), nf=(4, 14, 7), ff=(-18, 14, -6), vy=2), 'o'), (24, {}), (32, dict(lean=8, w=10))], cuts=[0, 4, 8, 10, 12, 17, 22, 27])
N['ai'] = Anim(AIR, 60, [(0, {}), (10, dict(rot=0, lean=20, nh=(2, 22, 14), w=80, nf=(10, 18, 6), ff=(0, 14, -6), face='a'), 'o'), (18, dict(rot=-360, lean=26, nh=(14, -18, 12), w=-78), 'l'), (40, dict(nf=(4, 20, 6), ff=(-12, 20, -6), vy=-12)), (60, dict(rot=-360))], cuts=[0, 4, 8, 11, 13, 15, 17, 20, 26, 32], trail=[(10, 18)])
N['trans'] = Anim(NS, 50, [(0, {}), (12, dict(hy=37, lean=24, nh=(12, -10, 14), fh=(12, -10, -6), w=84, face='z'), 'o'), (20, dict(hy=47, lean=-14, head=-16, nh=(20, 16, 15), fh=(-22, 14, -14), w=62, face='a', vy=-7), 'o'), (38, dict(lean=-11)), (50, R)], cuts=[0, 5, 10, 14, 17, 20, 25, 30, 35, 41, 46])
N['win'] = Anim(NS, 90, [(0, {}), (14, dict(hy=46, lean=0, nh=(18, 10, 15), w=70, nf=(9, 0, 6), ff=(-9, 0, -6)), 'io'), (28, dict(nh=(11, -13, 14), w=-100, fh=(-10, -14, -9))), (50, dict(fh=(11, 5, 3), head=-6, face='s')), (90, dict(fh=(11, 6, 3)))], cuts=[0, 5, 10, 15, 20, 25, 30, 37, 44, 51, 63, 76])
N['intro'] = Anim({**NS, 'hy': 46, 'lean': 0, 'nf': (8, 0, 6), 'ff': (-8, 0, -6), 'nh': (4, -26, 14), 'fh': (9, -13, 2), 'w': -92, 'face': 'z'}, 80, [(0, {}), (30, dict(hy=45.4)), (42, dict(nh=(12, 18, 15), w=80, face='s'), 'o'), (54, dict(nh=(24, 0, 14), w=-20)), (66, R), (80, {})], cuts=[0, 10, 20, 31, 35, 38, 41, 45, 49, 53, 57, 61, 66, 73], trail=[(43, 54)])

# ---------------------------------------------------------------- Anning: fossil hammer
A = common(AS, dict(
    run=dict(lean=26, head=-8, nh=(8, -13, 14), w=158, face='a', fA=(17, -9, -8), fB=(-12, -13, -10)),
    air=dict(nh=(6, 9, 14), fh=(13, 5, 1), w=128), dash=dict(nh=(-10, -9, 14), fh=(-16, -2, -11), w=170),
    guard=dict(hy=37, lean=0, nh=(19, -11, 12), fh=(16, 9, -2), w=82, twist=6, nf=(14, 0, 6), ff=(-19, 0, -6), pull=-18),
    hurt=dict(nh=(2, -2, 15), fh=(-12, 8, -11), w=120), hurt2=dict(nh=(6, -15, 13), fh=(9, -15, -7), w=200), fly=dict(nh=(4, 12, 14), fh=(2, 15, -10), w=120)))
Q = dict(AS, hx=0, twist=0, vx=0, vy=0, ox=0, oy=0, rot=0, head=0, np=0, fp=0, face='n', wz=0, pull=0)
A['j1'] = Anim(AS, 28, [(0, {}), (7, dict(hy=39, lean=-6, twist=34, nh=(-6, 6, 14), fh=(5, 1, 6), w=138, face='a'), 'o'), (11, dict(hy=36, hx=8, lean=28, twist=-28, nh=(23, -6, 12), fh=(16, -13, 2), w=-12, nf=(25, 0, 6), vx=6), 'l'), (15, dict(nh=(16, -16, 11), w=-46, vx=1), 'o'), (28, Q)], cuts=[0, 3, 6, 8, 9, 10, 11, 13, 16, 20, 24], trail=[(7, 14)], tcol='o')
A['j2'] = Anim(AS, 30, [(0, dict(hx=8, hy=36, lean=28, nh=(14, -16, 11), fh=(8, -20, 0), w=-60, nf=(25, 0, 6), face='a')), (7, dict(nh=(-6, -18, 14), fh=(2, -20, 6), w=-150, twist=26, lean=24), 'o'), (11, dict(hx=12, hy=39, lean=8, twist=-20, nh=(22, 1, 14), fh=(16, -8, 4), w=20, nf=(28, 0, 6), vx=6), 'l'), (15, dict(nh=(10, 14, 14), fh=(6, 6, 6), w=86, lean=-6, vx=1), 'o'), (30, Q)], cuts=[0, 3, 6, 8, 9, 10, 11, 13, 16, 21, 26], trail=[(7, 14)], tcol='o')
A['j3'] = Anim(AS, 42, [(0, dict(hx=10, nf=(26, 0, 6), face='a')), (9, dict(hx=4, hy=36, lean=-4, twist=40, nh=(-12, 0, 14), fh=(-2, -4, 8), w=176), 'o'), (12, dict(twist=-150, nh=(4, -4, -14), fh=(-4, -6, -10), w=360, wz=-50, lean=10, hx=9), 'l'), (16, dict(twist=-326, nh=(24, -3, 12), fh=(17, -9, 3), w=364, wz=0, hx=16, hy=34, lean=22, nf=(33, 0, 6), ff=(-20, 3, -6), fp=40, vx=8), 'l'), (20, dict(nh=(16, -12, 12), w=330, vx=1), 'o'), (28, {}), (42, dict(Q, twist=-360, w=506))], cuts=[0, 3, 6, 9, 11, 12, 13, 14, 15, 16, 18, 22, 27, 32, 37], trail=[(9, 19)], tcol='o')
A['sj'] = Anim(AS, 48, [(0, {}), (12, dict(hy=44, hx=-3, lean=-16, nh=(-2, 21, 13), fh=(3, 17, 3), w=118, ff=(-18, 0, -6), nf=(10, 7, 6), np=-10, face='a'), 'o'), (16, dict(hy=29, hx=9, lean=46, nh=(21, -14, 11), fh=(13, -19, 1), w=-38, nf=(25, 0, 6), np=0, vy=-7), 'i'), (30, dict(hy=30)), (48, Q)], cuts=[0, 4, 8, 12, 13, 14, 15, 16, 19, 24, 30, 36, 42], trail=[(12, 17)], tcol='o')
A['wj'] = Anim(AS, 40, [(0, {}), (8, dict(hy=29, lean=36, nh=(-3, -20, 13), fh=(4, -22, 5), w=-142, twist=20, face='a'), 'o'), (13, dict(hy=43, hx=7, lean=-2, twist=-10, nh=(19, 11, 14), fh=(13, 3, 5), w=52, np=20, fp=46, vy=6), 'l'), (17, dict(nh=(-1, 22, 13), fh=(2, 17, 5), w=116, lean=-16), 'o'), (26, {}), (40, Q)], cuts=[0, 4, 8, 9, 10, 11, 12, 13, 15, 18, 23, 29, 35], trail=[(8, 16)], tcol='o')
A['u'] = Anim(AS, 44, [(0, {}), (11, dict(hy=37, lean=6, twist=36, nh=(-11, -9, 14), fh=(16, -10, 0), w=196, face='a'), 'o'), (15, dict(hy=35, hx=7, lean=30, twist=-26, nh=(20, -15, 11), fh=(-12, 2, -10), w=-22, nf=(25, 0, 6), vx=5), 'l'), (20, dict(nh=(20, 0, 12), w=24, lean=16), 'o'), (28, {}), (44, Q)], cuts=[0, 4, 8, 11, 12, 13, 14, 15, 17, 20, 26, 32, 38], trail=[(11, 18)], tcol='o')
A['wu'] = Anim(AS, 44, [(0, {}), (6, dict(hy=28, lean=40, nh=(8, -17, 13), fh=(-9, -17, -8), w=150, face='a'), 'o'), (10, dict(hy=46, lean=22, head=-16, nh=(14, 20, 14), fh=(-4, 20, -10), w=62, nf=(-4, 6, 6), ff=(-14, 2, -6), np=60, fp=70, vy=10), 'o'), (30, dict(nh=(13, 21, 14), nf=(-2, 9, 6), ff=(-12, 5, -6), vy=7)), (44, dict(nh=(6, 9, 14), fh=(13, 5, 1), w=128, lean=6, head=0, vy=1, nf=(13, 17, 7), ff=(-6, 9, -6), np=10, fp=40, face='n'))], cuts=[0, 3, 6, 8, 10, 15, 20, 25, 30, 35, 40])
A['su'] = Anim(AS, 50, [(0, {}), (11, dict(hy=42, lean=-14, nh=(4, 18, 13), fh=(6, 13, 3), w=96, nf=(12, 6, 6), face='a'), 'o'), (15, dict(hy=29, hx=5, lean=38, nh=(20, -17, 11), fh=(13, -20, 0), w=-90, pull=-14, nf=(22, 0, 6), vy=-6), 'i'), (34, dict(hy=30)), (50, Q)], cuts=[0, 4, 8, 11, 13, 14, 15, 19, 26, 34, 39, 44], trail=[(11, 16)], tcol='o')
A['i'] = Anim(AS, 74, [(0, {}), (12, dict(hy=37, lean=22, nh=(10, -15, 14), fh=(12, -15, 2), w=-88, pull=-14, head=10, face='z'), 'o'), (20, dict(hy=44, lean=-6, head=-12, nh=(16, 16, 14), fh=(20, 12, -6), w=64, pull=0, face='a', vy=-4), 'o'), (26, dict(hy=36, hx=6, lean=26, nh=(24, 1, 12), fh=(-14, 0, -10), w=6, nf=(25, 0, 6), vx=6), 'o'), (54, dict(lean=22)), (74, Q)], cuts=[0, 4, 8, 12, 16, 18, 20, 23, 26, 32, 38, 44, 50, 56, 62, 68], trail=[(20, 28)], tcol='o')
A['wi'] = Anim(AS, 66, [(0, {}), (6, dict(hy=28, lean=30, nh=(-2, -16, 14), fh=(5, -18, 5), w=178, face='a'), 'o'), (12, dict(hy=44, lean=-20, nh=(-3, 22, 13), fh=(2, 18, 4), w=140, nf=(12, 14, 6), ff=(-10, 8, -6), np=20, fp=50, vy=9), 'o'), (28, dict(rot=0, lean=-24, w=160, vy=2)), (36, dict(rot=-360, lean=36, nh=(20, -10, 12), fh=(13, -16, 1), w=-30, nf=(8, 16, 6), ff=(-14, 16, -6), vy=-12), 'l'), (40, dict(hy=27, hx=8, lean=48, nh=(20, -16, 11), fh=(12, -20, 0), w=-42, nf=(24, 0, 6), ff=(-18, 2, -6), np=0), 'l'), (50, {}), (66, dict(Q, rot=-360))], cuts=[0, 3, 6, 9, 12, 18, 24, 29, 31, 33, 35, 37, 39, 41, 46, 52, 57, 62], trail=[(28, 41)], tcol='o')
A['si'] = Anim(AS, 124, [(0, {}), (14, dict(hy=42, lean=0, nh=(13, -9, 14), fh=(16, -5, 0), w=92, pull=-10, face='z', head=8), 'o'), (28, dict(hy=41)), (36, dict(hy=44, lean=-14, nh=(4, 22, 13), fh=(6, 17, 3), w=98, pull=0, face='a', vy=-4), 'o'), (42, dict(hy=28, hx=4, lean=36, nh=(18, -18, 11), fh=(11, -21, 0), w=-90, pull=-12, nf=(21, 0, 6), vy=-7), 'i'), (58, dict(hy=29)), (68, dict(hy=43, hx=0, lean=-8, head=-14, nh=(-8, -12, 14), fh=(18, 17, -6), w=200, pull=0, nf=(15, 0, 6)), 'o'), (100, dict(lean=-11)), (124, Q)], cuts=[0, 5, 10, 14, 22, 30, 33, 36, 38, 40, 42, 48, 55, 60, 64, 68, 76, 84, 92, 101, 107, 113, 119], trail=[(36, 43)], tcol='o')
AIRA = dict(AS, hy=44, nf=(13, 14, 7), ff=(-8, 8, -6), np=14, fp=44, nh=(6, 9, 14), fh=(13, 5, 1), w=128)
A['aj'] = Anim(AIRA, 28, [(0, {}), (7, dict(lean=-14, twist=20, nh=(-5, 18, 13), fh=(1, 14, 4), w=146, face='a'), 'o'), (11, dict(lean=30, twist=-14, nh=(21, -9, 12), fh=(14, -15, 2), w=-32, nf=(2, 12, 7), ff=(-18, 13, -6)), 'l'), (15, dict(nh=(8, -20, 12), fh=(5, -21, 2), w=-96), 'o'), (28, dict(lean=8, twist=0))], cuts=[0, 4, 7, 8, 9, 10, 11, 13, 17, 22], trail=[(7, 14)], tcol='o')
A['au'] = Anim(AIRA, 32, [(0, {}), (8, dict(lean=-10, nh=(-8, -6, 14), w=196, fh=(-14, 12, -8), twist=-20, face='a'), 'o'), (12, dict(lean=22, fh=(23, -6, -4), twist=24), 'o'), (22, {}), (32, dict(lean=8, twist=0, w=128, nh=(6, 0, 14)))], cuts=[0, 4, 8, 10, 12, 17, 22, 27])
A['ai'] = Anim(AIRA, 60, [(0, {}), (10, dict(lean=-22, nh=(-2, 20, 13), fh=(2, 16, 4), w=128, nf=(14, 18, 6), ff=(-4, 14, -6), face='a'), 'o'), (20, dict(rot=-360, lean=30, nh=(20, -10, 12), fh=(13, -15, 2), w=-20), 'l'), (30, dict(rot=-720), 'l'), (40, dict(rot=-1080, vy=-11), 'l'), (60, {})], cuts=[0, 4, 8, 11, 13, 15, 17, 19, 21, 23, 25, 27, 29], trail=[(10, 30)], tcol='o')
A['trans'] = Anim(AS, 50, [(0, {}), (12, dict(hy=35, lean=26, nh=(10, -15, 14), fh=(10, -15, 2), w=-88, pull=-14, face='z'), 'o'), (20, dict(hy=44, lean=-14, head=-14, nh=(16, 16, 14), fh=(-18, 14, -12), w=70, pull=0, face='a', vy=-7), 'o'), (38, dict(lean=-11)), (50, Q)], cuts=[0, 5, 10, 14, 17, 20, 25, 30, 35, 41, 46])
A['win'] = Anim(AS, 90, [(0, {}), (12, dict(hy=43, lean=0, nh=(12, 16, 14), fh=(8, 10, 4), w=92, nf=(9, 0, 6), ff=(-9, 0, -6)), 'o'), (22, dict(nh=(16, -8, 14), fh=(12, -10, 4), w=-90, pull=-6), 'i'), (44, dict(fh=(14, 17, -6), head=-6, face='s')), (90, dict(fh=(14, 18, -6)))], cuts=[0, 4, 8, 12, 16, 19, 22, 30, 37, 44, 58, 74])
A['intro'] = Anim({**AS, 'hy': 27, 'lean': 40, 'nf': (14, 0, 6), 'ff': (-16, 2, -6), 'fp': 60, 'nh': (16, -16, 13), 'fh': (22, -20, 0), 'w': 176, 'face': 'z', 'head': 10}, 80, [(0, {}), (28, dict(fh=(20, -19, 0))), (42, dict(hy=41, lean=2, head=-4, nh=(10, 14, 14), fh=(18, 6, -4), w=96, fp=0, face='s')), (54, dict(nh=(10, 8, 14), w=110)), (66, Q), (80, {})], cuts=[0, 9, 18, 28, 32, 36, 40, 44, 50, 56, 60, 64, 70])
# ---------------------------------------------------------------- assistants: drop in, act, hop away
GS = dict(hy=44, lean=5, yaw=40, nh=(11, -15, 13), fh=(-7, -16, -9), nf=(10, 0, 6), ff=(-13, 0, -6), ne=(-1, -.6, .5), fe=(-1, -.6, -.5))
INN = (0, dict(hy=48, lean=14, nf=(12, 16, 6), ff=(-6, 10, -6), np=10, fp=40, nh=(14, 8, 13), fh=(-14, 10, -10), face='a'))
LND = (7, dict(hy=34, lean=24, nf=(14, 0, 6), ff=(-15, 0, -6), np=0, fp=0, nh=(12, -16, 13), fh=(-8, -16, -9)), 'o')
OUTT = [(0, {}), (6, dict(hy=36, lean=20, nh=(8, -16, 13), fh=(-8, -16, -9)), 'o'), (12, dict(hy=50, lean=-8, nf=(14, 14, 6), ff=(-2, 18, -6), np=10, fp=30, nh=(16, 4, 13), fh=(-12, 8, -9), face='s'), 'o'), (22, dict(lean=-4))]
out = lambda t: [(t + a[0], *a[1:]) for a in OUTT]
common_g = {'idle': Anim(GS, 48, [(0, {}), (24, dict(hy=42.6, lean=7, nh=(11, -16.4, 13), fh=(-7, -17.2, -9)))], loop=True)}
VO = {**common_g, 'call': Anim(GS, 78, [INN, LND, (14, dict(hy=40, lean=-10, head=-10, fh=(10, 17, -7), nh=(-10, -8, 14), twist=-24), 'o'), (19, dict(hy=37, hx=5, lean=22, head=2, twist=24, fh=(23, 1, -5), nh=(18, -5, 14), nf=(21, 0, 6), ff=(-17, 0, -6), vx=-3), 'o'), (34, dict(hx=3, lean=18)), (50, dict(lean=20, hx=4))] + out(52))}
DA = {**common_g, 'call': Anim(GS, 78, [INN, LND, (15, dict(hy=41, lean=-8, head=-6, twist=30, nh=(-13, 6, 14), fh=(8, -10, -8)), 'o'), (20, dict(hy=40, hx=5, lean=16, head=-12, twist=-30, nh=(25, 9, 12), fh=(-14, -4, -10), nf=(20, 0, 6), vx=-3), 'o'), (36, dict(nh=(24, 12, 12), lean=12)), (50, dict(nh=(25, 10, 12), lean=14, face='s'))] + out(52))}
CO = {**common_g, 'call': Anim(GS, 78, [INN, LND, (14, dict(hy=41, lean=12, head=8, nh=(13, -6, 14), fh=(12, -8, -4), face='z'), 'o'), (22, dict(hy=46, lean=-9, head=-14, nh=(13, 20, 13), fh=(-19, 2, -11), face='a', vy=-4), 'o'), (38, dict(nh=(12, 22, 13), lean=-7, vy=-2)), (50, dict(nh=(13, 20, 13), face='s'))] + out(52))}
CHARS = {'newton': N, 'anning': A, 'faraday': new.faraday(common), 'mozi': new.mozi(common), 'galileo': new2.galileo(common), 'zhangheng': new2.zhangheng(common), 'davinci': new2.davinci(common), 'archimedes': new2.archimedes(common),
         'franklin': new3.franklin(common), 'alhazen': new3.alhazen(common), 'lovelace': new3.lovelace(common), 'mendeleev': new3.mendeleev(common)}
AIDS = {'volta': VO, 'darwin': DA, 'copernicus': CO}
