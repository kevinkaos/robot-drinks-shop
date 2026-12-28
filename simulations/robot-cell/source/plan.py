"""Plan one tea, one coffee and clearing a forgotten drink with the real TM5-900, check every move, and write ../data.js.

Checked in MuJoCo at every sample: joint limits, joint speed, collisions with the
machines and lockers, and how close the arm gets to anything.
Run:  pip install mujoco numpy && python plan.py
"""
import json
import numpy as np
import mujoco
import cell

m, d = cell.load()
gid = lambda n: m.geom(n).id
ARM = [gid(f"g{i}") for i in range(1, 7)] + [gid("grip_palm"), gid("grip_a"), gid("grip_b")]
CUP = gid("cup")
WORLD = [i for i in range(m.ngeom) if m.geom_bodyid[i] == 0]
# surfaces the cup is meant to stand on or skim over
TRAYS = {i for i in WORLD if m.geom(i).name.endswith(("tray", "stand")) or m.geom(i).name.startswith("lock_floor")}
site = m.site("tcp").id

# ---- speed settings (ours, not Techman's): kept well under the arm's own limits
V_EMPTY, V_FULL = 0.55, 0.40          # share of Techman's joint speed limit
A_JOINT = 5.0                         # rad/s^2; Techman's public file gives no figure
TCP_A_FULL, TCP_V_FULL = 1.6, 0.7     # m/s^2 and m/s while carrying an open drink
TCP_V_EMPTY = 1.1                     # m/s with no drink

# ---- how long each machine works, in seconds (assumptions, adjustable on the page)
MACHINE = {"cup": 1.0, "ice": 4.0, "tea": 10.0, "coffee": 35.0, "seal": 6.0}
GRIP = 0.5


def fk(q):
    d.qpos[:] = q
    mujoco.mj_kinematics(m, d); mujoco.mj_comPos(m, d)
    return d.site_xpos[site].copy(), d.site_xmat[site].reshape(3, 3).copy()


def target(p, u, flip):
    """Gripper points along u, cup upright. flip turns the wrist half a turn."""
    z = u / np.linalg.norm(u); y = np.array([0, 0, 1.0]) * (-1 if flip else 1); x = np.cross(y, z)
    return p, np.stack([x, y, z], 1)


def ik(p, u, q0, flip=False, it=300):
    q = q0.copy(); P, R = target(np.asarray(p, float), np.asarray(u, float), flip)
    jp, jr, e = np.zeros((3, 6)), np.zeros((3, 6)), np.zeros(6)
    for _ in range(it):
        x, X = fk(q); e[:3] = P - x
        dR = R @ X.T; e[3:] = 0.5 * np.array([dR[2, 1] - dR[1, 2], dR[0, 2] - dR[2, 0], dR[1, 0] - dR[0, 1]])
        if np.abs(e[:3]).max() < 2e-5 and np.abs(e[3:]).max() < 1e-4 and np.trace(dR) > 2.9:
            return q
        mujoco.mj_jacSite(m, d, jp, jr, site); J = np.vstack([jp, jr])
        dq = J.T @ np.linalg.solve(J @ J.T + 1e-5 * np.eye(6), e)
        q = np.clip(q + dq * min(1, 0.25 / (np.abs(dq).max() + 1e-9)), -cell.LIMIT, cell.LIMIT)
    return None


def clearance(q, holding, allow=()):
    """Smallest gap between the arm (and the cup, if held) and everything else, in metres."""
    fk(q); mujoco.mj_forward(m, d); best, who = 1.0, ""
    ft = np.zeros(6)
    for a in ARM + ([CUP] if holding else []):
        for w in WORLD:
            if w in allow and (a == CUP or m.geom(a).name.startswith("grip")): continue
            if a == ARM[0] and m.geom(w).name == "pedestal": continue
            g = mujoco.mj_geomDistance(m, d, a, w, 0.35, ft)
            if g < best: best, who = g, f"{m.geom(a).name}/{m.geom(w).name}"
    # the arm against itself: gripper, cup and wrist against the upper arm and base
    for a in ARM[3:] + ([CUP] if holding else []):
        for b in [gid("g0"), gid("g1"), gid("g2")]:
            if (a, b) == (ARM[3], gid("g2")): continue
            g = mujoco.mj_geomDistance(m, d, a, b, 0.35, ft)
            if g < best: best, who = g, f"{m.geom(a).name}/{m.geom(b).name}"
    return best, who


def seeds():
    for s2 in (-0.4, 0.2, -1.0):
        for e in (1.6, 2.1, 1.1, -1.6, -2.1):
            for w1 in (-1.2, 0.0, 1.4, -2.4, 2.6):
                for w2 in (1.57, -1.57): yield s2, e, w1, w2


