# How the robot makes a drink

Open `simulations/robot-cell/index.html` to watch it. The arm is Techman's own model of the **TM5-900**, a Taiwanese arm with 900 mm of reach.

| Step | Black tea | Coffee |
|---|---|---|
| Take a paper cup | 2.6 s | 2.6 s |
| Add ice | 6.6 s | 6.6 s |
| Pour the tea, or set the cup down and brew | 13.0 s | 40.6 s |
| Seal the top | 11.9 s | 12.5 s |
| Put it in a pickup locker | 4.8 s | 4.7 s |
| Back to the start | 3.6 s | 3.6 s |
| **Total** | **42.5 s** | **70.6 s** |

**That is about 64 cups an hour** for an even mix, made one at a time with no delays. The shop simulation uses 45 to allow for real life. Supplier reports range from 40-plus to 60.

## What was checked

`source/check.py` re-tests every saved frame:

- No collisions with the machines, the lockers or the arm itself. The smallest gap is 19 mm.
- Every joint stays inside Techman's limits, and moves at no more than 55% of its top speed.
- An open cup never leans more than 0.01 degrees.
- The arm ends where it began, so it can start the next drink. An early version didn't: its base turned a full circle on every drink.

## What is still a guess

- The machines, their sizes and where they stand. This is our own layout.
- Machine times: ice 4 s, tea 10 s, coffee 35 s, sealing 6 s. All can be changed on the page.
- The arm's acceleration. Techman's public file doesn't give one, so we used a gentle value.
- Splashing, foam, a wet cup slipping or a jammed lid. Only a real machine can show those.

## Run it again

```
cd simulations/robot-cell/source
pip install mujoco numpy trimesh fast-simplification
git clone https://github.com/TechmanRobotInc/tmr_ros1
python plan.py               # plans the moves
python export.py tmr_ros1    # writes ../data.js for the page
python check.py              # tests every frame
```
