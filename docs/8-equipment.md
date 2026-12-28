# Equipment

One real reference model for each machine, used to size the [floor plan](7-floor-plan.md) and the robot's movements. They show what will fit. They are not a shopping list, and a supplier's complete kiosk may use different ones.

## Sizes

| Job | Reference model | Width × depth × height | Source |
|---|---|---|---|
| Move the cup (robot arm) | Techman TM5-900 | Reaches 900 mm, lifts 4 kg, weighs 22.6 kg | [Datasheet](https://Kingbarcode.com/specsheet/TM5_Datasheet.pdf) |
| Drop a cup | Componenti Vending 674, under four tubes of 60 cups | 192 × 220 × 102 mm. The tubes: 250 × 250 × 600 mm, our estimate | [Datasheet](http://compo.it/wp-content/uploads/2020/12/212-4de4f7d050125.pdf), [kiosk with four tubes](https://www.expoccino.com/product/new-generation-robotic-cafe-xbot-cafe/) |
| Ice | Hoshizaki DCM-115L-P, the button version, with a foot switch | 350 × 585 × 815 mm | [Maker](https://www.hoshizaki.co.jp/p/dcm/dcm-115l-p.html), [lever version in Taiwan](https://www.ocantech.com.tw/goods.php?id=2383) |
| Coffee, and cold or hot milk | Franke A600 FM EC, two bean hoppers | 340 × 600 × 750 mm | [Spec sheet](https://www.franke.com/content/dam/franke/us/en/coffee-systems/documents/spec-sheets/A600%20Spec%20Sheet.pdf) |
| Milk fridge, under the coffee machine | Franke SU12 EC, 12 litres | 340 × 475 × 540 mm | [Brochure](https://cdn.shopify.com/s/files/1/0054/4551/7376/files/FRANKE_A600_Brochure_EN-590.0000.099_07-2018_low.pdf) |
| Tea fridge with a tap | Kegco ICHK-15-SS, one 19-litre keg | 378 × 600 × 866 mm | [Retailer](https://www.beveragefactory.com/coffee/iced-coffee-kegerators/kegco-ichk-15-ss-commercial-outdoor-dispenser.html), read through search results only |
| Seal the top | Yi Fang 益芳 ET-95SN, takes paper cups | 340 × 360 × 610 mm | [Maker](https://www.yifunggroup.com/en/product/Automatic-Cup-Sealing-Machine-ET-95SN.html) |
| Brew the tea | 偉志 GE-300, 10.5 litres a batch | 260 × 560 × 850 mm | [Maker](http://www.great-idea.com.tw/index.php/ge300.html) |
| Add the sugar | Omcan DI-CN-0099, 10 litres | 251 × 251 × 419 mm | [Spec sheet](https://www.webstaurantstore.com/documents/specsheets/91544645_spec_sheet.pdf) |
| Spare milk, under the stock shelf | HERAN HRE-0513, 45 litres | 472 × 450 × 492 mm | [Retailer](https://24h.pchome.com.tw/store/DPAC6F), read through search results only |

**No model picked yet:** the robot's gripper, the pickup lockers and the order screen. In the simulation they are our own shapes.

The sugar dispenser goes inside the ice machine's stand: see [Menu and ordering](10-menu-and-ordering.md). The robot's control box (13.5 kg) also needs a place. We have pencilled it in under the pickup lockers.

## Power, water and drains

| Machine | Power | Water in | Drain |
|---|---|---|---|
| Coffee machine | 220 V, up to 5.0 kW, 30 A | Yes | Yes |
| Milk fridge | 110 V, about 0.2 kW | No | No |
| Tea brewer | 220 V, 4 kW | Yes | Not stated |
| Sealer | 110 V, 0.4 kW | No | No |
| Ice machine | 100 V, 0.35 kW | Yes, 100 to 120 litres a day | Yes |
| Tea fridge | About 0.14 kW, from a sister model | No | Drip tray |
| Cup dropper | 24 V | No | No |
| Sugar dispenser | 110 V, 0.15 kW | No | No |
| Spare milk fridge | 110 V, about 0.1 kW, our estimate | No | No |
| Robot arm | 100 to 240 V, draw not published | No | No |

**Added up, that is about 10.3 kW at most**, before the robot, air conditioning, lights and screens.

## Why these machines

- **A small ice machine won't do.** Hoshizaki's smaller DCM-60KE makes 38 kg a day at 32°C and stores 1.9 kg. At 200 cups a day with 150 g of ice each, it would sit empty for about 2.5 hours. The DCM-115L makes about 95 kg a day at 30°C, stores 5 kg, and never runs out at 200. It keeps up at 300 cups, and at 420 if about a third of coffees are hot.
- **One milk supply serves both drinks.** For tea with milk, the arm stops at the coffee machine for cold milk on its way to the tea. We tested the route: no collisions, about 5 seconds of movement from ice to tea.
- **Our cup is too tall for some cup dispensers.** One type sold for coffee robots takes cups [up to 120 mm](https://newmatic.com/product/bt-cup-l90-newmatic-cup-dispenser/). Ours is 134 mm.

## Still to solve

| Blocker | Why it matters | Where it gets solved |
|---|---|---|
| **Ice, sugar and the tea tap aren't made for a robot** | They are made for a hand. We chose an ice machine that a switch can start, but don't know yet if Taiwan can order it. The coffee machine and cup dropper can be controlled, and the sealer starts by itself. | See "Can they take orders from a robot?" below |
| **Handing the cup to the sealer** | The arm holds the cup by its side. Many sealers hold it in a ring, which could get in the gripper's way. | [Supplier brief](15-supplier-brief.md) |
| **Milk overnight** | Franke's manual says not to leave it in the machine, and nobody is there at closing time. | [Running the shop](11-running-the-shop.md), ask Franke |
| **The milk fridge fills the whole cabinet** | It is as wide as the coffee machine above it. Franke's drawings show it beside the machine. | Ask Franke if it can go underneath |
| **Cooling the tea** | A full keg is far too warm for the tea fridge. It needs a cooler, and we found no Taiwan price. | [Running the shop](11-running-the-shop.md) |
| **The ice machine is listed at 100 V** | Taiwan sockets give 110 V. | Ask the dealer |

## Prices found so far

Listed prices, not quotes. The full list is in [Costs](14-costs.md).

| Machine | Price |
|---|---|
| Hoshizaki ice machine | [NT$159,000](https://www.ocantech.com.tw/goods.php?id=2383) for the lever version. No price found for ours |
| Yi Fang ET-95SN sealer | [NT$18,300 to 27,600](https://xiang-xin.com/product/20240921-2-1/), depending on the version |
| Sugar dispenser | [NT$9,000](https://tw.bid.yahoo.com/item/101045950113/index.md), nearly new, second-hand |
| Robot arm | About NT$930,000, a [US guide price](https://robotomated.com/explore/manufacturing/techman-tm5-900) of US$28,000 |
| Coffee machine | About [NT$480,000](https://majestycoffee.com/products/franke-a600-fm-ec-superautomatic-coffee-machine), US price |
| Milk fridge | About NT$190,000, US price of the 5-litre one |
| Tea fridge | [NT$45,600](https://www.homedepot.com/p/Kegco-Single-Tap-Kegerator-with-Coffee-Keg-Dispense-System-ICHK-15-SS/332385733), US price |
| Tea brewer | [NT$85,500](https://biggo.com.tw/s/%E5%81%89%E5%BF%97%E7%89%8C) |
| Cup dropper | Not found. A similar one is about NT$18,000 |

## Can they take orders from a robot?

We read the makers' manuals and data sheets on 28 December 2026. **Where we found nothing, the answer is No.** Nothing has been tested.

| Machine | Takes orders? | What we found | What to do |
|---|---|---|---|
| Robot arm | **Yes** | It has [16 inputs and 16 outputs at 24 V](https://Kingbarcode.com/specsheet/TM5_Datasheet.pdf), so it can switch other machines on and off | Use it as the controller |
| Coffee machine, with the milk | **Yes, if Franke gives access** | The [manual, page 78](https://www.gaasbeek.nl/assets/files/franke-a600-gebruikershandleiding-en.pdf), lets another company's app choose and start a drink. Franke opens its [remote connection on request](https://www.franke.com/content/dam/franke/language-masters/en/coffee-systems/documents/terms-and-conditions/international/digital-services/franke_cs_data_information_notice_global_en_2026.pdf.coredownload.pdf). One [robot café maker](https://vendinglab.tech/xbot-robotic-cafe/) uses this model | Ask Franke's [Taiwan agent](https://cica.com.tw/franke-taiwan-since-1996/) for access, and whether it still works when the internet is down |
| Cup dropper | **Yes, by wiring** | It is a bare [24 V part](http://compo.it/wp-content/uploads/2020/12/212-4de4f7d050125.pdf), and a small switch detects each drop | Wire it to the arm. Turning the four tubes needs its own motor, not picked yet |
| Ice machine | **Yes, with a foot switch** | We chose the [button version](https://www.hoshizaki.co.jp/p/dcm/dcm-115l-p.html). It is the same size as the lever version and can have a [foot switch fitted at the factory](https://www.hoshizaki.co.jp/p/dcm/detail1.html) | Ask the dealer to order it with the switch, then connect the robot in place of the foot |
| Sugar dispenser | **No** | It has 16 buttons. The [wiring diagram, page 12](https://omcan.com/instruction_manual/44645_fructosedispenser), shows an input for an external switch, but the manual never explains it | Ask what the input does, or use a small pump the robot can switch |
| Tea fridge tap | **No** | Nothing found. It is a hand tap | Add the motorised valve already in [Costs](14-costs.md) |
| Sealer | **No, but it starts by itself** | In [automatic mode](https://www.freser.com/upload_doc/53082099c9b6c-2.pdf) it seals as soon as it senses a cup. We found no signal for "finished" | Set the cup down, wait, and check with a sensor |
| Tea brewer | **No** | Its [page](http://www.great-idea.com.tw/index.php/ge300.html) lists only a touchscreen and USB | Nothing. The technician runs it |
| Pickup lockers and order screen | **No** | No model picked yet | Choose only ones the robot can control |

- **The foot switch idea is ours.** Hoshizaki doesn't mention robots, and the Taiwan shops we found [list only the lever version](https://www.xiangzheng.com.tw/product-1482.html). A dealer has to say if ours can be ordered. **Don't buy the lever version before then:** the switch can't be added later.
- **Three ice amounts need a plan.** A [sister model](https://hoshizaki.com.hk/wp-content/uploads/2025/04/DCM-120LS-HC_User-Manual.pdf) gives one set amount for each press, from 20 to 990 g. Set to 40 g, two, four or five presses give 80, 160 or 200 g. That may take longer than the 4 seconds we allow.
- **Backup plan for ice:** the lever version, with the arm pushing the cup against the lever. It needs a new arm movement.
- **If Franke says no,** Thermoplan sells coffee machines with a [connection made for robots](https://www.thermoplan.ch/en/products/digital-solutions/api-coffee-machines) that doesn't need the cloud. It would need a new size check and arm plan.

## How sure we are

- **Outside sizes** are the makers' own, except the tea fridge.
- **Where the cup sits** was scaled off the makers' drawings for the coffee machine, ice machine and cup dropper. For the tea tap and the sealer's tray it is our guess.
- **Ice per cup** is 150 g, or 200 g for iced black coffee and none for hot coffee, in the [draft recipes](9-recipes.md).
- **The ice outlet** was measured on the lever version. Check the button version's drawing before the final arm plan.
- **The coffee machine's cup position** is taken from the smaller A400, which has the same width and depth.
- **Daily limits:** Franke rates the A600 for [up to 150 cups a day](https://www.franke.com/content/dam/franke/us/en/coffee-systems/documents/spec-sheets/A600%20Spec%20Sheet.pdf). We'd make about 97 coffees at 200 customers, plus milk for tea.

The sizes live in `simulations/robot-cell/source/machines.py`. Change one there, then follow "Run it again" in [How the robot makes a drink](4-robot-cycle.md).
