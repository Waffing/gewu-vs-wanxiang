"""The clip of every combination technique, spoken in the words of moves_lib: each fighter has a body of their own, and no two techniques of one fighter are drawn alike."""
import anims, anims_new as a1, anims_new2 as a2, anims_new3 as a3
from moves_lib import Kit


def newton(k):                                                        # a fencer: long lines, the free hand open behind, everything ends on a point
    return dict(
        sj=k.ward('sj'), sj2=k.palm('sj2', 2, low=5, w1=128, hold=16, lean=(-14, 24)), sj3=k.drill('sj3', 2, 0),
        wj=k.cut('wj', -112, 104, tall=6, hop=1), wj2=k.wheel('wj2', 2, finish=(124, -72)), u2=k.palm('u2', 4, w1=84, low=1), wu2=k.throw('wu2', weapon=True, up=-16), su2=k.ground('su2', .75, weapon=True),
        gj=k.grab('gj', 'swing', (-110, 96)), gu=k.grab('gu', 'swing', (150, -8), jab=(-8, 14)),
        aj2=k.cut('aj2', -76, 74, step=.7), aj3=k.cut('aj3', 134, -74, flip=1), asj=k.dive('asj', 'stab', -84), asu=k.throw('asu', over=True, up=-26), awu=k.rise('awu', 1, -96, 84),
        Tu=k.palm('Tu', 5, w1=3, low=5, shake=2.4), Twj=k.cut('Twj', -140, 112, turn=1, tall=9, hop=1), Tsj=k.conduct('Tsj', hover=12))


def anning(k):                                                        # a quarry hand: the hammer leads and the body follows its weight
    return dict(
        sj=k.cut('sj', 138, -72, low=11, lean=(-22, 46), lag=62), sj2=k.cut('sj2', -158, 54, low=5, lean=(26, 6), lag=58), wj=k.cut('wj', -138, 92, tall=5, hop=1, lag=60, lean=(24, -6)), wj2=k.cut('wj2', 146, -78, flip=1, lag=60),
        u2=k.cut('u2', 176, -4, turn=-1, wide=5, lag=56), wu2=k.dive('wu2', 'slash', flip=0), su2=k.ground('su2', 1, weapon=True),
        gj=k.grab('gj', 'slam'), gu=k.grab('gu', 'toss', two=True), aj2=k.cut('aj2', -96, 66, lag=58, step=.7), aj3=k.cut('aj3', 152, -82, flip=1, lag=62), asj=k.dive('asj', 'stab', -90, 4), asu=k.throw('asu', over=False), awu=k.rise('awu', 1, -60, 96),
        Tu=k.throw('Tu', weapon=True, over=False), Twj=k.cut('Twj', -146, 104, turn=1, tall=8, lag=60), Tsj=k.conduct('Tsj', hover=16))


def faraday(k):                                                       # a boxer with coils: feet and palms
    return dict(
        sj=k.ward('sj', weapon=False), sj2=k.kick('sj2', (50, 30), turn=1), sj3=k.kick('sj3', (48, 40), second=(44, 8)), wj=k.cut('wj', -104, 92, turn=1, hop=1, tall=7, r=1.04), wj2=k.kick('wj2', (46, 34), second=(36, -10)),
        u2=k.palm('u2', 1, low=4), wu2=k.dive('wu2', 'kick'), gj=k.grab('gj', 'push', two=True), gu=k.grab('gu', 'kick'), aj2=k.kick('aj2', (50, 22), turn=1), aj3=k.kick('aj3', (34, -14), (16, 44), lean=(-22, 22)),
        asj=k.dive('asj', 'kick', flip=0), asu=k.throw('asu', up=-14), awu=k.rise('awu', 1, arms=dict(nh=(5, 26, 12), fh=(-8, -14, -10), w=96), kick=1), Tu=k.palm('Tu', 0, low=7, back=(-15, -8), shake=2.6), Twj=k.raise_('Twj', weapon=False, spread=1), Tsj=k.conduct('Tsj', weapon=False, hover=10))


