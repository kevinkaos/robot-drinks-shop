# Robot drinks shop, Taipei

Research, numbers and 3D simulations for a small unstaffed shop where a robot arm makes black tea and coffee.
Budget: NT$3 million for one store. Last updated 28 December 2026.

## The short answer

**It can be done for NT$3 million, but only with a low-cost imported robot or a rented one, and only at a site that sells well over 125 cups a day.** I'd rent the robot for the first 3 to 6 months. Buying it leaves too little cash for a slow start.

| | Buy the robot | Rent the robot |
|---|---|---|
| Startup cost | NT$2.62 million | NT$1.19 million |
| Left from NT$3 million | NT$0.38 million | NT$1.81 million |
| Fixed costs a month | NT$135,000 | NT$187,000 |
| Break-even | about 125 cups a day | about 175 cups a day |
| Profit at 200 cups a day | about NT$83,000 a month | about NT$30,000 a month |

These are planning estimates, not quotes. They need one refill to last about 180 cups, and the machines picked so far manage about 80: see [Recipes](docs/9-recipes.md). The rental price is a US figure, because no Taiwan price was found. The average bubble tea shop in Taiwan sells about 190 cups a day at the same price. The shop simulation shows slightly lower profit, because it also counts customers lost to breakdowns and long lines.

## See it

Double-click `site/index.html`. It opens in a normal browser, in English or Traditional Chinese, and needs an internet connection.

| Tab | What it shows |
|---|---|
| **Overview** | Profit, buying against renting, and what is blocking us |
| **Floor plan** | The layout with live space checks. Select a machine for its facts and size |
| **Simulation** | The shop on a busy day, the robot arm move by move, and a clickable order screen |
| **Money** | Startup costs, monthly costs and what each cup leaves |
| **Research** | Every page below, plus a list of all inputs and where they come from |

**Adjust** opens one panel with every input. A change updates all the tabs. Machine widths are locked for now, because a different width needs a new arm plan. **Copy link** shares your exact settings, and **Copy changes** lists them, so they can be made permanent in this folder.

### Publish it

Run `vercel` in this folder. `vercel.json` has the settings, and Vercel rebuilds the site from the files here on every deploy. The site asks search engines not to list it, but anyone with the address can open it unless you turn on Deployment Protection in Vercel.

### Update it

The site is built from this folder, so edit the source, then run `node build.mjs`:

| To change | Edit |
|---|---|
| Research | `docs/`, `PLAN.md`, and the Chinese copy in `docs/zh/` |
| Starting costs and price | `model/business_model.py` |
| Recipe amounts, menu prices, sugar levels | `model/recipes.py`, then the tables in `docs/9-recipes.md` and `docs/10-menu-and-ordering.md` |
| Layout, machines, robot movements | `simulations/robot-cell/source/`, then "Run it again" in [How the robot makes a drink](docs/4-robot-cycle.md) |
| Other starting values, labels, sources | `site/core.js` |

`node build.mjs --check` reports anything out of date, including a Chinese page that no longer matches the English one.

## Read more

1. [Market and competitors](docs/1-market-and-competitors.md)
2. [Robot options and prices](docs/2-robot-options.md)
3. [Business case](docs/3-business-case.md)
4. [How the robot makes a drink](docs/4-robot-cycle.md)
5. [Steps, rules and gaps to close](docs/5-steps-rules-gaps.md)
6. [Simulation tools, including free ones](docs/6-simulation-tools.md)
7. [Floor plan](docs/7-floor-plan.md)
8. [Equipment: real machines, power and water](docs/8-equipment.md)
9. [Recipes: amounts, cost per cup, refills (draft)](docs/9-recipes.md)
10. [Menu and ordering: prices, choices, order steps (draft)](docs/10-menu-and-ordering.md)

`model/business_model.py` holds the numbers above. Change an input and run it to update them.

## What happens next

[PLAN.md](PLAN.md) lists what we are preparing, what is blocking it, and which inputs are settled or still assumed.
