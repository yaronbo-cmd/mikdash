#!/usr/bin/env python3
"""Wallet economy simulation (arnak-he.md 3.1, test "simulation" in 13).
1,000 simulated children x 8 weeks. A MODEL with stated assumptions, not a measurement.
Two behaviours: "plan" (children spend as the design target in 3.2: about 60% shop, 10% shifts,
20% giving) and "saver" (one purchase on 60% of play days, little giving).
Run: python3 tools/arnak/sim.py [plan|saver] [seed]"""
import random, statistics, sys
mode = sys.argv[1] if len(sys.argv) > 1 else "plan"
seed = int(sys.argv[2]) if len(sys.argv) > 2 else 20261209
PLAN = mode == "plan"
R = random.Random(seed)
N, WEEKS, PPM = 1000, 8, 400                     # points per minute (3.1 assumption)
TYPES = [("light", .50, 15, 6), ("heavy", .20, 45, 6), ("two_days", .20, 30, 2), ("solo", .10, 15, 6)]
CHEST = [10, 15, 20, 25, 30]
LEAGUE = [20, 15, 15, 12, 12, 12, 8, 8, 8, 8, 6, 6]
PRICES = [15, 20, 25, 30, 40, 50, 50]

class Kid:
    def __init__(s, i):
        x = R.random(); acc = 0
        for name, p, mins, days in TYPES:
            acc += p
            if x <= acc: s.type, s.mins, s.days = name, mins, days; break
        s.i = i; s.reg = s.stip = s.gift = s.legacy = 0; s.rem = 0
        s.giver = R.random() < (.85 if PLAN else .45); s.secret = R.random() < (.5 if PLAN else .25); s.gifts_on = R.random() < .30
        s.seller = R.random() < .20; s.sib = None
        s.earned_reg = s.sent_total = 0; s.first_finish_day = None; s.spent_shop = s.spent_give = s.spent_shift = 0
        if R.random() < .10:                      # came from the solo beta with an opening balance
            ob = R.randint(300, 2300); s.stip += min(ob, 2000); s.legacy += max(0, ob - 2000)
    def bal(s): return s.reg + s.stip + s.gift + s.legacy
    def buy(s, price):                            # order: regular -> stipend -> gift -> legacy (2.3)
        if s.bal() < price: return False
        for a in ("reg", "stip", "gift", "legacy"):
            t = min(getattr(s, a), price); setattr(s, a, getattr(s, a) - t); price -= t
        return True
    def give_pool(s, amt):                        # shofar / secret: regular then stipend
        amt = min(amt, s.reg + s.stip); t = min(s.reg, amt); s.reg -= t; s.stip -= amt - t; return amt

kids = [Kid(i) for i in range(N)]
band_kids = [k for k in kids if k.type != "solo"]; R.shuffle(band_kids)
bands = [band_kids[i:i + 8] for i in range(0, len(band_kids), 8)]
band_of = {k.i: b for b in bands for k in b}
sibs = []
for _ in range(25):                               # 25 sibling pairs inside bands
    b = R.choice(bands)
    if len(b) >= 2:
        a, c = R.sample(b, 2)
        if a.sib is None and c.sib is None: a.sib, c.sib = c, a; sibs.append((a, c)); a.gifts_on = c.gifts_on = True
