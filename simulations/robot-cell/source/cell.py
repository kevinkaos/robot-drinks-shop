"""The robot cell: a Techman TM5-900 and the machines around it, as a MuJoCo model.

Units are metres. z is up, the customers stand on the -y side.
The arm (link lengths, joint limits, joint speeds, collision shapes) comes from
Techman's public model in ./tm5-900. The machines are sized from real models in
machines.py. Where they stand is our own layout.
"""
import os
import numpy as np
import mujoco
from machines import MACHINES, CUP_TUBES

HERE = os.path.dirname(os.path.abspath(__file__))
BASE_Z = 0.80                       # top of the pedestal
CUP_H, CUP_R = 0.13, 0.043          # 16 oz paper cup: height, mean radius
TCP = 0.165                         # flange to the centre of the cup in the gripper

# name: (angle around the arm in degrees, distance of the cup from the arm's axis, height of the cup's base)
STATIONS = {
    "cup":    (180, 0.62, 1.00),
    "ice":    (137, 0.64, 1.00),
    "coffee": (92,  0.64, 1.00),
    "tea":    (47,  0.64, 1.00),
    "seal":   (3,   0.62, 1.00),
}
GUARD_X = 0.78
BIN = (0.55, -0.42, 0.26, 0.90)      # return bin for forgotten drinks: centre x, y, side, top
LOCKER_Y, LOCKER_X, LOCKER_Z = -0.62, (-0.24, 0.0, 0.24), (0.98, 1.27)

JOINTS = ["j1", "j2", "j3", "j4", "j5", "j6"]
LIMIT = np.array([4.712389, 3.141593, 2.705260, 3.141593, 3.141593, 4.712389])
VMAX = np.array([np.pi, np.pi, np.pi, 3.926991, 3.926991, 3.926991])     # Techman's joint speed limits


def station(name):
    a, r, z = STATIONS[name]
    a = np.radians(a)
    u = np.array([np.cos(a), np.sin(a), 0.0])
    return np.array([r * u[0], r * u[1], z + CUP_H / 2]), u