def mozi(k):                                                          # a builder: square, low, never in a hurry until the last tick
    return dict(
        sj=k.ward('sj'), sj2=k.palm('sj2', 0, low=5, w1=-84, hold=17), sj3=k.palm('sj3', -2, low=8, w1=-88, lean=(6, 40)), wj=k.cut('wj', -118, 78, lag=30, lean=(24, -4), tall=2), wj2=k.chain('wj2', [(-70, 50)], finish=(136, -76)),
        u2=k.palm('u2', 3, low=10, w1=10, hold=26), wu2=k.throw('wu2', over=True, up=-10), su2=k.palm('su2', 1, low=6, w1=-90, hold=20),
        gj=k.grab('gj', 'back', two=True), gu=k.grab('gu', 'push', two=True), aj2=k.cut('aj2', 82, -50, step=.7, lag=28), aj3=k.cut('aj3', 140, -80, flip=1, lag=26), asj=k.dive('asj', 'knees', flip=1), asu=k.throw('asu', over=False), awu=k.rise('awu', 1, arms=dict(nh=(6, 26, 11), fh=(1, 27, -4), w=-80)),
        Tu=k.palm('Tu', 5, low=9, w1=16, hold=42, shake=2.8), Twj=k.cut('Twj', -150, 92, turn=1, lag=30, tall=4), Tsj=k.ground('Tsj', 1.05, weapon=True))


def galileo(k):                                                       # a showman with a brass tube: broad gestures, looks up at the end of each
    return dict(
        sj=k.kick('sj', (52, 5), (18, 5), lean=(-10, -34), low=16, hold=10), sj2=k.cut('sj2', -164, 74, turn=-1, tall=3), wj=k.raise_('wj', crouch=1.1), wj2=k.cut('wj2', 138, -68, flip=1), u2=k.throw('u2', weapon=True, over=False), wu2=k.raise_('wu2', weapon=False), su2=k.cut('su2', 96, -46, step=.5, low=2),
        gj=k.grab('gj', 'swing', (142, -58)), gu=k.grab('gu', 'slam', two=True), aj2=k.cut('aj2', -88, 62, step=.7), aj3=k.cut('aj3', 144, -76, flip=1), asj=k.dive('asj', 'kick'), asu=k.throw('asu', over=True, up=-30), awu=k.wheel('awu', 1, 40),
        Tu=k.palm('Tu', 3, w1=4, low=4, shake=2.), Twj=k.cut('Twj', -124, 100, turn=1, hop=1, tall=8), Tsj=k.conduct('Tsj', hover=12))


def zhangheng(k):                                                     # circles inside circles: the ring never stops, the body turns with it
    return dict(
        sj=k.spin('sj', 3, 3, lean=4), sj2=k.cut('sj2', -172, -14, low=14, turn=1), wj=k.cut('wj', -100, 98, tall=5, turn=-1), wj2=k.wheel('wj2', 2, finish=(118, -64)), u2=k.throw('u2', weapon=True, over=False, turn=1), wu2=k.dive('wu2', 'slash'), su2=k.ground('su2', .9),
        gj=k.grab('gj', 'back', two=True), gu=k.grab('gu', 'push'), aj2=k.cut('aj2', 92, -66, step=.7), aj3=k.cut('aj3', 128, -84, flip=1), asj=k.dive('asj', 'stab', -80), asu=k.throw('asu', weapon=True, up=-24), awu=k.rise('awu', 2, -70, 88),
        Tu=k.throw('Tu', weapon=True, turn=1), Twj=k.spin('Twj', 2, 8, rise=6, lean=2), Tsj=k.ground('Tsj', 1.05, weapon=True))


def davinci(k):                                                       # wings: every blow is a wingbeat and lands on one foot
    return dict(
        sj=k.spin('sj', 1, -2, low=4), sj2=k.cut('sj2', 168, -26, turn=-1, wide=2), wj=k.cut('wj', -118, 116, hop=1, tall=10), wj2=k.wheel('wj2', 2, 10, finish=(128, -66)), u2=k.throw('u2', weapon=True, turn=1), wu2=k.throw('wu2', weapon=True, up=-22), su2=k.cut('su2', 30, 128, lean=(18, -14), step=.3),
        gj=k.grab('gj', 'swing', (-96, 88), jab=(40, -30)), gu=k.grab('gu', 'push', jab=(24, -18)),
        Tu=k.throw('Tu', weapon=True, over=False, turn=1), Twj=k.cut('Twj', -136, 118, turn=1, hop=1, tall=13), Tsj=k.conduct('Tsj', hover=18))