def solve(p, u, near=None, holding=True, allow=()):
    """Best collision-free pose for a target; keeps close to `near` if given."""
    if near is not None:
        q = ik(p, u, near, FLIP)
        if q is not None and clearance(q, holding, allow)[0] > 0.004: return q
    best = None; a = np.arctan2(p[1], p[0])
    for s2, e, w1, w2 in seeds():
        for off in (0, np.pi):
            q = ik(p, u, np.array([a + off if a + off < 4.6 else a + off - 2 * np.pi, s2, e, w1, w2, 0]), FLIP, 120)
            if q is None: continue
            c = clearance(q, holding, allow)[0]
            if c < 0.004: continue
            cost = (np.abs(q - near).max() if near is not None else 0) - 2 * min(c, .05) + 2 * (np.abs(q) / cell.LIMIT).max()
            if best is None or cost < best[0]: best = (cost, q)
    return None if best is None else best[1]


def line(p0, p1, u, q0, n=14):
    """Straight-line move of the cup, solved point by point."""
    out = [q0]
    for k in range(1, n + 1):
        q = ik(np.asarray(p0) + (np.asarray(p1) - p0) * k / n, u, out[-1], FLIP)
        if q is None or np.abs(q - out[-1]).max() > 0.35: return None
        out.append(q)
    return out


def swing(p0, u0, p1, u1, q0, step=0.03, turn=-1):
    """Move round the arm in an arc, cup upright. turn: -1 clockwise (station to station), 1 to unwind."""
    P = [(np.hypot(p[0], p[1]), np.arctan2(p[1], p[0]), p[2], np.arctan2(u[1], u[0])) for p, u in ((p0, u0), (p1, u1))]
    a, b = np.array(P[0]), np.array(P[1])
    for i in (1, 3):
        w = (turn * (b[i] - a[i]) + 0.05) % (2 * np.pi) - 0.05                  # angle to travel in that direction
        b[i] = a[i] + turn * w
    n = max(8, int(np.abs(b - a)[[1, 3]].max() / step)); out = [q0]
    for k in range(1, n + 1):
        w = k / n; c = a + (b - a) * w
        q = ik([c[0] * np.cos(c[1]), c[0] * np.sin(c[1]), c[2]], [np.cos(c[3]), np.sin(c[3]), 0], out[-1], FLIP)
        if q is None or np.abs(q - out[-1]).max() > 0.4: return None
        out.append(q)
    return out


def tilt(q):
    """How far the cup leans from upright, in degrees."""
    return float(np.degrees(np.arccos(np.clip(abs(fk(q)[1][2, 1]), -1, 1))))


def smooth(path, step=0.012, sig=5):
    """Resample a joint path evenly and round its corners, keeping both ends exact."""
    P = np.array(path); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
    keep = np.r_[True, np.diff(L) > 1e-9]; P, L = P[keep], L[keep]
    n = max(12, int(L[-1] / step)); S = np.linspace(0, L[-1], n)
    Q = np.stack([np.interp(S, L, P[:, j]) for j in range(6)], 1)
    if n > 6 * sig:
        k = np.exp(-0.5 * (np.arange(-3 * sig, 3 * sig + 1) / sig) ** 2); k /= k.sum(); w = 3 * sig
        E = np.vstack([2 * Q[0] - Q[w:0:-1], Q, 2 * Q[-1] - Q[-2:-w - 2:-1]])
        Q = np.stack([np.convolve(E[:, j], k, "valid") for j in range(6)], 1)
    return Q


def timing(Q, full):
    """Fastest speed along the path that respects joint speed, joint acceleration and cup limits."""
    n = len(Q); s = np.linspace(0, 1, n); h = s[1]
    X = np.array([fk(q)[0] for q in Q])
    q1, x1 = np.gradient(Q, h, axis=0), np.gradient(X, h, axis=0)
    q2, x2 = np.gradient(q1, h, axis=0), np.gradient(x1, h, axis=0)
    vmax = cell.VMAX * (V_FULL if full else V_EMPTY); tv = TCP_V_FULL if full else TCP_V_EMPTY; ta = TCP_A_FULL if full else 6.0
    e = 1e-9
    cap = np.minimum((vmax / (np.abs(q1) + e)).min(1), tv / (np.linalg.norm(x1, axis=1) + e))
    cap = np.minimum(cap, np.sqrt(0.6 * A_JOINT / (np.abs(q2).max(1) + e)))
    cap = np.minimum(cap, np.sqrt(0.6 * ta / (np.linalg.norm(x2, axis=1) + e)))
    acc = np.minimum((0.4 * A_JOINT / (np.abs(q1) + e)).min(1), 0.7 * ta / (np.linalg.norm(x1, axis=1) + e))
    v2 = cap ** 2; v2[0] = v2[-1] = 0
    for i in range(1, n): v2[i] = min(v2[i], v2[i - 1] + 2 * min(acc[i - 1], acc[i]) * h)
    for i in range(n - 2, -1, -1): v2[i] = min(v2[i], v2[i + 1] + 2 * min(acc[i + 1], acc[i]) * h)
    v = np.sqrt(v2); dt = 2 * h / (v[1:] + v[:-1] + 1e-9)
    return np.r_[0, np.cumsum(dt)]


