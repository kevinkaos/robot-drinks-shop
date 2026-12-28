"""The shop around the robot: room, staff door, storage and standing places. One layout for both simulations.

Same axes as cell.py: metres, the arm stands at (0, 0), customers are on the -y side.
Run:  python shop.py     checks that people can get around, then draws docs/floor-plan.svg
"""
import heapq, math, os, sys
import numpy as np
import cell

# ---- the layout. Rectangles are x0, y0, x1, y1
ROOM = (-1.59, -3.18, 1.71, 1.82)            # 3.3 x 5 m inside; the street side (-y) is open. The arm stands 6 cm left of centre: the sealer needs the room
WALL_Y = (-0.75, -0.71)                      # the partition between customers and the robot
DOOR = (0.84, 1.64)                          # staff door in that partition, hinged at the right, opens towards customers
LOCKERS = (-0.37, 0.37)
FIXED = {"Sink and water filter": (-1.59, -0.71, -1.07, -0.31), "Spare cups and stock": (1.21, 1.35, 1.71, 1.82),
         "Tea brewer": (-1.59, 1.54, -1.01, 1.82)}                          # fills the tea keg; the technician uses it, not the arm
SCREEN = (-1.59, -1.75, -1.47, -1.25)        # order screen on the left wall
LINE = [(-1.09, -1.50), (-1.09, -2.10), (-1.09, -2.70), (-1.09, -3.30), (-0.59, -3.55), (0.01, -3.55), (0.61, -3.55), (1.21, -3.55)]
WAIT = [(0.86, -1.85), (1.44, -1.85), (0.86, -2.42), (1.44, -2.42), (0.86, -2.99), (1.44, -2.99)]
PICKUP_Y = -1.12                             # where a customer stands to open a locker

# ---- how much space a person needs (ours, not a legal minimum)
STAFF_W, CUSTOMER_W, BODY_R, APART = 0.60, 0.50, 0.22, 0.55
STAND_D = 0.60                               # clear depth wanted behind each machine, to open it and work


def outer(st):
    """Distance from the arm to the back of a machine."""
    a = math.radians(cell.STATIONS[st][0]); u = np.array([math.cos(a), math.sin(a)])
    return max(float(p @ u) for n, s, c, y in cell.boxes() if n.startswith(st) for p in corners(s, c, y))


def corners(s, c, yaw):
    t = math.radians(yaw); u, v = np.array([math.cos(t), math.sin(t)]), np.array([-math.sin(t), math.cos(t)])
    return [np.array(c[:2]) + u * a * s[0] / 2 + v * b * s[1] / 2 for a, b in ((1, 1), (1, -1), (-1, -1), (-1, 1))]


def service():
    """Where the technician stands for each machine: right behind it."""
    out = {}
    for st, (a, _, _) in cell.STATIONS.items():
        r = outer(st) + STAFF_W / 2 + 0.03; out[st] = (r * math.cos(math.radians(a)), r * math.sin(math.radians(a)))
    out["sink"] = (-1.25, 0.02); out["stock"] = (1.38, 1.02); out["brewer"] = (-0.64, 1.49)
    return out


def solids(door_open, bin=True):
    """Everything a person can't walk through: centre, half size, angle."""
    rect = lambda r: (np.array([(r[0] + r[2]) / 2, (r[1] + r[3]) / 2]), np.array([r[2] - r[0], r[3] - r[1]]) / 2, 0.0)
    x0, y0, x1, y1 = ROOM; w = 0.1
    out = [rect(r) for r in ((x0 - w, y0, x0, y1), (x1, y0, x1 + w, y1), (x0, y1, x1, y1 + w), SCREEN, *FIXED.values())]
    out += [rect((x0, WALL_Y[0], DOOR[0], WALL_Y[1])), rect((DOOR[1], WALL_Y[0], x1, WALL_Y[1]))]
    out.append(rect((DOOR[1], WALL_Y[0] - (DOOR[1] - DOOR[0]), DOOR[1] + 0.04, WALL_Y[0])) if door_open else rect((DOOR[0], WALL_Y[0], DOOR[1], WALL_Y[1])))
    return out + [(np.array(c[:2]), np.array(s[:2]) / 2, math.radians(a)) for n, s, c, a in cell.boxes() if bin or n != "return_bin"] + [(np.zeros(2), np.array([.13, .13]), 0.0)]