def archimedes(k):                                                    # the long lever: planted feet, hips and shoulders do the work
    return dict(
        sj=k.cut('sj', -98, 58, low=7, lean=(34, 2), lag=20), sj2=k.spin('sj2', 1, 0, low=3), wj=k.cut('wj', -132, 88, tall=3, lag=36, lean=(28, -8)), wjU=k.raise_('wjU', crouch=1.2), wj2=k.cut('wj2', 148, -76, flip=1, lag=52), u2=k.palm('u2', 2, low=6, w1=8), wu2=k.dive('wu2', 'knees'), su2=k.ground('su2', .7, weapon=True),
        gj=k.grab('gj', 'swing', (-84, 112)), gu=k.grab('gu', 'slam', two=True), aj2=k.cut('aj2', -90, 58, step=.7, lag=50), aj3=k.cut('aj3', 154, -80, flip=1, lag=54), asj=k.dive('asj', 'stab', -88, 6), asu=k.throw('asu', over=False), awu=k.rise('awu', 2, -84, 90),
        Tu=k.palm('Tu', 0, low=8, hold=36, back=(-15, -10)), Twj=k.cut('Twj', -148, 98, turn=1, tall=6, lag=44), Tsj=k.conduct('Tsj', hover=0))


def franklin(k):                                                      # quick wrists, a rod held like a foil and a string that pulls back
    return dict(
        sj=k.chain('sj', [(-150, -16)], low=9, finish=(-150, 24)), sj2=k.cut('sj2', -84, 66, low=2, step=1.2), wj=k.chain('wj', [(-100, 60)], finish=(-52, 98), lean=(20, -2)), wj2=k.cut('wj2', 112, -56), u2=k.palm('u2', 3, w1=4, low=3), wu2=k.throw('wu2', over=False), suB=k.raise_('suB'), su2=k.cut('su2', 26, 146, lean=(26, -18), step=.2),
        gj=k.grab('gj', 'push', jab=(-6, 10)), gu=k.grab('gu', 'toss', jab=(24, 24)), aj2=k.cut('aj2', 78, -54, step=.7), aj3=k.cut('aj3', 132, -78, flip=1), asj=k.dive('asj', 'stab', -86), asu=k.rise('asu', 1, -40, 74), suA=k.raise_('suA'), awu=k.rise('awu', 2, -90, 90),
        Tu=k.palm('Tu', 4, w1=6, low=6, shake=2.6), Twj=k.raise_('Twj', crouch=1.2), Tsj=k.conduct('Tsj', hover=10))


def alhazen(k):                                                       # slow silk, sudden light: turns first, cuts after
    return dict(
        sj=k.thrust('sj', -2, turn=1), sj2=k.cut('sj2', 172, -16, turn=1), wj=k.cut('wj', -128, 112, tall=5), wj2=k.chain('wj2', [(-70, 74)], finish=(134, -62)), u2=k.palm('u2', 5, both=False, hold=20), wu2=k.raise_('wu2', weapon=False), suB=k.cut('suB', -20, 152, turn=-1, lean=(14, 8)), su2=k.spin('su2', 1, 4),
        gj=k.grab('gj', 'push', two=True), gu=k.grab('gu', 'swing', (-120, 100), jab=(18, -22)), aj2=k.cut('aj2', -82, 78, step=.7), aj3=k.cut('aj3', 136, -72, flip=1), asj=k.dive('asj', 'stab', -72, 14), asu=k.raise_('asu', weapon=False, spread=1), awu=k.rise('awu', 1, -100, 86),
        Tu=k.palm('Tu', 7, low=0, w1=100, shake=1.4), Twj=k.cut('Twj', -156, 150, turn=1, tall=9, hop=1), Tsj=k.conduct('Tsj', hover=8), Tsj2=k.cut('Tsj2', 178, -30, turn=1, step=1.4, wide=4))