FLIP = False
FPS = 25


class Run:
    def __init__(self, q): self.q = q; self.steps = []; self.t = 0.0

    def step(self, key, title, note): self.steps.append({"key": key, "title": title, "note": note, "parts": []})

    def move(self, pts, full=False, holding=False, allow=()):
        """pts: list of joint waypoints, starting at the current pose."""
        Q = smooth(pts); T = timing(Q, full); n = max(2, int(np.ceil(T[-1] * FPS)) + 1); tt = np.linspace(0, T[-1], n)
        q = np.stack([np.interp(tt, T, Q[:, j]) for j in range(6)], 1)
        fine = np.stack([np.interp(np.linspace(0, T[-1], 160), T, Q[:, j]) for j in range(6)], 1)
        c = min((clearance(x, holding, allow) for x in fine), key=lambda z: z[0])
        hh = T[-1] / 400; f = np.stack([np.interp(np.arange(401) * hh, T, Q[:, j]) for j in range(6)], 1)
        vel = np.abs(np.gradient(f, hh, axis=0)); xyz = np.array([fk(x)[0] for x in f])
        ker = np.ones(15) / 15; A = np.gradient(np.stack([np.convolve(np.gradient(xyz[:, j], hh), ker, "same") for j in range(3)], 1), hh, axis=0)[20:-20]
        self.steps[-1]["parts"].append({"kind": "move", "dur": round(float(T[-1]), 2), "q": q.round(4).tolist(), "hold": holding, "full": full,
            "gap": round(float(c[0]) * 1000), "gapWith": c[1], "speed": round(float((vel / cell.VMAX).max()), 2),
            "acc": round(float(np.linalg.norm(A, axis=1).max()), 2), "limit": round(float((np.abs(q) / cell.LIMIT).max()), 2), "tilt": round(max(tilt(x) for x in fine), 1)})
        self.q = pts[-1]

    def wait(self, who, dur, what, hold):
        self.steps[-1]["parts"].append({"kind": "wait", "who": who, "dur": dur, "what": what, "hold": hold})


def pose(q):
    x, X = fk(q); u = X[:, 2].copy(); u[2] = 0
    return x, u / np.linalg.norm(u)


def go(run, p, u, back, full, holding, tray, up=0.0, via=None):
    """Pull out of the last machine, swing round, and slide straight into the next one."""
    p, u = np.asarray(p), np.asarray(u); pre = p - u * back + np.array([0, 0, up]); allow = TRAYS
    out = [run.q] + getattr(run, "retreat", [])[1:]                       # straight back out of the last machine
    arc = [out[-1]] if via is None else swing(*pose(out[-1]), *via, out[-1])
    arc = arc and (lambda b: b and arc + b[1:])(swing(*pose(arc[-1]), pre, u, arc[-1]))
    if arc is None: raise SystemExit(f"cannot swing round to {pre.round(3)}")
    q_pre = arc[-1]
    ln = line(pre, p + np.array([0, 0, up]), u, q_pre)
    if ln is None: raise SystemExit(f"cannot slide into {p.round(3)}")
    dn = line(p + np.array([0, 0, up]), p, u, ln[-1], 5) if up else [ln[-1]]
    if dn is None: raise SystemExit("cannot lower the cup")
    run.move(out + arc[1:] + ln[1:] + dn[1:], full, holding, allow)
    run.retreat = dn[::-1] + ln[::-1][1:]


