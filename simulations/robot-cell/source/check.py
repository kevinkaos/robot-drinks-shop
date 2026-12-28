"""Independent re-check of ../data.js: every saved frame, not just the ones the planner looked at."""
import json, re
import numpy as np
import mujoco, cell, plan
data = json.loads(re.search(r"window\.CELL=(.*);", open("../data.js").read(), re.S).group(1)); fps = data["fps"]; worst = {}
for kind, D in data["plan"].items():
    gap = 1; lim = vel = lean = reach = 0; prev = first = None; jump = 0; hit = 0; frames = 0
    for s in D["steps"]:
        for p in s["parts"]:
            if p["kind"] != "move": continue
            Q = np.array(p["q"]); n = len(Q); dt = p["dur"] / (n - 1); frames += n
            if prev is not None: jump = max(jump, np.abs(Q[0] - prev).max())
            if first is None: first = Q[0]
            prev = Q[-1]; vel = max(vel, (np.abs(np.diff(Q, axis=0)) / dt / cell.VMAX).max()); lim = max(lim, (np.abs(Q) / cell.LIMIT).max())
            for q in Q:
                c = plan.clearance(q, p["hold"], plan.TRAYS)[0]; gap = min(gap, c); hit += c <= 0; x, R = plan.fk(q); reach = max(reach, np.hypot(x[0], x[1]))
                if p["hold"]: lean = max(lean, plan.tilt(q))
    jump = max(jump, np.abs(prev - first).max())            # the next drink must be able to start from here
    print(f"{kind}: {frames} frames, {hit} collisions, smallest gap {gap*1000:.0f} mm, top joint speed {vel*100:.0f}% of limit, joints use {lim*100:.0f}% of range, cup leans {lean:.2f} deg, furthest reach {reach*1000:.0f} mm, largest jump between moves {jump:.4f} rad")