def distance(P, things, people=()):
    """Distance from each point to the nearest solid or standing person."""
    D = np.full(P.shape[:-1], 9.0)
    for c, h, a in things:
        d = P - c; x, y = d[..., 0] * math.cos(a) + d[..., 1] * math.sin(a), -d[..., 0] * math.sin(a) + d[..., 1] * math.cos(a)
        ox, oy = np.abs(x) - h[0], np.abs(y) - h[1]
        D = np.minimum(D, np.hypot(np.maximum(ox, 0), np.maximum(oy, 0)) + np.minimum(np.maximum(ox, oy), 0))
    for p in people: D = np.minimum(D, np.linalg.norm(P - np.array(p), axis=-1) - BODY_R)
    return D


STEP = 0.02
GX, GY = np.arange(ROOM[0], ROOM[2] + 1e-9, STEP), np.arange(ROOM[1] - 0.8, ROOM[3] + 1e-9, STEP)
GRID = np.stack(np.meshgrid(GX, GY, indexing="ij"), -1)


def widest(D, start):
    """For every point: the width of the tightest spot on the best way there from `start`."""
    at = lambda p: (int(round((p[0] - GX[0]) / STEP)), int(round((p[1] - GY[0]) / STEP)))
    W = np.full(D.shape, -1.0); s = at(start); W[s] = D[s]; heap = [(-W[s], s)]
    while heap:
        w, (i, j) = heapq.heappop(heap)
        if -w < W[i, j]: continue
        for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (1, -1), (-1, 1), (-1, -1)):
            k = (i + a, j + b)
            if 0 <= k[0] < D.shape[0] and 0 <= k[1] < D.shape[1]:
                v = min(-w, D[k])
                if v > W[k] and v > 0.05: W[k] = v; heapq.heappush(heap, (-v, k))
    return lambda p: 2 * W[at(p)]


def depth_behind(st):
    """Clear distance from the back of a machine to whatever is behind it, across its middle 30 cm."""
    a = math.radians(cell.STATIONS[st][0]); u, v = np.array([math.cos(a), math.sin(a)]), np.array([-math.sin(a), math.cos(a)]); r = np.arange(0.01, 2, 0.005)
    out = [(outer(st) + r)[:, None] * u + v * o for o in (-0.15, 0, 0.15)]
    return min(float(r[np.argmax(distance(P, solids(False)) < 0.004)]) for P in out)


def check():
    bad = []; row = lambda name, got, want, unit="m": (print(f"  {name:46}{got:5.2f} {unit}  need {want:.2f}  {'ok' if got >= want - 1e-6 else 'FAIL'}"), got >= want - 1e-6 or bad.append(name))
    crowd = [LINE[0], LINE[1], LINE[2], *WAIT]
    print("Technician, coming in from the street with nobody inside: tightest spot on the way to")
    go = widest(distance(GRID, solids(True)), (0, ROOM[1] - 0.5))
    for k, p in service().items(): row(k, go(p), STAFF_W)
    print("Clear depth behind each machine")
    for st in cell.STATIONS: row(st, depth_behind(st), STAND_D)
    print(f"Customers, with {len(crowd)} people standing inside: tightest spot on the way to")
    go = widest(distance(GRID, solids(False), crowd), (0, ROOM[1] - 0.15))
    for i, x in enumerate(cell.LOCKER_X): row(f"lockers {i + 1} and {i + 4}", go((x, PICKUP_Y)), CUSTOMER_W)
    print("Standing places"); every = LINE + WAIT
    row("closest two people, centre to centre", min(math.dist(a, b) for i, a in enumerate(every) for b in every[:i]), APART)
    row("closest person to a wall or the screen", float(distance(np.array(every), solids(False)).min()), BODY_R)
    swing = min(max(0, math.dist(p, (DOOR[1], WALL_Y[0]))) for p in crowd) - BODY_R; row("standing people from the door hinge", swing, DOOR[1] - DOOR[0])
    print("Nobody can step in next to the arm"); go = widest(distance(GRID, solids(True, False)), (0, ROOM[1] - 0.5)); w = max(0, go((0.45, -0.35)))
    print(f"  widest way in beside the lockers                {w:5.2f} m  {'ok' if w < 0.3 else 'FAIL'}")
    if w >= 0.3: bad.append("the arm is not closed off")
    return bad