def make(kind, home):
    """Everything up to the sealed cup. deliver() adds the locker."""
    r = Run(home); G = lambda who, hold: r.wait("arm", GRIP, who, hold)
    p, u = cell.station("cup"); r.step("cup", "Take a paper cup", "The dispenser drops one cup. The gripper closes on it from the side.")
    go(r, p, u, 0.17, False, False, True); r.wait("cup", MACHINE["cup"], "Cup drops", False); G("Gripper closes", True)
    p, u = cell.station("ice"); r.step("ice", "Add ice", "The arm holds the cup under the chute.")
    go(r, p, u, 0.17, False, True, True, 0.012); r.wait("ice", MACHINE["ice"], "Ice drops", True)
    if kind == "tea":
        p, u = cell.station("tea"); r.step("tea", "Pour the black tea", "The arm holds the cup under the tap of the tea fridge.")
        go(r, p, u, 0.17, False, True, True, 0.012); r.wait("tea", MACHINE["tea"], "Tea pours", True)
    else:
        p, u = cell.station("coffee"); r.step("coffee", "Brew the coffee", "The arm sets the cup down and backs away. The machine grinds and brews on its own.")
        go(r, p, u, 0.17, False, True, True, 0.012); G("Gripper opens", False); r.move(r.retreat, False, False, TRAYS); r.retreat = r.retreat[::-1][-1:]
        r.wait("coffee", MACHINE["coffee"], "Coffee brews", False)
        r.retreat = []; r.move(line(p - u * .17 + np.array([0, 0, .012]), p, u, r.q), False, False, TRAYS); G("Gripper closes", True)
        r.retreat = line(p, p - u * .17 + np.array([0, 0, .012]), u, r.q)
    p, u = cell.station("seal"); r.step("seal", "Seal the top", "The arm sets the cup on the sealer's tray and lets go. The machine pulls it in, seals it and pushes it back out.")
    go(r, p, u, 0.17, True, True, True, 0.012); G("Gripper opens", False); r.move(r.retreat, False, False, TRAYS)
    r.wait("seal", MACHINE["seal"], "Film seals", False)
    r.move(line(p - u * .17 + np.array([0, 0, .012]), p, u, r.q), False, False, TRAYS); G("Gripper closes", True); r.retreat = line(p, p - u * .17 + np.array([0, 0, .012]), u, r.q)
    return r


def deliver(made, slot, home):
    """Take the sealed cup to one locker and go back to the start. Leaves `made` untouched."""
    r = Run(made.q); r.retreat = made.retreat; G = lambda who, hold: r.wait("arm", GRIP, who, hold)
    p, u = cell.locker(slot); r.step("lock", "Put it in a pickup locker", "The customer's locker lights up once the arm is clear.")
    go(r, p, u, 0.19, False, True, True, 0.012, CLEAR); G("Gripper opens", False)
    r.move(r.retreat, False, False, TRAYS); back = swing(*pose(r.q), *CLEAR, r.q, turn=1)
    back = back and (lambda b: b and back + b[1:])(swing(*pose(back[-1]), *pose(home), back[-1], turn=1))
    if back is None: raise SystemExit('cannot get back to the start')
    if np.abs(back[-1] - home).max() > 0.02: raise SystemExit('the arm does not unwind to its start pose')
    back[-1] = home
    r.step('home', 'Back to the start', 'The arm turns back the way it came, so its cables unwind, and waits for the next order.'); r.move(back, False, False, TRAYS); return r


def clear(slot, home):
    """Take a forgotten drink back out of one locker, drop it in the return bin and go back to the start."""
    r = Run(home); G = lambda who, hold: r.wait("arm", GRIP, who, hold); (p, u), up = cell.locker(slot), np.array([0, 0, .012]); pre = p - u * .19 + up
    there = swing(*pose(home), *CLEAR, home); turn = there and swing(*pose(there[-1]), pre, u, there[-1]); into = turn and line(pre, p + up, u, turn[-1]); down = into and line(p + up, p, u, into[-1], 5)
    if not down: raise SystemExit("cannot reach into the locker")
    r.step("take", "Take the forgotten drink", "Nobody collected it in time. The arm reaches into the locker from behind."); r.move(there + turn[1:] + into[1:] + down[1:], False, False, TRAYS); G("Gripper closes", True)
    back = swing(pre, u, *CLEAR, into[0], turn=1); over = back and swing(*pose(back[-1]), *DROP, back[-1], turn=1)
    if not over: raise SystemExit("cannot reach the return bin")
    r.step("bin", "Drop it in the return bin", "The bin stands beside the staff door. The technician empties it at the next visit."); r.move(down[::-1] + into[::-1][1:] + back[1:] + over[1:], False, True, TRAYS); G("Gripper opens", False)
    end = swing(*CLEAR, *pose(home), back[-1], turn=1)
    if end is None or np.abs(end[-1] - home).max() > 0.02: raise SystemExit("the arm does not unwind to its start pose")
    end[-1] = home; r.step("home", "Back to the start", "The locker is free again."); r.move(over[::-1] + end[1:], False, False, TRAYS); return r


