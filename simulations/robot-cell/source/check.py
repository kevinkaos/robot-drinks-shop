"""Independent re-check of data.js: every saved frame, not just the ones the planner looked at."""
import json, re, sys
import numpy as np
import cell, plan, shop

text = open("../data.js").read(); data = json.loads(re.search(r"window\.CELL=(.*);", text, re.S).group(1)); bad = []
same = lambda a, b: json.dumps(a) == json.dumps(b)
if not same(data["shop"], json.loads(json.dumps(shop.export()))) or not np.allclose([b["c"] for b in data["boxes"]], [b[2] for b in cell.boxes()], atol=1e-4) or not np.allclose([b["s"] for b in data["boxes"]], [b[1] for b in cell.boxes()], atol=1e-4):
    bad.append("data.js is older than the layout: run plan.py and export.py")

for kind, D in data["plan"].items():
    for slot, end in enumerate(D["lock"]):
        gap = 1; lim = vel = lean = reach = 0; prev = first = None; jump = 0; hit = 0; frames = 0; total = 0
        for s in D["steps"] + end:
            for p in s["parts"]:
                total += p["dur"]
                if p["kind"] != "move": continue
                Q = np.array(p["q"]); n = len(Q); dt = p["dur"] / (n - 1); frames += n
                if prev is not None: jump = max(jump, np.abs(Q[0] - prev).max())
                if first is None: first = Q[0]
                prev = Q[-1]; vel = max(vel, (np.abs(np.diff(Q, axis=0)) / dt / cell.VMAX).max()); lim = max(lim, (np.abs(Q) / cell.LIMIT).max())
                for q in Q:
                    c = plan.clearance(q, p["hold"], plan.TRAYS)[0]; gap = min(gap, c); hit += c <= 0; x, R = plan.fk(q); reach = max(reach, np.hypot(x[0], x[1]))
                    if p["hold"]: lean = max(lean, plan.tilt(q))
        jump = max(jump, np.abs(prev - first).max())            # the next drink must be able to start from here
        print(f"{kind} to locker {slot + 1}: {total:.1f} s, {frames} frames, {hit} collisions, smallest gap {gap*1000:.0f} mm, top joint speed {vel*100:.0f}% of limit, joints use {lim*100:.0f}% of range, cup leans {lean:.2f} deg, furthest reach {reach*1000:.0f} mm, largest jump {jump:.4f} rad")
        if hit or lim > 1 or vel > 1 or lean > 1 or jump > 0.01: bad.append(f"{kind} to locker {slot + 1}")
print(); bad += shop.check()
sys.exit("FAILED: " + ", ".join(bad) if bad else print("\nall checks passed"))