def locker(i):
    return np.array([LOCKER_X[i % 3], LOCKER_Y, LOCKER_Z[i // 3] + CUP_H / 2]), np.array([0.0, -1.0, 0.0])


def boxes():
    """Every fixed box: name, size (full), centre, yaw in degrees."""
    out = []

    def local(st, name, size, off):
        a, r, z = STATIONS[st]
        t = np.radians(a)
        u, v = np.array([np.cos(t), np.sin(t)]), np.array([-np.sin(t), np.cos(t)])
        c = u * (r + off[0]) + v * off[1]
        out.append((f"{st}_{name}", size, (c[0], c[1], z + off[2]), a))

    # each machine drawn from its reference model: a body behind the cup, a head above it, a tray and a cabinet below
    C = STATIONS["cup"][2]
    for st, m in MACHINES.items():
        back, front, base = m["d"] - m["cup"], -m["cup"], -m["tray"]       # from the cup's centre, and from its base
        if st == "cup":                                                    # a dropper ring over the cup, with turning tubes of cups on top
            local(st, "head", (m["d"], m["w"], m["h"]), (m["d"] / 2 - m["cup"], 0, 0.24 + m["h"] / 2))
            T = CUP_TUBES; local(st, "tube", (T["across"], T["across"], T["h"]), (T["behind"], 0, 0.24 + m["h"] + T["h"] / 2))
            local(st, "body", (0.05, 0.10, 0.36), (back + 0.025, 0, 0.16))
        elif st == "tea":                                                  # the fridge is the cabinet; only the tap stands above it
            local(st, "body", (0.08, 0.08, 0.355), (0.16, 0, base + 0.1775))
            local(st, "head", (0.20, 0.05, 0.05), (0.09, 0, m["clear"] + 0.045))
        elif st == "seal":                                                 # the cup holder slides out in front of the machine
            local(st, "body", (m["d"], m["w"], m["h"]), (front + m["d"] / 2, 0, base + m["h"] / 2))
        else:
            wall = 0.055 + CUP_R                                           # the recess the cup slides into ends just behind it
            top = base + m["h"]
            local(st, "body", (back - wall, m["w"], m["h"]), ((wall + back) / 2, 0, base + m["h"] / 2))
            local(st, "head", (wall - front, m["w"], top - m["clear"]), ((wall + front) / 2, 0, (top + m["clear"]) / 2))
        inner = -0.04 if st == "cup" else front
        if st in ("ice", "coffee"): local(st, "tray", (wall - front, m["w"], m["tray"]), ((wall + front) / 2, 0, -m["tray"] / 2))     # its own drip tray
        else: local(st, "tray", (0.14, 0.14, 0.03), (0.01, 0, -0.015 if st != "tea" else base + 0.015))
        outside = back + (0.05 if st == "cup" else 0)
        low = C - m["tray"]                                                # counter height that puts every cup at the same level
        local(st, "stand", (outside - inner, max(m["w"], 0.30), low), ((outside + inner) / 2, 0, low / 2 - C))
    # pickup lockers: floors, dividers, back is open towards the arm
    y = LOCKER_Y - 0.01
    for r, z in enumerate(LOCKER_Z):
        out.append((f"lock_floor{r}", (0.74, 0.16, 0.02), (0, y, z - 0.01), 0))
    out.append(("lock_top", (0.74, 0.16, 0.02), (0, y, LOCKER_Z[1] + 0.26), 0))
    for i, x in enumerate((-0.365, -0.12, 0.12, 0.365)):
        out.append((f"lock_wall{i}", (0.014, 0.16, 0.57), (x, y, LOCKER_Z[0] + 0.265), 0))
    out.append(("lock_base", (0.74, 0.30, 0.94), (0, y - 0.05, 0.47), 0))
    # clear panels that close the two gaps beside the lockers, so nobody can step in next to the arm
    for side, x in (("left", -GUARD_X), ("right", GUARD_X)):
        out.append((f"guard_{side}", (0.02, 0.53, 1.90), (x, -0.445, 0.95), 0))
    x, y, side, top = BIN; out.append(("return_bin", (side, side, top), (x, y, top / 2), 0))
    return out


def q_yaw(deg):
    return f"{np.cos(np.radians(deg)/2):.6f} 0 0 {np.sin(np.radians(deg)/2):.6f}"


def xml():
    mesh = ["tm5-base_c", "tmr_400w_01_c", "tm5-900_arm1_c", "tm5-900_arm2_c", "tmr_100w_01_c", "tmr_100w_02_c", "tmr_ee_c"]
    # joint frames straight from tm5-900-nominal.urdf: xyz, rpy
    J = [("0 0 0.1452", "0 0 0"), ("0 0 0", "-1.570796 -1.570796 0"), ("0.429 0 0", "0 0 0"),
         ("0.4115 0 -0.1223", "0 0 1.570796"), ("0 -0.106 0", "1.570796 0 0"), ("0 -0.11315 0", "1.570796 0 0")]
    s = ['<mujoco model="robot_cell"><compiler angle="radian" eulerseq="XYZ" meshdir="tm5-900/meshes"/>',
         '<option gravity="0 0 -9.81"/><asset>']
    s += [f'<mesh name="m{i}" file="{m}.stl"/>' for i, m in enumerate(mesh)]
    s += ['</asset><worldbody>']
    s += [f'<geom name="pedestal" type="cylinder" size="0.13 {BASE_Z/2-0.002}" pos="0 0 {BASE_Z/2-0.004}"/>']
    for n, sz, c, yaw in boxes():
        s.append(f'<geom name="{n}" type="box" size="{sz[0]/2:.4f} {sz[1]/2:.4f} {sz[2]/2:.4f}" pos="{c[0]:.4f} {c[1]:.4f} {c[2]:.4f}" quat="{q_yaw(yaw)}"/>')
    s.append(f'<body name="l0" pos="0 0 {BASE_Z}"><geom name="g0" type="mesh" mesh="m0" mass="1"/>')
    mass = [4.032, 8.897, 2.443, 1.576, 1.576, 0.65]
    for i, (p, r) in enumerate(J):
        # URDF rpy is fixed-axis XYZ, which is intrinsic zyx: write it as a matrix-derived quaternion
        rr = np.array([float(x) for x in r.split()])
        q = np.zeros(4)
        mujoco.mju_euler2Quat(q, rr[::-1], "zyx")
        s.append(f'<body name="l{i+1}" pos="{p}" quat="{q[0]:.8f} {q[1]:.8f} {q[2]:.8f} {q[3]:.8f}">'
                 f'<joint name="{JOINTS[i]}" axis="0 0 1" range="{-LIMIT[i]:.6f} {LIMIT[i]:.6f}"/>'
                 f'<geom name="g{i+1}" type="mesh" mesh="m{i+1}" mass="{mass[i]}"/>')
    # simple two-finger gripper on the flange; the cup sits between the fingers
    s.append('<geom name="grip_palm" type="box" size="0.058 0.026 0.035" pos="0 0 0.040" mass="0.6"/>'
             '<geom name="grip_a" type="box" size="0.006 0.016 0.060" pos="0.053 0 0.132" mass="0.08"/>'
             '<geom name="grip_b" type="box" size="0.006 0.016 0.060" pos="-0.053 0 0.132" mass="0.08"/>'
             f'<geom name="cup" type="cylinder" size="{CUP_R} {CUP_H/2}" pos="0 0 {TCP}" euler="1.570796 0 0" mass="0.45"/>'
             f'<site name="tcp" pos="0 0 {TCP}"/>')
    s.append('</body>' * 7 + '</worldbody></mujoco>')
    return "".join(s)


def load():
    cwd = os.getcwd()
    os.chdir(HERE)
    try:
        m = mujoco.MjModel.from_xml_string(xml())
    finally:
        os.chdir(cwd)
    return m, mujoco.MjData(m)