def export():
    """What the web pages need."""
    return {"room": ROOM, "wall": WALL_Y, "door": DOOR, "lockers": LOCKERS, "fixed": FIXED, "screen": SCREEN, "line": LINE, "wait": WAIT, "pickupY": PICKUP_Y,
            "service": {k: [round(v, 3) for v in p] for k, p in service().items()}}


def draw(path):
    K, x0, y1 = 150, ROOM[0] - 0.75, ROOM[3] + 0.5; X, Y = lambda x: (x - x0) * K, lambda y: (y1 - y) * K; W, H = X(ROOM[2] + 0.75), Y(ROOM[1] - 0.6); o = []
    poly = lambda pts, cl: o.append(f'<polygon class="{cl}" points="{" ".join(f"{X(p[0]):.1f},{Y(p[1]):.1f}" for p in pts)}"/>')
    rect = lambda r, cl: poly([(r[0], r[1]), (r[2], r[1]), (r[2], r[3]), (r[0], r[3])], cl)
    def text(x, y, lines, cl="t", anchor="middle"):
        for i, l in enumerate(lines): o.append(f'<text class="{cl}" text-anchor="{anchor}" x="{X(x):.1f}" y="{Y(y) + 5 + (i - (len(lines) - 1) / 2) * 17:.1f}">{l}</text>')
    def dim(a, b, label, off=(0, 0)):
        o.append(f'<line class="dim" x1="{X(a[0]):.1f}" y1="{Y(a[1]):.1f}" x2="{X(b[0]):.1f}" y2="{Y(b[1]):.1f}"/>'); text((a[0] + b[0]) / 2 + off[0], (a[1] + b[1]) / 2 + off[1], [label], "d")
    rx0, ry0, rx1, ry1 = ROOM; w = 0.08
    rect((rx0, ry0, rx1, WALL_Y[0]), "cust"); rect((rx0, WALL_Y[1], rx1, ry1), "staff"); o.append(f'<circle class="reach" cx="{X(0):.1f}" cy="{Y(0):.1f}" r="{0.66 * K:.0f}"/>')
    for r in ((rx0 - w, ry0, rx0, ry1 + w), (rx1, ry0, rx1 + w, ry1 + w), (rx0, ry1, rx1, ry1 + w)): rect(r, "wall")
    rect((rx0, WALL_Y[0], DOOR[0], WALL_Y[1]), "wall"); rect((DOOR[1], WALL_Y[0], rx1, WALL_Y[1]), "wall")
    for n, s, c, a in cell.boxes():
        if n.endswith(("stand", "body")): poly(corners(s, c, a), "m" if n.endswith("body") else "s")
        if n == "return_bin": poly(corners(s, c, a), "s"); text(c[0], c[1], ["Return", "bin"], "z")
        if n == "lock_base" or n.startswith("guard"): poly(corners(s, c, a), "lock" if n == "lock_base" else "wall")
    for r in FIXED.values(): rect(r, "s")
    rect(SCREEN, "lock"); L = DOOR[1] - DOOR[0]; o.append(f'<path class="swing" d="M{X(DOOR[0]):.1f} {Y(WALL_Y[0]):.1f} A{L*K:.0f} {L*K:.0f} 0 0 0 {X(DOOR[1]):.1f} {Y(WALL_Y[0]-L):.1f} L{X(DOOR[1]):.1f} {Y(WALL_Y[0]):.1f}"/>')
    for p in LINE[:3]: o.append(f'<circle class="p" cx="{X(p[0]):.1f}" cy="{Y(p[1]):.1f}" r="{BODY_R*K:.0f}"/>')
    for p in WAIT: o.append(f'<circle class="p q" cx="{X(p[0]):.1f}" cy="{Y(p[1]):.1f}" r="{BODY_R*K:.0f}"/>')
    stops = service(); trail = [(1.24, -3.3), (1.24, -0.4), stops["seal"], stops["tea"], stops["coffee"], stops["ice"], stops["cup"]]; trail[0] = (0.42, -3.3); trail.insert(1, (0.42, -1.45)); trail.insert(2, (1.19, -1.1))
    o.append('<polyline class="trail" points="' + " ".join(f"{X(p[0]):.1f},{Y(p[1]):.1f}" for p in trail) + '"/>')
    for k in cell.STATIONS: o.append(f'<circle class="stop" cx="{X(stops[k][0]):.1f}" cy="{Y(stops[k][1]):.1f}" r="6"/>')
    names = {"cup": ["Cups"], "ice": ["Ice"], "coffee": ["Coffee", "+ milk fridge"], "tea": ["Tea fridge", "and tap"], "seal": ["Sealer"]}
    for k, (a, r, _) in cell.STATIONS.items():
        q = (r + outer(k)) / 2 + (0.05 if k == "seal" else 0.0); text(q * math.cos(math.radians(a)), q * math.sin(math.radians(a)), names[k])
    text(0, 0, ["Robot", "arm"]); text(0, -0.68, ["Pickup lockers"]); text(-1.33, -0.51, ["Sink, water", "filter"]); text(1.46, 1.585, ["Stock, spare", "milk fridge"]); text(-1.30, 1.68, ["Tea brewer"]); text(-1.12, -1.14, ["Order screen"], "t"); text(1.24, -0.87, ["Staff door"])
    text(-1.09, -2.41, ["Ordering"], "z"); text(1.15, -2.14, ["Waiting"], "z"); text(-0.2, -2.0, ["Customers"], "big"); text(-0.75, ry0 - 0.18, ["Open to the street"], "z"); o.append(f'<circle class="stop" cx="{X(0.72):.1f}" cy="{Y(ry0-0.18):.1f}" r="6"/>'); text(0.8, ry0 - 0.18, ["Technician's route"], "z", "start")
    e = [outer("cup"), outer("seal"), outer("coffee")]; dim((rx0, 0.30), (-e[0], 0.30), f"{depth_behind('cup'):.2f} m", (0, 0.09)); dim((e[1], 0.32), (rx1, 0.32), f"{depth_behind('seal'):.2f} m", (0, 0.09)); dim((0.28, e[2]), (0.28, ry1), f"{depth_behind('coffee'):.2f} m", (0.24, 0))
    dim((rx0, ry1 + 0.25), (rx1, ry1 + 0.25), f"{rx1-rx0:.1f} m", (0, 0.1)); dim((rx1 + 0.3, ry0), (rx1 + 0.3, ry1), f"{ry1-ry0:.1f} m", (0.2, 0)); dim((rx0 - 0.3, WALL_Y[1]), (rx0 - 0.3, ry1), f"{ry1-WALL_Y[1]:.2f} m", (-0.22, 0)); dim((rx0 - 0.3, ry0), (rx0 - 0.3, WALL_Y[0]), f"{WALL_Y[0]-ry0:.2f} m", (-0.22, 0))
    css = "text{font:500 14px system-ui,'PingFang TC',sans-serif;fill:#17130f}.d{font-size:13px;fill:#1d3bff}.z{font-size:13px;fill:#5b5348}.big{font-size:19px;font-weight:700}.cust{fill:#fff3c9}.staff{fill:#eef1fb}.wall{fill:#26272d}.s{fill:#dcd5c5;stroke:#8d8577}.m{fill:#b9bfc7;stroke:#747b84}.lock{fill:#fff;stroke:#26272d}.reach{fill:#fff;stroke:#b9bfc7}.p{fill:#f2a38f}.q{fill:#f7c8a0}.dim{stroke:#1d3bff;stroke-width:1.5}.swing{fill:none;stroke:#26272d;stroke-dasharray:5 4}.trail{fill:none;stroke:#1f8a4c;stroke-width:3;stroke-dasharray:9 6;stroke-linejoin:round}.stop{fill:#1f8a4c}"
    open(path, "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:.0f} {H:.0f}" role="img" aria-label="Floor plan of the robot drinks shop"><style>{css}</style><rect width="100%" height="100%" fill="#fff"/>' + "".join(o) + "</svg>\n")


if __name__ == "__main__":
    bad = check()
    draw(os.path.join(cell.HERE, "../../../docs/floor-plan.svg"))
    sys.exit("does not fit: " + ", ".join(bad) if bad else print("everything fits"))
