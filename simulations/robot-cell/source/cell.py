"""The robot cell: a Techman TM5-900 and the machines around it, as a MuJoCo model.

Units are metres. z is up, the customers stand on the -y side.
The arm (link lengths, joint limits, joint speeds, collision shapes) comes from
Techman's public model in ./tm5-900. Everything else is our own layout.
"""
import os
import numpy as np
import mujoco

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

    # body behind the cup, head above it, tray below it   (size = depth, width, height)
    local("cup", "body", (0.10, 0.20, 0.62), (0.14, 0, 0.31))
    local("cup", "head", (0.16, 0.16, 0.36), (0.02, 0, 0.42))
    local("ice", "body", (0.30, 0.34, 0.66), (0.24, 0, 0.33))
    local("ice", "head", (0.17, 0.16, 0.20), (0.01, 0, 0.33))
    local("coffee", "body", (0.34, 0.36, 0.62), (0.26, 0, 0.31))
    local("coffee", "head", (0.18, 0.30, 0.26), (0.01, 0, 0.37))
    local("tea", "body", (0.30, 0.36, 0.66), (0.24, 0, 0.33))
    local("tea", "head", (0.17, 0.14, 0.14), (0.01, 0, 0.31))
    local("seal", "body", (0.18, 0.26, 0.46), (0.17, 0, 0.23))
    local("seal", "head", (0.22, 0.20, 0.16), (-0.01, 0, 0.32))
    for st in STATIONS:
        local(st, "tray", (0.14, 0.14, 0.03), (0.015, 0, -0.015))
        local(st, "stand", (0.34, 0.36, 0.95), (0.20, 0, -0.495))
    # pickup lockers: floors, dividers, back is open towards the arm
    y = LOCKER_Y - 0.01
    for r, z in enumerate(LOCKER_Z):
        out.append((f"lock_floor{r}", (0.74, 0.16, 0.02), (0, y, z - 0.01), 0))
    out.append(("lock_top", (0.74, 0.16, 0.02), (0, y, LOCKER_Z[1] + 0.26), 0))
    for i, x in enumerate((-0.365, -0.12, 0.12, 0.365)):
        out.append((f"lock_wall{i}", (0.014, 0.16, 0.57), (x, y, LOCKER_Z[0] + 0.265), 0))
    out.append(("lock_base", (0.74, 0.30, 0.94), (0, y - 0.05, 0.47), 0))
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
