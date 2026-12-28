# Running the shop

What the technician does, in what order, and how long it takes. The times are our estimates until someone does it with real machines.

## The answer in short

- **Two visits a day are enough at 200 customers:** one before opening and one at about 2 pm, after the lunch rush.
- **The robot only has to stop for 12 minutes.** Tea takes most of an hour to make, but the robot can keep working on the old keg while the new one is brewed.
- **The day costs about 3 hours of paid time**, 95 minutes before opening and 75 in the afternoon. The business case uses 1.5 hours a visit.
- **A second keg and a quick way to cool the tea are both needed.** Both are in the [costs](14-costs.md).

## What one refill holds

| Supply | One fill | Cups it makes | Used a day at 200 customers | Bring from stock |
|---|---|---|---|---|
| Black tea | 18.8 litres, two batches | **158** | 23 litres | 1 kg of leaf |
| Milk | 12 litres | **158** | 15 litres | 8 bottles of 1.86 litres |
| Paper cups | 240, in four tubes | 240 | 194 | 4 packs of 50 |
| Coffee beans | 2.4 kg, in two hoppers | 266 | 1.8 kg | 2 kg |
| Ice | 5 kg stored, 95 kg made a day | Makes its own | 21 kg, plus about 11 kg to cool the tea | Nothing |
| Syrup | 10 litres | About 2,250 | 0.9 litres | Every 11 days |
| Sealing film | One roll | About 3,000 | 194 | Every 15 days |

Tea and milk run out at about the same time, and milk goes first in winter. The live version is on the website under Simulation, The shop. **"Full to sold out" there plays a whole day with no refill** in about a minute and a half, and shows when each supply runs out.

## How to make the tea cold

Tea leaves the brewer at about 95°C and has to go into the fridge cold. The tea fridge is far too weak to cool a full keg, so:

