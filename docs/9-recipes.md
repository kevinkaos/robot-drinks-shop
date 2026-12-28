# Recipes

**A first draft to taste and correct.** Nobody has made these drinks yet. The amounts come from published recipes, adjusted to fit our cup and to use only the machines already in the plan.

## The four drinks

One 16 oz paper cup, always iced. The syrup shown is what customers get if they change nothing. Prices and choices are in [Menu and ordering](10-menu-and-ordering.md).

| Drink | Syrup | Ice | Tea | Coffee | Cold milk | What the customer gets |
|---|---|---|---|---|---|---|
| Black tea | 12 g | 150 g | 230 ml | | | About 250 ml of drink, 140 g of ice |
| Black tea with milk | 12 g | 150 g | 150 ml | | 80 ml | About 250 ml of drink, 140 g of ice |
| Coffee | None | 200 g | | 120 ml, hot, from 18 g of beans | | About 230 ml of drink, 90 g of ice |
| Coffee with milk | None | 150 g | | 50 ml, hot, from 18 g of beans | 170 ml | About 275 ml of drink, 95 g of ice |

All four fit with 2 cm left empty at the top, so an open cup doesn't spill while the arm carries it. That space leaves about 420 ml, and the fullest drink uses 411 ml, with ice and the most sugar.

**Black coffee needs no cold water.** We found no sign that the ice machine or the coffee machine gives cold water. So the coffee is brewed longer and poured hot over extra ice. About half the ice melts and becomes the water.

## Steps for the robot

| Drink | Order |
|---|---|
| Black tea | Cup, ice, tea, seal, locker |
| Black tea with milk | Cup, ice, coffee machine for milk, tea, seal, locker |
| Coffee | Cup, ice, coffee machine, seal, locker |
| Coffee with milk | Cup, ice, coffee machine for coffee and milk, seal, locker |

The syrup goes in at the ice machine while the ice drops, so there is no extra stop.

## Brewing the tea

The technician makes this, one batch at a time. A full 19-litre keg takes two batches.

1. Heat 10 litres of filtered water to 95°C.
2. Add 250 g of black tea leaf, which is 1 g for every 40 ml of water.
3. Steep for 12 minutes, then take the leaf out.
4. Expect about 9.4 litres, because the leaf keeps some of the water.
5. Cool it, fill the keg and write the time on it.
6. Throw away what is left at the next refill, about 7 hours later.

One keg serves both tea drinks, so the tea is brewed on the strong side to hold up against milk. Cooling still has no method or time. That belongs in the operating guide.

## What each cup costs

| Drink | Tea or beans | Milk | Syrup | Cup and film | Total |
|---|---|---|---|---|---|
| Black tea | NT$1.8 | | NT$0.5 | NT$2.1 | **NT$4** |
| Black tea with milk | NT$1.2 | NT$7.2 | NT$0.5 | NT$2.1 | **NT$11** |
| Coffee | NT$9.0 | | | NT$2.1 | **NT$11** |
| Coffee with milk | NT$9.0 | NT$15.3 | | NT$2.1 | **NT$26** |

**The average is NT$13** if all four sell equally. The business case uses NT$15, so it holds, with NT$2 left for waste, straws and cleaning supplies.

Coffee with milk costs more than twice as much to make as any other drink. So the draft menu charges NT$65 for it. At NT$55 for everything, a day of nothing but lattes would cut profit at 200 customers from about NT$76,000 to about NT$12,000 a month.

## How long one refill lasts

This is the main problem the recipes found. The simulation assumes 180 cups per refill.

| Supply | One fill | Cups it makes |
|---|---|---|
| **Milk** | 5 litres | **80** |
| **Cups** | One 90 cm tube | **About 80 to 95**, our estimate |
| Coffee beans | One 1.2 kg hopper | 133 |
| Coffee grounds bin | 60 to 110 coffees | 120 to 220 |
| Tea | 19 litres | 200 |
| Ice | Made on site | Enough at 200 and 300 customers a day, runs out at 420 |

With 80 cups per refill, 200 customers a day and robot bought:

| Visits a day | Cups sold | Profit a month |
|---|---|---|
| 2 | 150 | about NT$29,000 |
| 3 | 174 | about NT$45,000 |
| 4 | 185 | about NT$48,000 |
| 2, if one refill lasts 180 cups | 194 | about NT$76,000 |

**So a bigger milk fridge and more cup tubes are worth more than extra visits.** Franke lists a 12-litre fridge, enough for 192 cups. It is as wide as the coffee machine, but the brochure pairs it with a different A400 version, so we have to ask. The cups need two or three tubes that take turns.

**These counts assume regular ice.** Tea with less or no ice uses more tea and milk, so the 5-litre fridge drops to about 74 cups and the keg to about 160. See [Menu and ordering](10-menu-and-ordering.md).

