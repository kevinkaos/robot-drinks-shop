# How the robot makes a drink

Watch it on the website under Simulation, The robot arm. The arm is Techman's own model of the **TM5-900**, a Taiwanese arm with 900 mm of reach.

| Step | Black tea | Coffee |
|---|---|---|
| Take a paper cup | 2.6 s | 2.6 s |
| Add ice | 6.6 s | 6.6 s |
| Pour the tea, or set the cup down and brew | 13.0 s | 40.6 s |
| Seal the top | 11.9 s | 12.5 s |
| Put it in a pickup locker | 4.9 to 5.6 s | 4.9 to 5.6 s |
| Back to the start | 3.5 to 4.7 s | 3.5 to 4.7 s |
| **Total, depending on the locker** | **42.7 to 44.5 s** | **71.0 to 72.7 s** |

**That is about 63 cups an hour** for an even mix, made one at a time with no delays. The shop simulation uses 45 to allow for real life. Supplier reports range from 40-plus to 60.

**It can also clear a forgotten drink:** out of any locker, into the return bin and back to the start in 12 to 14 seconds.

## What was checked

`source/check.py` re-tests every saved frame, for both drinks, all six lockers, and clearing each locker:

- No collisions with the machines, the lockers or the arm itself. The smallest gap is 19 mm.
- Every joint stays inside Techman's limits, and moves at no more than 55% of its top speed.
- An open cup never leans more than 0.01 degrees.
- The arm ends where it began, so it can start the next drink.

## What is still a guess

- Where the machines stand. Their sizes come from [real models](8-equipment.md), but the [floor plan](7-floor-plan.md) is ours.
- Whether the robot can start every machine. By their manuals, the coffee machine and cup dropper can be controlled, but [ice, sugar and the tea tap can't](8-equipment.md) without a change.
- Machine times: ice 4 s, tea 10 s, coffee 35 s, sealing 6 s. All can be changed on the website.
- The cup. The plan uses one 130 mm tall, but the cup in our [recipes](9-recipes.md) is 134 mm. Run it again once the real cup is chosen.
- The arm's acceleration. Techman's public file doesn't give one, so we used a gentle value.
- Splashing, foam, a wet cup slipping or a jammed lid. Only a real machine can show those.

## Run it again

The movements are planned with [MuJoCo](https://github.com/google-deepmind/mujoco), a free simulator. A finished kiosk comes programmed by its supplier. If we ever program a real arm ourselves, RoboDK's library [includes the TM5-900](https://robodk.com/robot/ja/Techman-Robot/TM5-900) and costs [US$3,995](https://www.itechguides.com/products/robodk/).

```
cd simulations/robot-cell/source
pip install mujoco numpy trimesh fast-simplification
git clone https://github.com/TechmanRobotInc/tmr_ros1
python shop.py               # tests the floor plan and redraws it
python plan.py               # plans the moves
python export.py tmr_ros1    # writes data.js
python check.py              # tests every frame and the floor plan
cd ../../.. && node build.mjs   # updates the website
```