1. Heat 7.3 litres of filtered water to 95°C. That takes about 10 minutes.
2. Add 250 g of black tea leaf, steep for 12 minutes, then take the leaf out.
3. Run it through a cooler fed by tap water. A shop-size model claims [15 litres from 100 to 38°C in under 10 minutes](https://sunshine-energy.blogspot.com/2010/10/instant-cooling-machine-ne-15.html).
4. Pour it over 2.7 kg of ice from our own ice machine. The ice melts and brings it to about 4°C.
5. That gives about 9.4 litres, at the strength in the [recipes](9-recipes.md). Write the time on the keg.

**The ice machine can just manage this.** We took out 2.7 kg twice in the afternoon in the simulation. The store dropped to about 0.3 kg, and we lost almost no sales. Without the tap-water cooler each batch needs 4.9 kg, and the store runs empty.

## Before opening, about 95 minutes

| Start | Task | Minutes | Robot |
|---|---|---|---|
| 0:00 | Wash hands, check alerts, cameras and fridge temperatures | 5 | Off |
| 0:05 | Start heating batch 1. Throw away yesterday's tea and milk | 5 | Off |
| 0:10 | Clean the coffee machine and milk lines with the maker's cleaning program | 15 | Off |
| 0:15 | Put the leaf in batch 1, during the cleaning program | 2 | Off |
| 0:27 | Cool batch 1 and fill the keg. Start heating batch 2 | 10 | Off |
| 0:37 | Refill milk, cups, beans and film. Empty the coffee grounds and the return bin | 13 | Off |
| 0:50 | Put the leaf in batch 2. Wash the drip trays, ice outlet, tea tap, sealer tray and lockers | 15 | Off |
| 1:05 | Cool batch 2, fill the keg and connect it | 12 | Off |
| 1:17 | Clean the order screen, glass and customer floor | 8 | Off |
| 1:25 | Make one of each drink, taste them, check the seals and open the shop | 10 | On |

## Afternoon, about 75 minutes

| Start | Task | Minutes | Robot |
|---|---|---|---|
| 0:00 | Wash hands, check alerts, start heating batch 1 | 3 | On |
| 0:03 | Clean the screen, glass and customer floor | 8 | On |
| 0:13 | Put the leaf in batch 1. Bring milk, cups and beans from stock | 12 | On |
| 0:25 | Cool batch 1 into the spare keg. Start heating batch 2 | 10 | On |
| 0:35 | Put the leaf in batch 2. Tidy stock and write the refill log | 12 | On |
| 0:47 | Cool batch 2 into the spare keg | 10 | On |
| 0:57 | **Stop the robot and refill, see below** | **12** | **Off** |
| 1:09 | Watch it make one drink, then lock up | 6 | On |

**What happens in the 12 minutes:** change the keg 2, milk 2, cups 2, beans and grounds 2, empty the return bin 1, wipe the trays, tap and lockers 3.

- **If the stop took 30 minutes instead,** we'd lose about 4 more customers a day. If brewing stopped the robot for the full 75, about 12 more, and roughly NT$12,000 a month.
- **At 200 customers one afternoon batch almost covers the evening:** about 74 cups needed, 79 made. We plan on two until we know real sales.

## Less often

| How often | Task |
|---|---|
| Every 11 days | Refill the syrup |
| Every 15 days | Change the sealing film |
| Every week | Wash the ice machine's outlet, clean fridge seals, count the stock, test one refund and the door lock |
| By the maker's manual | Change the water filter, deep-clean the ice machine, clean the tea line, service the robot |

## Alerts to your phone

**Designed, not built.** You can watch it work on the website: Simulation, The shop, then "Break the robot" or "Very busy".

| Level | When | What you do |
|---|---|---|
| **Go now** | The robot stopped and a remote restart failed. A drink is sold out. A fridge is above [7°C, the legal limit](https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=L0040122), for 30 minutes. Forgotten drinks fill every locker. The shop has gone silent for 5 minutes. | Send someone at once |
| **Go early** | A supply won't last until the next refill | Move the next visit forward |
| **For information** | One cup failed and the retry worked. A supply was refilled. | Nothing. Read it in the daily summary |

**"Low" isn't a fixed number.** Fifty cups are plenty at 2 pm and too few at 11 am. So the alert compares what is left with what a normal day still needs before the next refill. It has to be early, because getting there and brewing tea takes about an hour and three quarters.

| What can go wrong | How the shop notices | Ready? |
|---|---|---|
| Supplies run low | Counts orders and recipes since the last refill. The technician confirms each refill on a phone | Needs our own software |
| Robot stops or drops a cup | The robot reports the step that failed | Ask the supplier |
| Coffee machine or milk fault | Franke says its [online service](https://www.franke.com/gb/en/coffee-systems/products/digital-services.html) sends alerts | Ask its [Taiwan agent](https://cica.com.tw/franke-taiwan-since-1996/) for the price |
| Ice, sugar or sealer fault | These only beep or show a code. Small sensors on them tell the robot | Sensors are in the [costs](14-costs.md) |
| A fridge gets warm | A Wi-Fi thermometer in each of the three fridges | In the costs |
| Power or internet fails | A service outside the shop expects a signal every minute, and alerts you when it stops | Needs our own software |

- **How it reaches you:** a LINE message from the shop's own account. LINE's free plan covers [200 messages a month](https://tw.linebiz.com/column/LINEOA-2026-Price-Plan/), and each message counts once for every person who gets it. LINE Notify, the old free tool, has closed.
- **If nobody answers in 5 minutes,** the system phones you, then a second person. We haven't decided who that is.
- **How often:** about four a week at 200 customers, by our simulation. Three are the robot stopping. That uses our guess of three breakdowns a week.
- **What it is worth:** we assume a breakdown is fixed in 45 minutes. If nobody knew and it took 4 hours, we'd lose about NT$7,000 a month.

## When something jams

The first question is always whether it can be fixed from a phone.

| Step | Who | Target time |
|---|---|---|
| 1. The robot stops itself, the screen stops taking orders, and an alert goes out | Shop | At once |
| 2. Look at the cameras and find where the cup is | Person on call | 5 minutes |
| 3. If nothing is in the way, clear the error and restart remotely | Person on call | 10 minutes |
| 4. If it isn't fixed after 10 minutes, paid orders are refunded | Shop | 10 minutes |
| 5. Go to the shop, press the emergency stop, and clear it by hand | Person on call | 45 minutes |
| 6. Make a test drink, reopen, and write down the cause | Person on call | 5 minutes more |

| Likely jam | What to do |
|---|---|
| No cup drops, or two drop | Retry once, then turn to the next tube |
| The cup slips or spills | Always needs a visit: wipe the arm, trays and floor |
| The film tears or isn't sealed | Retry once, then a visit |
| A locker won't open | Open it remotely, and let the robot use the other five |
| Power or internet fails | Stop taking orders. Throw away milk and tea that got too warm |

## Still to settle

- **Who builds the alerts.** The robot supplier may already have them, so the [supplier brief](15-supplier-brief.md) asks. Whatever is missing needs a small program of our own.
- **Who gets the second call.** Someone has to answer when you can't.
- **Milk overnight.** Franke's manual says not to leave milk in the machine overnight, but nobody is there at closing time. Options: fill only about 6 litres in the afternoon and throw away what is left each morning, or pay for a short closing visit, about NT$3,750 a month for 30 minutes. I'd ask Franke before choosing.
- **Working behind the machines while the robot moves.** The technician stands outside the arm's half circle, but opening a machine could reach into it. The supplier has to confirm this is safe.
- **How long the tea may be kept.** A brewer maker says [12 hours](https://resource.bunn.com/library/pdf/preparation_of_tea_brochure.pdf). We found no official Taiwan limit, so it is on the list of [questions for the health department](13-permits.md).
- **A price for the tea cooler.** Not found in Taiwan. The [costs](14-costs.md) use our guess.

## How sure we are

- **Calculated:** what a refill holds, daily use, ice for cooling, and customers lost to longer stops.
- **From makers:** heating time, tank sizes and store sizes.
- **Our estimates:** the alert limits, every cleaning and refilling time, and the jam targets. Time them on the first day with real machines.