max_sent = max_recv = max_sib = 0; med_by_week = []; day = 0
for w in range(WEEKS):
    sent = {k.i: 0 for k in kids}; recv = {k.i: 0 for k in kids}; shofar = {k.i: 0 for k in kids}
    sibflow = {id(p): 0 for p in sibs}
    for d in range(6):
        day += 1
        for k in kids:
            if d >= k.days and k.days < 6: continue
            pts = k.mins * PPM + k.rem; e = pts // 1000; k.rem = pts % 1000
            k.reg += e; k.earned_reg += e; k.stip += 10
            if k.seller and R.random() < .3: m = R.randint(1, 5); k.reg += m; k.earned_reg += m
            for _ in range(2 if PLAN else 1):     # shop
                if R.random() < (.62 if PLAN else .6):
                    p = R.choice(PRICES)
                    if k.buy(p):
                        k.spent_shop += p
                        if p == 50 and k.first_finish_day is None: k.first_finish_day = day
            if PLAN and R.random() < .22 and k.buy(15): k.spent_shift += 15   # crew shift
            if k.giver and R.random() < (.75 if PLAN else .5):       # shofar, cap 30 a week
                a = min(R.choice([5, 5, 10, 10] if PLAN else [1, 5, 5, 10]), 30 - shofar[k.i])
                if a > 0 and k.reg + k.stip >= a: g = k.give_pool(a); shofar[k.i] += g; k.spent_give += g
            if k.secret and R.random() < .2 and k.reg + k.stip >= 5 and w >= 0:
                k.give_pool(5); k.spent_give += 5
            if w >= 4 and k.gifts_on and k.type != "solo" and R.random() < .25:   # gifts open after pilot
                mates = [m for m in band_of[k.i] if m is not k and m.gifts_on]
                if mates:
                    m = R.choice(mates); a = R.choice([5, 10, 20])
                    a = min(a, 20 - sent[k.i], 40 - recv[m.i], k.reg)             # regular only
                    if k.sib is m:
                        pair = next(p for p in sibs if k in p); a = min(a, 10 - sibflow[id(pair)])
                    if a >= 5:
                        a -= a % 5; k.reg -= a; m.gift += a; sent[k.i] += a; recv[m.i] += a
                        k.sent_total += a; k.spent_give += a
                        if k.sib is m: sibflow[id(pair)] += a
    for b in bands:                               # Saturday night: chests + league
        opened = R.choice([3, 4, 4, 5, 5]); c = sum(CHEST[:opened])
        for k in b: k.reg += c; k.earned_reg += c
    for k in kids:
        if k.type == "solo": k.reg += 100; k.earned_reg += 100
        l = int(R.choice(LEAGUE) * R.choice([1.0, 1.2, 1.4, 1.6, 1.8, 2.0])); k.reg += l; k.earned_reg += l
    max_sent = max(max_sent, max(sent.values())); max_recv = max(max_recv, max(recv.values()))
    if sibs: max_sib = max(max_sib, max(sibflow.values()))
    med_by_week.append(int(statistics.median(k.bal() for k in kids if k.legacy == 0 and k.stip < 1500)))
fresh = [k for k in kids if k.first_finish_day is not None or True]
no_open = [k for k in kids if k.stip < 1500 and k.legacy == 0]
bal = sorted(k.bal() for k in no_open)
print("behaviour", mode, "|", "seed", seed, "| children", N, "| weeks", WEEKS)
print("median balance per week (children without an opening balance):", med_by_week)
print("end: median", bal[len(bal) // 2], "| 90th percentile", bal[int(len(bal) * .9)], "| max", bal[-1])
late = [k for k in kids if k.first_finish_day is None or k.first_finish_day > 12]
print("children who did not buy a 50-dinar finish within 2 weeks (12 open days):", len(late),
      "| of them could not afford one:", sum(1 for k in late if k.type != "x" and (k.mins * PPM * min(k.days, 6) * 2 // 1000 + 20 * k.days) < 50))
print("max sent by one child in a week:", max_sent, "(cap 20) | max received:", max_recv, "(cap 40) | max sibling pair:", max_sib, "(cap 10)")
print("children who sent more than they earned in 'regular':", sum(1 for k in kids if k.sent_total > k.earned_reg))
ts, tg, th = sum(k.spent_shop for k in kids), sum(k.spent_give for k in kids), sum(k.spent_shift for k in kids)
inc = sum(k.earned_reg for k in kids) + sum(10 * k.days * WEEKS for k in kids)
print("share of income: shop %.0f%% | shifts %.0f%% | giving %.0f%% | kept %.0f%%" % (100 * ts / inc, 100 * th / inc, 100 * tg / inc, 100 * (inc - ts - tg - th) / inc))
cross = next((i + 1 for i, m in enumerate(med_by_week) if m > 300), None)
print("first week with median above 300:", cross)
