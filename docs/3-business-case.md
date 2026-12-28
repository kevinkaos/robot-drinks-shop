# Business case

All figures are planning estimates in NT$. `model/business_model.py` reproduces them.

## To open the doors

| Item | Buy the robot | Rent the robot |
|---|---|---|
| Robot, delivered and installed | 1,300,000 | 0 |
| Fit-out, wiring, drains, sign | 350,000 | 350,000 |
| Fridge, water filter, till system | 200,000 | 200,000 |
| Tea brewer, lockers, cameras | 200,000 | 200,000 |
| Deposit and first month | 105,000 | 105,000 |
| First stock and opening marketing | 160,000 | 160,000 |
| Registration, testing, insurance | 70,000 | 70,000 |
| 10% for surprises | 238,500 | 108,500 |
| **Total** | **2,623,500** | **1,193,500** |

## Every month

| Item | Buy | Rent |
|---|---|---|
| Rent, 5 ping | 35,000 | 35,000 |
| Two maintenance visits a day, plus on-call | 24,750 | 24,750 |
| Robot service or rental | 30,000 | 82,500 |
| Power and water | 20,000 | 20,000 |
| Internet, insurance, accounts, marketing | 25,000 | 25,000 |
| **Total** | **134,750** | **187,250** |

## Each cup

NT$55 with 5% sales tax inside, less NT$15 for ingredients, paper cup and lid, and 2% for payment fees. About **NT$36** is left to cover fixed costs. The [draft recipes](9-recipes.md) come to about NT$13 on average, before waste.

## What the shop simulation shows

One arm at 45 cups an hour, open 8 am to 10 pm, robot bought.

| Situation | Result |
|---|---|
| 200 customers a day | 194 served, about NT$76,000 profit a month |
| 300 customers a day | 280 served, about NT$170,000. The line costs about 13 customers a day |
| 420 customers a day, three visits | One arm loses about 47 a day to the line. A second arm puts the budget about NT$1 million over and earns slightly less. It also doesn't fit in the 5-ping [floor plan](7-floor-plan.md) |
| 200 customers, 10 breakdowns a week at about 2 hours each | 169 served, profit falls to about NT$49,000 |

**These results assume 180 cups per refill.** The machines we picked manage about 80, which cuts the first line to 150 served and about NT$29,000. See [Recipes](9-recipes.md).

## Left out

The owner's pay, income tax, delivery app fees, wasted ingredients and replacing worn-out equipment. The customer count is an input: nothing here predicts how many people will come.

## Why these inputs

- **Rent:** ordinary Taipei districts run about NT$2,500–5,500 a ping, prime ones NT$6,000–14,000 ([Damazy](https://damazy.com/cost/startup/beverage/)). The model uses NT$7,000.
- **Wages:** the minimum rises to NT$205 an hour on 1 January 2027 ([1111](https://www.1111.com.tw/news/168785/amp/)). The model uses NT$250 to include insurance.
