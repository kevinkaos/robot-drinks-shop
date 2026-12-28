# Equipment

One real reference model for each machine, used to size the [floor plan](7-floor-plan.md) and the robot's movements. They show what will fit. They are not a shopping list, and a supplier's complete kiosk may use different ones.

## Sizes

| Job | Reference model | Width × depth × height | Source |
|---|---|---|---|
| Move the cup (robot arm) | Techman TM5-900 | Reaches 900 mm, lifts 4 kg, weighs 22.6 kg | [Datasheet](https://Kingbarcode.com/specsheet/TM5_Datasheet.pdf) |
| Drop a cup | Componenti Vending 674, with a tube of cups on top | 192 × 220 × 102 mm, plus the tube | [Datasheet](http://compo.it/wp-content/uploads/2020/12/212-4de4f7d050125.pdf) |
| Ice | Hoshizaki DCM-115L | 350 × 585 × 815 mm | [Maker](https://www.hoshizaki.co.jp/p/dcm/dcm-115l.html), [Taiwan dealer](https://www.ocantech.com.tw/goods.php?id=2383) |
| Coffee and cold milk | Franke A400 FM CM | 340 × 600 × 700 mm | [Brochure, page 20](https://cdn-s1.lyreco.com/staticswebshop/sds/ENMY/4955828.pdf) |
| Milk fridge, under the coffee machine | Franke SU05 CM, 5 litres | 270 × 475 × 540 mm | Same brochure, page 21 |
| Tea fridge with a tap | Kegco ICHK-15-SS, one 19-litre keg | 378 × 600 × 866 mm | [Retailer](https://www.beveragefactory.com/coffee/iced-coffee-kegerators/kegco-ichk-15-ss-commercial-outdoor-dispenser.html), read through search results only |
| Seal the top | Yi Fang 益芳 ET-95SN, takes paper cups | 340 × 360 × 610 mm | [Maker](https://www.yifunggroup.com/en/product/Automatic-Cup-Sealing-Machine-ET-95SN.html) |
| Brew the tea | 偉志 GE-300, 10.5 litres a batch | 260 × 560 × 850 mm | [Maker](http://www.great-idea.com.tw/index.php/ge300.html) |
| Add the sugar | Omcan DI-CN-0099, 10 litres | 251 × 251 × 419 mm | [Spec sheet](https://www.webstaurantstore.com/documents/specsheets/91544645_spec_sheet.pdf) |

**No model picked yet:** the robot's gripper, the pickup lockers and the order screen. In the simulation they are our own shapes.

The sugar dispenser goes inside the ice machine's stand: see [Menu and ordering](10-menu-and-ordering.md). The robot's control box (13.5 kg) also needs a place. We have pencilled it in under the pickup lockers.

## Power, water and drains

| Machine | Power | Water in | Drain |
|---|---|---|---|
| Coffee machine | 220 V, up to 5.3 kW, 30 A | Yes | Yes |
| Milk fridge | 120 V version, 1.44 kW, 15 A | No | No |
| Tea brewer | 220 V, 4 kW | Yes | Not stated |
| Sealer | 110 V, 0.4 kW | No | No |
| Ice machine | 100 V, 0.35 kW | Yes, 100 to 120 litres a day | Yes |
| Tea fridge | About 0.14 kW, from a sister model | No | Drip tray |
| Cup dropper | 24 V | No | No |
| Sugar dispenser | 110 V, 0.15 kW | No | No |
| Robot arm | 100 to 240 V, draw not published | No | No |

**Added up, that is about 11.8 kW at most**, before the robot, air conditioning, lights and screens.

## What this changes

- **A small ice machine won't do.** Hoshizaki's smaller DCM-60KE makes 38 kg a day at 32°C and stores 1.9 kg. At 200 cups a day with 150 g of ice each, it would sit empty for about 2.5 hours. The DCM-115L makes about 95 kg a day at 30°C, stores 5 kg, and never runs out at 200. At 300 cups it only just keeps up, and at 420 it runs out.
- **The layout still works, but it is tighter.** The robot moved 6 cm left of centre to make room behind the sealer.
- **One milk supply serves both drinks.** For tea with milk, the arm stops at the coffee machine for cold milk on its way to the tea. We tested the route: no collisions, about 5 seconds of movement from ice to tea.
- **Our cup is too tall for some cup dispensers.** One type sold for coffee robots takes cups [up to 120 mm](https://newmatic.com/product/bt-cup-l90-newmatic-cup-dispenser/). Ours is 130 mm.

## Blockers this found

| Blocker | Why it matters | Where it gets solved |
|---|---|---|
| **The milk fridge and the cup tube are too small** | Each lasts about 80 cups, and we planned for 180. See [Recipes](9-recipes.md). | Plan, item 10 |
| **The coffee machine is at its daily limit** | Franke rates the A400 at [up to 100 cups a day](https://www.franke.com/gb/en/coffee-systems/products/fully-automatic-coffee-machines/a400-coffee-machine.html). We'd make about 97 coffees a day at 200 customers, plus milk for tea. | Plan, item 10 |
| **Milk needs a second fridge overnight** | Franke's manual says not to leave it in the machine. The floor plan has no place for one. | Plan, item 10 |
| **None of these machines is confirmed to take orders from a robot** | The ice machine has a push lever and the tea fridge a hand tap. The tap needs a motorised valve. | Supplier brief, item 8 |
| **Handing the cup to the sealer** | The arm holds the cup by its side. Many sealers hold it in a ring, which could get in the gripper's way. | Supplier brief, item 8 |
| **Brewing takes longer than a refill visit** | The brewer needs 14 minutes to heat 10 litres, and filling the keg takes two batches. The tea then has to cool. The simulation stops the robot for only 12 minutes a visit. | Operating guide, item 4 |
| **Pipes and cables must cross the aisle** | The machines stand in the middle of the room. Water, drains and power need a raised floor or an overhead run. | Site checklist, item 6 |
| **The ice machine is listed at 100 V** | Taiwan sockets give 110 V. Ask the dealer if it can run directly. | Supplier brief, item 8 |

## Prices found so far

For item 9 in the [plan](../PLAN.md). These are listed prices, not quotes.

| Machine | Price |
|---|---|
| Hoshizaki DCM-115L ice machine | [NT$159,000](https://www.ocantech.com.tw/goods.php?id=2383) |
| Yi Fang ET-95SN sealer | [NT$18,300 to 27,600](https://xiang-xin.com/product/20240921-2-1/), depending on the version |
| Sugar dispenser | [NT$9,000](https://tw.bid.yahoo.com/item/101045950113/index.md), nearly new, second-hand |
| Robot arm | Not found by itself. The budget has NT$1,300,000 for the whole robot, installed |
| Coffee machine, milk fridge, tea fridge, brewer, cup dropper | Not found yet |

## How sure we are

- **Outside sizes** are the makers' own, except the tea fridge.
- **Where the cup sits** was scaled off the makers' drawings for the coffee machine, ice machine and cup dropper. For the tea tap and the sealer's tray it is our guess.
- **Ice per cup** is 150 g, or 200 g for black coffee, in the [draft recipes](9-recipes.md).
- **Milk fridge under the machine:** Franke's drawings show it beside the machine. Ask whether underneath is allowed.

The sizes live in `simulations/robot-cell/source/machines.py`. Change one there, then follow "Run it again" in [How the robot makes a drink](4-robot-cycle.md).
