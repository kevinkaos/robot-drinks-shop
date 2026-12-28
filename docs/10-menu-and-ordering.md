# Menu and ordering

**A draft to react to.** Try it on the website: Simulation, then Order screen. It shows what the robot makes, what the cup costs and how long your order took.

## The menu

| Drink | Price | Costs us | Leaves | Closest price we found |
|---|---|---|---|---|
| Black tea | **NT$45** | NT$4 | NT$37 | 7-Eleven black tea, [NT$45](https://baliman.tw/blog/post/city-tea-menu) |
| Milk tea, with fresh milk | **NT$60** | NT$11 | NT$44 | 50嵐 black tea latte with pearls, medium, [NT$60](https://supertaste.tvbs.com.tw/amp/food/345348) |
| Coffee, iced or hot | **NT$50** | NT$11 | NT$35 | 7-Eleven americano, large, [NT$45, undated](https://uptogo.com.tw/%E7%BE%8E%E9%A3%9F/%E9%A3%B2%E6%96%99/%E5%86%B0%E7%BE%8E%E5%BC%8F%E5%A4%9A%E5%B0%91%E9%8C%A2%EF%BC%9F/) |
| Iced latte | **NT$65** | NT$26 | NT$34 | Convenience store latte, large, [NT$55](https://www.money101.com.tw/blog/%E8%B6%85%E5%95%86-%E5%92%96%E5%95%A1-%E5%84%AA%E6%83%A0-7-11-%E5%85%A8%E5%AE%B6-%E8%B6%85%E5%95%86%E5%92%96%E5%95%A1) |
| Hot latte | **NT$65** | NT$36 | NT$24 | The same |

"Leaves" is after sales tax and payment fees, before waste.

**The latte costs more because its milk does.** The four prices average NT$55, the price in the business case. At NT$65 an iced latte leaves about as much as a coffee. A hot latte leaves NT$10 less, because it takes 110 ml more milk. I'd keep one price for both, so the menu stays simple.

**The risk:** our latte is NT$10 above the convenience stores, and they discount often.

## What customers can choose

| Choice | Options | For | Already selected |
|---|---|---|---|
| Milk | It is a separate drink, not an option | Tea and coffee | |
| Sweetness | None, light, half, regular | All four | Half for tea, none for coffee |
| Ice | Regular, less, none | The two teas | Regular |
| Iced or hot | Iced, hot | The two coffees | Iced |
| Size | One | All four | |

- **Milk as its own drink** saves a step on the screen and makes the price clear.
- **An iced coffee has a fixed amount of ice.** It is poured hot, so with less ice it would be lukewarm.
- **Tea can't be hot.** It comes from a cold keg. Hot tea would need a heated container and its own tap.
- **Less or no ice means a cup full of drink.** The tea comes from a fridge, so it is cold without ice. The price stays the same.

## Hot coffee and hot latte

**On the menu, but nobody has made one yet.** The coffee machine makes both, the arm takes the same route, and the price is the same. The [recipes](9-recipes.md) have the amounts.

| To test | Why |
|---|---|
| Sealing over steam | Steam can loosen the film or push it up |
| How customers open and drink it | A straw could burn them, so the film has to peel off |
| How hot the cup feels | The gripper doesn't mind. A hand does, and we have no sleeve |
| Foam under the film | The cup leaves about 70 ml for it |
| Making time | Steaming 280 ml of milk may take longer than the 35 seconds we allow |

We guessed that 3 in 10 coffees are ordered hot over a year. It will be more in winter. You can change it on the website: "Coffees ordered hot".

## What less ice and no ice cost us

| Drink | Ice | Tea | Milk | Costs us | Leaves |
|---|---|---|---|---|---|
| Black tea | Regular, 150 g | 230 ml | | NT$4 | NT$37 |
| Black tea | Less, 80 g | 300 ml | | NT$5 | NT$36 |
| Black tea | None | 390 ml | | NT$6 | NT$36 |
| Milk tea | Regular, 150 g | 150 ml | 80 ml | NT$11 | NT$44 |
| Milk tea | Less, 80 g | 195 ml | 105 ml | NT$14 | NT$42 |
| Milk tea | None | 255 ml | 135 ml | NT$17 | NT$39 |

**The money is fine. The refills feel it more.** We guessed that half of tea customers pick regular ice, a quarter less and a quarter none. Then one refill of tea makes 158 cups instead of 198. Counting hot lattes too, the milk also makes 158, instead of 192. That is still enough for 200 customers a day with two visits. See [Recipes](9-recipes.md).

- **A no-ice tea pours about 7 seconds longer**, by our estimate. The simulation doesn't count that yet.
- **To test:** a cup full of liquid may spill more easily than one full of ice while the arm carries it.

## Sugar

| Level | Syrup | Added sugar |
|---|---|---|
| None | 0 g | 0 g |
| Light | 7 g | 5 g |
| Half | 12 g | 9 g |
| Regular | 24 g | 18 g |

This is our starting point for tasting. It is less than in a typical shop: a National Taiwan University study estimated about [35 g in a 700 ml half-sugar drink](https://udn.com/news/story/7266/9459526).

**The syrup goes in at the ice machine, so the arm needs no new plan.** Every drink already stops there. A small dispenser stands inside the ice machine's stand, and a tube brings the syrup up to the ice outlet. It pours while the ice drops, so it adds no time.

- **It fits:** a 10-litre dispenser is [about 25 × 25 × 42 cm](https://www.webstaurantstore.com/documents/specsheets/91544645_spec_sheet.pdf). The stand is 58 × 35 × 85 cm.
- **It lasts:** 10 litres is enough for about 2,250 cups, so refills are rare.
- **Not confirmed:** that it can push syrup up a tube. It [can't take orders from the robot](8-equipment.md) as sold, so it needs a change or a different pump.
- **To test:** whether the poured drink mixes the syrup well enough. If not, the ticket and screen ask customers to shake the cup.

## Ordering, step by step

| Step | What the customer does | What the shop does |
|---|---|---|
| 1 | Touches the screen and picks Chinese or English | Shows only drinks it can make right now |
| 2 | Picks a drink | Opens it with the usual sweetness and ice already selected |
| 3 | Changes sweetness, ice or iced to hot, or leaves them | Shows added sugar and price |
| 4 | Adds another drink, up to four, or pays | Four drinks leave lockers free for other customers |
| 5 | Scans an invoice barcode, then pays by card or phone | Starts the drinks only after payment goes through |
| 6 | Gets a number and a pickup code | Shows the number and waiting time |
| 7 | Opens the lit locker with the code | Marks it collected and frees the locker |

The fastest order takes four touches and a payment.

## One screen is enough

| Time per order | Cups sold, 200 customers a day | Cups sold, 300 customers a day |
|---|---|---|
| 30 seconds, our starting value | 194 | 266 |
| 60 seconds | 193 | 266 |
| 90 seconds | 192 | 263 |

Up to about a minute per order, the robot is what holds customers up, not the screen. So choices don't hurt sales if ordering stays short. The simulation counts one cup per order.

## When something goes wrong

| Problem | What the customer sees | What happens |
|---|---|---|
| Milk or tea runs out | The drink is greyed out as sold out | Maintenance gets an alert before it runs out |
| The robot stops | "Not taking orders right now" | No new payments. Paid orders are refunded automatically if it isn't fixed in 10 minutes |
| Payment fails | "Try again or use another way to pay" | Nothing is made |
| The drink is wrong or spilled | A help code on the ticket | Someone replies remotely and refunds |
| Nobody collects the drink | The time limit, shown when they order, and a reminder if they left a phone number | The robot takes it out after 20 minutes and drops it in the return bin |

## Forgotten drinks

**The robot can clear them, so six lockers are enough.** We planned the movement and checked every frame: the arm reaches into the locker from behind, takes the cup out, and drops it in a bin beside the staff door. It takes 12 to 14 seconds and hits nothing. Watch it on the website under Simulation, The robot arm.

Cups sold a day with 200 customers:

| Drinks nobody collects | Wait for the next visit, 6 lockers | 9 lockers | 12 lockers | Robot clears after 20 minutes, 6 lockers |
|---|---|---|---|---|
| 1 in 50, our guess | 194 | 194 | 194 | **194** |
| 1 in 20 | 170 | 193 | 194 | **194** |
| 1 in 10 | 111 | 151 | 177 | **194** |

- **At 1 in 20, waiting for a visit would cost about NT$25,000 a month.** We don't know the real share, and clearing them costs almost nothing.
- **Ten, 20 or 60 minutes makes little difference to sales.** So pick what feels fair to customers.
- **Not tested on a real machine:** gripping a cup that has been standing and sweating, and sealed cups splitting in the bin.

## Rules to check

- **Sugar, calories, caffeine and origin.** Only [chains](https://www.fda.gov.tw/TC/PublishOtherEpaperContent.aspx?id=1525&tid=4875) must show sugar, calories and caffeine for each drink. The screen can still show them easily. Origin and allergens are different: vending machines must show those, so we expect to.
- **Invoices.** We must issue one for every sale. The rules ask for a barcode reader and a printed copy for customers who need paper, so the order screen needs both. See [Permits](13-permits.md).

## Your call

- **Prices:** are NT$45, 60, 50 and 65 right?
- **Sweetness:** are four levels right, and should half be the usual one for tea?
- **The 20-minute limit:** is it fair, and do we refund a drink that was thrown away? I'd say no refund, as long as the screen says so before paying.
- **Hot latte price:** is NT$65 fine, the same as iced? It leaves NT$24 instead of NT$34.
- **Ordering by phone:** a code on the wall could open the same menu. I'd leave it until after opening, because one screen copes.

## How sure we are

- **Calculated:** costs, what each cup leaves, and the ordering-time table.
- **Our estimates:** how many drinks are forgotten, how many customers want less or no ice, how many want hot coffee, sugar amounts, syrup at NT$40 a kilo, and the 10-minute refund limit.
- **Not found:** a Taiwan price for a new syrup dispenser. A nearly new second-hand one was listed at [NT$9,000](https://tw.bid.yahoo.com/item/101045950113/index.md).
- **Nobody has tried the order screen yet.** Watch three or four people use it, and time them.