**The coffee machine is also at its limit.** Franke rates the A400 at [up to 100 cups a day](https://www.franke.com/gb/en/coffee-systems/products/fully-automatic-coffee-machines/a400-coffee-machine.html). At 200 customers we'd make about 97 coffees, and pour milk for about 49 teas on top. The next model, the A600, is rated at [up to 150](https://www.franke.com/content/dam/franke/us/en/coffee-systems/documents/spec-sheets/A600%20Spec%20Sheet.pdf). It has the same width and depth and is about 15 cm taller.

**Milk can't stay in the machine overnight.** Franke's manual says to move it to a separate fridge. We also use about 12 litres a day. The floor plan has no fridge for that yet.

## Please correct these

- **Sugar.** Is 12 g of syrup right for half sugar, and 24 g for regular?
- **Tea strength and leaf.** Assam or Ceylon, and is 1 to 40 right?
- **Milk.** Is 80 ml in tea and 170 ml in coffee about right?
- **Coffee strength.** One double shot each. A published 16 oz iced americano uses three shots.
- **Amount of ice.** Less ice means more drink in the cup, and a higher cost.
- **Straws.** Sealed cups need one, and nothing in the shop hands them out.

## How to taste-test at home

1. Get a 16 oz cup, a kitchen scale and ice.
2. Steep 10 g of black tea in 400 ml of water at 95°C for 12 minutes, then chill it.
3. Make the four drinks with the amounts above. Any espresso machine will do for the coffee.
4. Stir in the syrup. Fructose syrup from a supermarket will do.
5. Taste each one straight away, then again after 15 minutes.
6. Write down what to change. The amounts are at the top of `model/recipes.py`: edit them and run it, and it works out the fit, cost and refills again.

## How sure we are

- **Published:** machine capacities, except the cup tube, and the shop prices we found.
- **Calculated:** what fits, how much ice melts, cost per cup and cups per refill. We assumed coffee reaches the cup at 75°C, and that the four drinks sell equally.
- **Our estimates:** syrup at NT$40 a kilo, how much water the leaf keeps, and how tightly the cups stack.
- **Not checked:** whether the A400 can brew 18 g at once, and Taiwan's own limit on how long tea may be kept.

## Sources

| Topic | What we used | Source |
|---|---|---|
| Tea | 1 to 40 for milk tea, 1 to 50 for plain, 10 to 15 minutes at 95 to 100°C | [Master Carefully](https://www.mastercarefully.com/article_d.php?lang=tw&tb=3&id=399) |
| Tea with milk | Tea can be up to three quarters of the drink | [TVBS](https://supertaste.tvbs.com.tw/asia/331581) |
| Coffee | 16 oz: three shots, 240 ml of water, 160 g of ice. 12 oz: two shots, 180 ml, 120 g | [Complete Home Barista](https://completehomebarista.com/guides/iced-americano-water-ratio-chart/) |
| Coffee with milk | Double shot with 6 to 8 oz of milk | [Home Grounds](https://www.homegrounds.co/iced-latte/) |
| Keeping tea | A brewer maker says to throw it away after 12 hours at room temperature | [Bunn](https://resource.bunn.com/library/pdf/preparation_of_tea_brochure.pdf) |
| Machine limits | Hoppers, grounds bin, milk overnight | [Franke A400 manual](https://dslinc.com/wp-content/uploads/2025/01/20105027_TUM_A400_en.pdf) |
| 12-litre milk fridge | 340 × 475 × 540 mm | [Franke brochure](https://cdn-s1.lyreco.com/staticswebshop/sds/ENMY/4955828.pdf) |
| Cup | 134 mm tall, 90 mm across the top, 61 mm across the bottom | [Solo 16 oz](https://www.imperialdade.com/catalog/product-detail/solo-cold-cup-16-oz-wax-coated-paper-multicolor-bare-stock-print-50-count-bag-2?id=22517) |
| Price: tea leaf | NT$165 to 185 for 600 g | [Lian Hong](https://www.lianhongtea.com.tw/products/25880) |
| Price: milk | NT$145 to 166 a bottle of about 1.86 litres. We used NT$90 a litre | [TVBS](https://supertaste.tvbs.com.tw/hot/349007), [momo](https://www.momoshop.com.tw/product/11754997) |
| Price: beans | NT$370 to 770 a kilo in online listings. We used NT$500 | No single source |
| Price: cup | NT$1,280 to 1,400 for 1,000 | [Ideahouse](https://ideahouse.tw/index.php?product_id=5047&route=product%2Fproduct) |
| Price: film | NT$880 to 2,050 a roll, about 3,000 cups. We used the high end | [Ideahouse](https://www.ideahouse.tw/index.php?route=product%2Fcategory&path=623) |