def candidates(p, u):
    """All distinct ways the arm can hold the start pose, best joint margin first."""
    found = []; a = np.arctan2(p[1], p[0])
    for s2, e, w1, w2 in seeds():
        for off in (0, np.pi / 2, np.pi, -np.pi / 2):
            q = ik(p, u, np.array([np.clip(a + off, -4.6, 4.6), s2, e, w1, w2, 0]), FLIP, 150)
            if q is None: continue
            for turn in (0, 2 * np.pi, -2 * np.pi):
                z = q.copy(); z[0] += turn
                if abs(z[0]) < cell.LIMIT[0] - 0.05 and clearance(z, False, TRAYS)[0] > 0.01 and not any(np.abs(z - f).max() < 0.05 for f in found): found.append(z)
    return sorted(found, key=lambda q: (np.abs(q) / cell.LIMIT).max())


def cost(runs):
    mv = [p for r in runs for s in r.steps for p in s["parts"] if p["kind"] == "move"]
    if min(p["gap"] for p in mv) < 10 or max(p["limit"] for p in mv) > 0.97: return None
    return sum(p["dur"] for p in mv) + 6 * max(p["limit"] for p in mv)


# a clear spot between the sealer and the lockers: the cup rises or drops here, away from both
CLEAR = (np.array([0.30, -0.30, cell.STATIONS["seal"][2] + cell.CUP_H / 2 + 0.012]), np.array([1.0, -1.0, 0]) / np.sqrt(2))
DROP = (np.array([0.52, -0.42, 1.06]), np.array([0.52, -0.42, 0]) / np.hypot(0.52, 0.42))      # above the return bin, cup centre
SLOTS = range(len(cell.LOCKER_X) * len(cell.LOCKER_Z))


def attempt(job):
    """Plan both drinks to every locker from one start pose. Returns (cost or None, reason, plan)."""
    global FLIP
    FLIP, home = job; full = {}
    try:
        for kind in ("tea", "coffee"):
            made = make(kind, home); full[kind] = (made, [deliver(made, s, home) for s in SLOTS])
    except SystemExit as e:
        return None, str(e), None
    c = cost([r for made, ends in full.values() for r in [made] + ends])
    return c, "too close to a joint limit or a machine", {k: {"steps": a.steps, "lock": [e.steps for e in b]} for k, (a, b) in full.items()}


def report(name, steps):
    tot = 0
    for s in steps:
        M = [p for p in s["parts"] if p["kind"] == "move"]; mv = sum(p["dur"] for p in M); wt = sum(p["dur"] for p in s["parts"] if p["kind"] == "wait"); tot += mv + wt
        g = min((p["gap"], p["gapWith"]) for p in M)
        print(f"{name:16}{s['title']:28} move {mv:5.1f} wait {wt:5.1f} gap {g[0]:4} mm {g[1]:26} speed {max(p['speed'] for p in M):.2f} acc {max(p['acc'] for p in M):.2f} limit {max(p['limit'] for p in M):.2f} tilt {max(p['tilt'] for p in M)}")
    return tot


if __name__ == "__main__":
    import multiprocessing
    p, u = cell.station("cup"); start = np.array([*(u[:2] * (cell.STATIONS["cup"][1] - 0.17)), cell.STATIONS["cup"][2] + cell.CUP_H / 2]); jobs = []
    for FLIP in (False, True): jobs += [(FLIP, h) for h in candidates(start, u)]
    best = None; seen = {}
    with multiprocessing.Pool(max(1, multiprocessing.cpu_count() - 2)) as pool:
        for job, (c, why, plans) in zip(jobs, pool.imap(attempt, jobs)):
            if c is None: seen[why] = seen.get(why, 0) + 1
            elif best is None or c < best[0]: best = (c, job, plans)
    print(len(jobs), "start poses tried, rejected:", seen)
    if best is None: raise SystemExit("no workable plan")
    _, (FLIP, home), out = best; print("flip", FLIP, "start pose", home.round(2))
    ends = [clear(s, home) for s in SLOTS]
    if cost(ends) is None: raise SystemExit("clearing a locker comes too close to a joint limit or a machine")
    out["clear"] = {"steps": [], "lock": [r.steps for r in ends]}
    for kind, D in out.items():
        a = report(kind, D["steps"]); ends = [report(f"{kind} locker {i + 1}", e) for i, e in enumerate(D["lock"])]
        print(kind, "total", [round(a + e, 1) for e in ends], "s, by locker")
    json.dump(out, open("plan.json", "w"))
