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

These are planning estimates, not quotes. The rental price is a US figure, because no Taiwan price was found. The average bubble tea shop in Taiwan sells about 190 cups a day at the same price. The shop simulation shows slightly lower profit, because it also counts customers lost to breakdowns and long lines.

## See it

| Simulation | What it answers | Open |
|---|---|---|
| **The shop** | What happens at lunch rush, when the robot breaks, or when rent and price change | `simulations/shop/index.html` |
| **The robot arm** | Exactly how one tea and one coffee are made, move by move, with a real arm model | `simulations/robot-cell/index.html` |

Download the folder, then double-click either file. They open in a normal browser and need an internet connection.

## Read more

1. [Market and competitors](docs/1-market-and-competitors.md)
2. [Robot options and prices](docs/2-robot-options.md)
3. [Business case](docs/3-business-case.md)
4. [How the robot makes a drink](docs/4-robot-cycle.md)
5. [Steps, rules and gaps to close](docs/5-steps-rules-gaps.md)
6. [Simulation tools, including free ones](docs/6-simulation-tools.md)

`model/business_model.py` holds the numbers above. Change an input and run it to update them.

## Decisions so far

- One rented storefront of about 5 ping, not a kiosk in someone else's lobby.
- A robot arm makes every drink. Nobody works in the shop; maintenance staff visit about twice a day.
- Black tea and coffee to start.

## What we need next

1. Three supplier quotes: installed price, monthly rental, cups an hour, repair time and spare parts.
2. An uncut video of the supplier's robot making one coffee and one tea **in paper cups**, which Taipei requires.
3. A real address, checked for zoning, power, water and drainage.
