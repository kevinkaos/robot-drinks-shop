"""Pack the plan, the cell and a light copy of Techman's meshes into data.js. The website copies it when node build.mjs runs.

Needs Techman's visual meshes: git clone https://github.com/TechmanRobotInc/tmr_ros1
Run:  python export.py path/to/tmr_ros1
"""
import base64, json, sys
import numpy as np
import trimesh, fast_simplification
import cell, shop

src = sys.argv[1] + "/tm_description/meshes/tm5-900/visual/"
names = ["tm5-base", "tmr_400w_01", "tm5-900_arm1", "tm5-900_arm2", "tmr_100w_01", "tmr_100w_02", "tmr_ee"]
FACES = [1200, 2200, 3200, 3000, 2200, 2200, 3200]


def creased(v, f, angle=35):
    """Un-indexed triangles with normals smoothed only across shallow edges."""
    fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); area = np.linalg.norm(fn, axis=1); ok = area > 1e-14
    f, fn, area = f[ok], fn[ok], area[ok]; un = fn / area[:, None]
    by = [[] for _ in range(len(v))]
    for i, t in enumerate(f):
        for k in t: by[k].append(i)
    c = np.cos(np.radians(angle)); N = np.zeros((len(f), 3, 3))
    for i, t in enumerate(f):
        for j, k in enumerate(t):
            nb = np.array(by[k]); nb = nb[un[nb] @ un[i] > c]; n = fn[nb].sum(0); N[i, j] = n / (np.linalg.norm(n) + 1e-12)
    return v[f].reshape(-1, 3), N.reshape(-1, 3)


links = []
for name, budget in zip(names, FACES):
    sc = trimesh.load(src + name + ".obj", group_material=True, process=False)
    parts = list(sc.geometry.values()) if isinstance(sc, trimesh.Scene) else [sc]; total = sum(len(p.faces) for p in parts); out = []
    for p in parts:
        g = trimesh.Trimesh(p.vertices, p.faces, process=False); g.merge_vertices(merge_tex=True, merge_norm=True)
        want = max(60, int(budget * len(g.faces) / total)); v, f = np.asarray(g.vertices, np.float32), np.asarray(g.faces, np.int32)
        if len(f) > want: v, f = fast_simplification.simplify(v, f, target_count=want)
        P, N = creased(np.asarray(v, float), np.asarray(f))
        col = np.asarray(p.visual.material.diffuse)[:3].astype(int).tolist() if hasattr(p.visual, "material") else [184, 189, 196]
        out.append({"c": col, "p": base64.b64encode(np.round(P * 20000).astype("<i2").tobytes()).decode(), "n": base64.b64encode(np.round(N * 127).astype("i1").tobytes()).decode()})
    links.append(out); print(name, total, "->", sum(len(base64.b64decode(o["n"])) // 9 for o in out), "triangles", [o["c"] for o in out])

m, d = cell.load(); r = lambda a: np.round(np.asarray(a, float), 5).tolist()
data = {"arm": {"base": cell.BASE_Z, "tcp": cell.TCP, "joints": [{"p": r(m.body(f"l{i}").pos), "q": r(m.body(f"l{i}").quat)} for i in range(1, 7)], "links": links},
        "cup": {"h": cell.CUP_H, "r": cell.CUP_R}, "boxes": [{"n": n, "s": r(s), "c": r(c), "a": a} for n, s, c, a in cell.boxes()],
        "stations": {k: {"p": r(cell.station(k)[0]), "u": r(cell.station(k)[1]), "r": cell.STATIONS[k][1]} for k in cell.STATIONS},
        "lockers": [r(cell.locker(i)[0]) for i in range(6)], "shop": shop.export(), "fps": 25, "plan": json.load(open("plan.json"))}
notice = open("tm5-900/LICENSE").read().strip()
text = ("/* Made by source/plan.py and source/export.py. The arm model comes from Techman Robot Inc.:\n\n" + notice + "\n*/\nwindow.CELL=" + json.dumps(data, separators=(",", ":")) + ";\n")
open("../data.js", "w").write(text)
