# Business case

All figures are planning estimates in NT$. `model/business_model.py` reproduces them.

## To open the doors

| Item | Buy the robot | Rent the robot |
|---|---|---|
| Robot, delivered and installed | 1,300,000 | 0 |
| Fit-out, wiring, drains, sign | 420,200 | 420,200 |
| Order screen, payment, water filter | 174,500 | 174,500 |
| Tea equipment, lockers, cameras | 281,400 | 281,400 |
| Deposit and first month | 105,000 | 105,000 |
| First stock and opening marketing | 160,000 | 160,000 |
| Registration, testing, insurance | 70,000 | 70,000 |
| 10% for surprises | 251,110 | 121,110 |
| **Total** | **2,762,210** | **1,332,210** |

The three middle lines are added up from [real prices, item by item](14-costs.md). **The robot price has to include its coffee machine, ice machine, cup dropper and sealer.** Bought one by one, they and the arm come to about NT$1.8 million.

## Every month

| Item | Buy | Rent |
|---|---|---|
| Rent, 5 ping | 35,000 | 35,000 |
| Two maintenance visits a day, plus on-call | 28,500 | 28,500 |
| Robot service or rental | 30,000 | 82,500 |
| Power and water | 20,000 | 20,000 |
| Internet, insurance, accounts, marketing | 25,000 | 25,000 |
| **Total** | **138,500** | **191,000** |

## Each cup

NT$55 with 5% sales tax inside, less NT$16 for ingredients, paper cup and sealing film, and 3% for payment fees. About **NT$35** is left to cover fixed costs. The [draft recipes](9-recipes.md) come to about NT$14.6 on average. The rest is for waste and straws.

## What the shop simulation shows

One arm at 45 cups an hour, open 8 am to 10 pm, robot bought.

| Situation | Result |
|---|---|
| 200 customers a day | 194 served, about NT$63,000 profit a month |
| 300 customers a day | 266 served, about NT$139,000. The line costs about 12 customers a day, and tea or milk running out about 18 |
| 420 customers a day, three visits | 350 served, about NT$215,000. One arm loses about 46 a day to the line. A second arm puts the budget about NT$1.2 million over and earns less, because supplies then run out first. It also doesn't fit in the 5-ping [floor plan](7-floor-plan.md) |
| 200 customers, 10 breakdowns a week at about 2 hours each | 169 served, profit falls to about NT$37,000 |

**Each supply runs out on its own.** One refill makes about 160 cups. Tea and milk run out at about the same time. See [Recipes](9-recipes.md).

## Left out

The owner's pay, income tax, delivery app fees, wasted ingredients and replacing worn-out equipment. The customer count is an input: nothing here predicts how many people will come.

## Why these inputs

- **Rent:** ordinary Taipei districts run about NT$2,500–5,500 a ping, prime ones NT$6,000–14,000 ([Damazy](https://damazy.com/cost/startup/beverage/)). The model uses NT$7,000.
- **Wages:** the minimum rises to NT$205 an hour on 1 January 2027 ([1111](https://www.1111.com.tw/news/168785/amp/)). The model uses NT$250 to include insurance.
