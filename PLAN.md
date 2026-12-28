# Working plan

What to prepare, what is blocking it, and how each blocker gets cleared. Nothing here needs a supplier, a lease or money.
Last updated 28 December 2026.

**Next up: try the [menu and order screen](docs/10-menu-and-ordering.md), and taste the [recipe draft](docs/9-recipes.md).** Meanwhile item 3, supplies, can start from the draft amounts.

## Blockers

| # | Blocker | How we clear it | What it leaves in the repo | Status |
|---|---|---|---|---|
| 1 | **The technician couldn't get in.** The locker row and glass filled the full 3.3 m width, with no door. The two simulations also used different layouts. | Draw one floor plan with a door, refill access and queue space, and use it in both simulations | [Floor plan](docs/7-floor-plan.md), both simulations updated | **Done** |
| 2 | **The machines were placeholder boxes.** Their sizes were our own guesses. | Pick a real reference model for each machine from public datasheets, then re-plan the arm around it | [Equipment list](docs/8-equipment.md): size, power, water, drain, first prices | **Done** |
| 3 | **Supplies are one number.** Cups, lids, ice, tea, milk and beans really run out at different times. Lockers never fill up either. | Track each supply and locker in the shop simulation | Refill schedule: what, how much, how often | Next |
| 4 | **No routine for running the shop.** "Two visits a day" has no task list behind it. | Write the refill, cleaning, opening and jam-recovery steps, and time each one. Tea brewing takes longer than the 12-minute visit in the simulation. | Operating guide for maintenance staff | To do |
| 5 | **No recipes.** The menu is agreed, but the amounts are not. Machine choice, supplies and cycle time all depend on it. | Write amounts and steps for each drink. Milk comes from the coffee machine for both. | [Recipes](docs/9-recipes.md): amounts, steps, cost per cup, refills | Draft, needs tasting |
| 6 | **We can't screen an address.** | Turn items 1 and 2 into minimum width, depth, power, water, drain and floor strength. Include how pipes and cables cross the aisle. | One-page site checklist | To do |
| 7 | **Permits are a list of rules, not steps.** | Recheck each rule at its official source, then put the forms in order | Permit checklist: form, office, documents, time | To do |
| 8 | **Suppliers would be answering a vague question.** | Build the brief from items 1 to 6. Ask how each machine takes orders from the robot, and how the cup is handed to the sealer. | One-page brief in Traditional Chinese | After 1 to 6 |
| 9 | **The budget lumps the smaller things together.** The order screen, for example, has no price of its own. | Price every item in the list below, then replace the lump sums in `model/business_model.py` | Itemised cost list, updated business case | After 1 to 8 |
| 10 | **Some machines are too small for two refills a day.** Milk and cups run out after about 80 drinks, not 180. The coffee machine is at its daily limit at 200 customers. | Choose a bigger milk fridge, a cup dropper with several tubes and possibly the next coffee machine up. Find room for a fridge for spare milk. Then test it all on the floor plan. | Updated equipment list and floor plan | To do |
| 11 | **No ordering process.** Sweetness, ice and prices weren't decided, and nobody had planned payment, refunds or forgotten drinks. | Draft the menu, choices and steps, then try them on a clickable order screen | [Menu and ordering](docs/10-menu-and-ordering.md), order screen under Simulation | Draft, needs your answers |
| 12 | **Forgotten drinks block the lockers.** The robot can't take a cup back out, and there are only six lockers. | Work out how often it happens, then compare more lockers, a time limit and letting the robot clear them | Locker rule, tested in the shop simulation | To do |

Items 5 and 7 don't depend on the layout, so they can run alongside it. Item 10 comes before 6 and 8, because it changes the machines.

## To price in item 9

The budget now has two lump sums: NT$200,000 for "fridge, water filter, till system" and NT$200,000 for "tea brewer, lockers, cameras". It also has NT$350,000 for fit-out. Split these into:

- **Ordering and payment:** order screen, card and mobile payment reader, receipts and e-invoices, software fees
- **Pickup:** lockers, locker lights and locks, order number display
- **Drinks equipment:** tea brewer, syrup dispenser, milk fridge, water filter, a fridge for spare milk, and any machine the robot price doesn't include
- **Shop:** staff door and lock, clear panels, partition, sink, shelves, sign, lighting, air conditioning
- **Running it remotely:** cameras, internet, alarms, remote monitoring
- **Supplies:** cups, lids or sealing film, straws, tea, coffee beans, milk, ice, cleaning materials, spare parts

Mark each as one-off or monthly, and as a real price or an estimate. Note any prices we come across during items 2 to 8 so this goes faster.

## Done

**1. Shared layout.** The technician now has a staff door and a clear aisle to every machine, and both simulations use the same layout. The arm was re-planned and now reaches all six lockers; before, only two were tested. See the [floor plan](docs/7-floor-plan.md).

**2. Real machine sizes.** Every machine is now drawn from a real model. The layout still fits, with about 1 cm to spare at the tightest spot. The arm was re-planned around them with no collisions. See [Equipment](docs/8-equipment.md).

## Working assumptions

These are defaults so that work can continue. Nobody has confirmed them, and any of them can change.

| Topic | Working value |
|---|---|
| Space | 5 ping, 3.3 m × 5 m |
| Rent | NT$35,000 a month |
| Average price | NT$55 |
| Hours | 8 am to 10 pm |
| Maintenance | Two visits a day |
| Robot arm | Techman TM5-900 |

## Already settled

- NT$3 million covers everything, for one store in Taipei.
- A rented location with a robot arm.
- Iced black tea and coffee, one size, with or without milk.
- Customers can choose sweetness, and less ice or no ice in tea.
- No cash for now: cards and mobile payment only.
- Coffee with milk costs more than the other drinks.
- Fully automated. Maintenance staff only; nobody makes or pours drinks.