def lovelace(k):                                                      # like a machine: sharp stops, even beats, then the long return of the carriage
    return dict(
        sj=k.spin('sj', 1, -14, low=11), sj2=k.cut('sj2', -106, 74, lag=30), wj=k.cut('wj', -92, 100, hop=1, tall=6, lag=34), wj2=k.chain('wj2', [(60, -30), (-50, 44)], finish=(130, -70)), u2=k.throw('u2'), wu2=k.throw('wu2', over=False),
        gj=k.grab('gj', 'swing', (126, -64), jab=(20, -16)), gu=k.grab('gu', 'push', two=True), aj2=k.cut('aj2', 80, -48, step=.7), aj3=k.cut('aj3', 130, -78, flip=1, lag=34), asj=k.dive('asj', 'stab', -90, 2), asu=k.throw('asu', over=True, up=-28), awu=k.rise('awu', 1, -90, 90),
        Tu=k.palm('Tu', 2, low=2, shake=1.8), Twj=k.cut('Twj', -128, 104, turn=1, hop=1, tall=9, lag=34), Tsj=k.conduct('Tsj', hover=9))


def mendeleev(k):                                                     # a lecturer at full tilt: big sleeves, flung glass, a staff for punctuation
    return dict(
        uNa=k.throw('uNa', over=True), uCu=k.ground('uCu', .8), uNe=k.palm('uNe', 4, both=False, hold=18), cNa=k.throw('cNa', over=True), cCu=k.ground('cCu', 1, both=True), cNe=k.palm('cNe', 3, low=4, shake=2.2), cMix=k.raise_('cMix', weapon=False, spread=1),
        sj=k.chain('sj', [(70, -48)], low=6, finish=(-158, 18)), sj2=k.cut('sj2', -112, 64), wj=k.cut('wj', -120, 96, tall=5, lean=(24, -8)), wj2=k.chain('wj2', [(-66, 58)], finish=(132, -68)), u2=k.palm('u2', -2, both=False, low=3, w1=30), wu2=k.throw('wu2', over=False), su2=k.spin('su2', 1, 6),
        gj=k.grab('gj', 'slam'), gu=k.grab('gu', 'push', jab=(30, -12)), aj2=k.cut('aj2', -86, 60, step=.7), aj3=k.cut('aj3', 146, -76, flip=1), asj=k.dive('asj', 'slash'), asu=k.throw('asu', over=True, up=-26), awu=k.rise('awu', 1, -92, 88),
        Tu=k.palm('Tu', 1, low=5, shake=2.4), Twj=k.cut('Twj', -138, 108, turn=1, tall=8), Tsj=k.conduct('Tsj', hover=12))


# id: (stance, both hands on the weapon, a flourish on the way back to the stance)
BODY = dict(
    newton=(newton, anims.NS, False, dict(nh=(7, 15, 14), w=96, lean=-3, twist=8, fh=(-17, -6, -11))),
    anning=(anning, anims.AS, True, dict(nh=(4, 6, 14), fh=(11, -6, 4), w=128, lean=2, hy=42)),
    faraday=(faraday, a1.FS, False, dict(nh=(20, 4, 14), fh=(8, -10, -6), lean=6, hy=40)),
    mozi=(mozi, a1.MS, False, dict(nh=(12, -14, 14), fh=(14, 2, -6), w=-90, lean=8, hy=40)),
    galileo=(galileo, a2.GS, False, dict(nh=(4, 12, 14), w=118, head=-12, lean=-5, fh=(-16, -4, -11))),
    zhangheng=(zhangheng, a2.ZS, False, dict(nh=(16, 4, 14), w=70, fh=(-8, 10, -9), lean=2)),
    davinci=(davinci, a2.DS, False, dict(nh=(-8, 12, 14), w=150, fh=(-18, 8, -12), lean=-2, hy=46)),
    archimedes=(archimedes, a2.RS, True, dict(nh=(6, 2, 14), fh=(16, 10, 2), w=78, lean=0)),
    franklin=(franklin, a3.FS, False, dict(nh=(8, 13, 14), w=110, lean=-2, fh=(-15, 10, -10))),
    alhazen=(alhazen, a3.HS, False, dict(nh=(-9, -6, 14), w=200, fh=(16, 12, -5), lean=-4, hy=46)),
    lovelace=(lovelace, a3.CS, False, dict(nh=(12, 10, 14), w=92, lean=-3, fh=(-9, -14, -10), hy=46)),
    mendeleev=(mendeleev, a3.MS, False, dict(nh=(5, 11, 14), w=104, fh=(-16, 2, -11), lean=-2)))


def install(C):
    for id, (f, S, two, fl) in BODY.items(): C[id].update(f(Kit(id, S, two, fl)))
