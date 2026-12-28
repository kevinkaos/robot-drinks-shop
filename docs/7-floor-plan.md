# Floor plan

One layout for the whole project. Both simulations read it, and the robot arm's movements were planned inside it.

![Floor plan](floor-plan.svg)

## How it works

- **Customers** use the front 2.43 m: order on the left, wait on the right, collect in the middle.
- **The robot** stands near the centre of the back area, with the machines in a half circle and six pickup lockers facing customers.
- **The technician** comes in through a staff door beside the lockers and walks behind the machines. Every machine opens towards that aisle.
- **Clear panels** beside the lockers keep people from stepping in next to the arm.
- **Milk** sits in a fridge under the coffee machine, which adds it to both coffee and tea. Spare milk has its own fridge under the stock shelf.
- **Forgotten drinks** go into a return bin beside the staff door. The technician takes it out through a hatch in the clear panel.
- **Tea** is brewed by the technician at the back wall and kept in a fridge with a tap.
- **Every machine** is drawn to the size of a real model, listed in [Equipment](8-equipment.md).

## What was tested

| Test | Result | We asked for |
|---|---|---|
| Tightest spot on the technician's way to any machine, the sink, the stock or the brewer | 0.61 m | 0.60 m |
| Clear depth behind the machines | 0.64 to 0.87 m | 0.60 m |
| Tightest spot on a customer's way to the lockers, with nine people standing inside | 0.58 m | 0.50 m |
| Staff door swing | Clear of everyone waiting | |
| Robot arm to all six lockers, tea, coffee and clearing a locker | No collisions, smallest gap 19 mm | |

The widths we asked for are our own working values, not building or accessibility rules. Those are in [Permits](13-permits.md).

## Why the robot is in the middle

Pushing it against a side wall gives one wide aisle, but leaves almost nothing behind the cup and ice machines, so nobody could open them. Near the middle, every machine has at least 0.64 m behind it. The robot stands 6 cm left of centre because the sealer sticks out further than the cup dropper.

## What could still change it

- **There is almost no slack.** The tightest route is 1 cm wider than we asked for. A deeper sealer or coffee machine would need a slightly bigger shop.
- **Pipes and cables have to cross the aisle** to reach the machines, so the floor may need raising. The [site checklist](12-site-checklist.md) compares the options.
- **Only one arm fits.** A second arm with its own machines needs a bigger shop.
- **The room is a plain rectangle.** A real site will have columns, a toilet or a back door.

## Change it

Try sizes on the website under Floor plan: it runs the same tests as you drag. Machine widths are locked there for now, because a different width needs a new arm plan. To make a change permanent, edit the source. The room, door and standing places are in `simulations/robot-cell/source/shop.py`. In the same folder, machine sizes are in `machines.py` and their positions in `cell.py`. Then follow "Run it again" in [How the robot makes a drink](4-robot-cycle.md).
