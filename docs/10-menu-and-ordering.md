# Menu and ordering

**A draft to react to.** Try it on the website: Simulation, then Order screen. It shows what the robot makes, what the cup costs and how long your order took.

## The menu

| Drink | Price | Costs us | Leaves | Closest price we found |
|---|---|---|---|---|
| Black tea | **NT$45** | NT$4 | NT$38 | 7-Eleven black tea, [NT$45](https://baliman.tw/blog/post/city-tea-menu) |
| Milk tea, with fresh milk | **NT$60** | NT$11 | NT$45 | 50嵐 black tea latte with pearls, medium, [NT$60](https://supertaste.tvbs.com.tw/amp/food/345348) |
| Iced coffee | **NT$50** | NT$11 | NT$35 | 7-Eleven americano, large, [NT$45, undated](https://uptogo.com.tw/%E7%BE%8E%E9%A3%9F/%E9%A3%B2%E6%96%99/%E5%86%B0%E7%BE%8E%E5%BC%8F%E5%A4%9A%E5%B0%91%E9%8C%A2%EF%BC%9F/) |
| Iced latte | **NT$65** | NT$26 | NT$34 | Convenience store latte, large, [NT$55](https://www.money101.com.tw/blog/%E8%B6%85%E5%95%86-%E5%92%96%E5%95%A1-%E5%84%AA%E6%83%A0-7-11-%E5%85%A8%E5%AE%B6-%E8%B6%85%E5%95%86%E5%92%96%E5%95%A1) |

"Leaves" is after sales tax and payment fees, before waste.

**The latte now costs more, as you asked.** The four prices still average NT$55, so the business case doesn't change. At NT$65 a latte leaves about as much as an iced coffee. At NT$55 it would leave only about NT$25.

**The risk:** our latte is NT$10 above the convenience stores, and they discount often.

## What customers can choose

| Choice | Options | For | Already selected |
|---|---|---|---|
| Milk | It is a separate drink, not an option | Tea and coffee | |
| Sweetness | None, light, half, regular | All four | Half for tea, none for coffee |
| Ice | Regular, less, none | The two teas | Regular |
| Size | One | All four | |

- **Milk as its own drink** saves a step on the screen and makes the price clear.
- **Coffee has no ice choice.** It is poured hot, so without the ice it would be a warm coffee. Offering it would take cold-brewed coffee and another fridge with a tap.
- **Less or no ice means a cup full of drink.** The tea comes from a fridge, so it is cold without ice. The price stays the same.

## What less ice and no ice cost us

| Drink | Ice | Tea | Milk | Costs us | Leaves |
|---|---|---|---|---|---|
| Black tea | Regular, 150 g | 230 ml | | NT$4 | NT$38 |
| Black tea | Less, 80 g | 300 ml | | NT$5 | NT$37 |
| Black tea | None | 390 ml | | NT$6 | NT$36 |
| Milk tea | Regular, 150 g | 150 ml | 80 ml | NT$11 | NT$45 |
| Milk tea | Less, 80 g | 195 ml | 105 ml | NT$14 | NT$42 |
| Milk tea | None | 255 ml | 135 ml | NT$17 | NT$39 |

**The money is fine. The refills are the problem.** We guessed that half of tea customers pick regular ice, a quarter less and a quarter none:

| Supply | Everyone picks regular ice | With that mix |
|---|---|---|
| Milk fridge, 5 litres (picked so far) | 80 cups | **74 cups** |
| Milk fridge, 12 litres | 192 cups | 178 cups |
| Tea keg, 19 litres | 200 cups | **160 cups** |

- **The bigger milk fridge matters more now.** With the 5-litre one, about 75 cups a refill, profit at 200 customers a day is about NT$21,000 a month.
- **Then tea runs out first, at about 160 cups.** That is still enough for 200 customers a day with two visits. At 300, we'd sell about 266 cups instead of 280.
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
- **It lasts:** 10 litres is enough for about 2,000 cups, so refills are rare.
- **Not confirmed:** that it can push syrup up a tube, or take orders from the robot.
- **To test:** whether the poured drink mixes the syrup well enough. If not, the ticket and screen ask customers to shake the cup.

## Ordering, step by step

| Step | What the customer does | What the shop does |
|---|---|---|
| 1 | Touches the screen and picks Chinese or English | Shows only drinks it can make right now |
| 2 | Picks a drink | Opens it with the usual sweetness and ice already selected |
| 3 | Changes sweetness or ice, or leaves them | Shows added sugar and price |
| 4 | Adds another drink, up to four, or pays | Four drinks leave lockers free for other customers |
| 5 | Scans an invoice barcode, then pays by card or phone | Starts the drinks only after payment goes through |
| 6 | Gets a number and a pickup code | Shows the number and waiting time |
| 7 | Opens the lit locker with the code | Marks it collected and frees the locker |

The fastest order takes four touches and a payment.

## One screen is enough

| Time per order | Cups sold, 200 customers a day | Cups sold, 300 customers a day |
|---|---|---|
| 30 seconds, used until now | 194 | 280 |
| 60 seconds | 194 | 279 |
| 90 seconds | 192 | 274 |

Up to about a minute per order, the robot is what holds customers up, not the screen. So choices don't hurt sales if ordering stays short. The simulation counts one cup per order.

## When something goes wrong

| Problem | What the customer sees | What happens |
|---|---|---|
| Milk or tea runs out | The drink is greyed out as sold out | Maintenance gets an alert before it runs out |
| The robot stops | "Not taking orders right now" | No new payments. Paid orders are refunded automatically if it isn't fixed in 10 minutes |
| Payment fails | "Try again or use another way to pay" | Nothing is made |
| The drink is wrong or spilled | A help code on the ticket | Someone replies remotely and refunds |
| Nobody collects the drink | A reminder, if they left a phone number | The locker is cleared at the next visit, so it stays blocked until then |

**The last one is a real gap.** The robot puts cups in but can't take them out, so a few forgotten drinks could fill all six lockers.

## Rules to check

- **Sugar, calories, caffeine and origin.** Chain drink shops must show these for each drink, or [face fines](https://www.fda.gov.tw/TC/PublishOtherEpaperContent.aspx?id=1525&tid=4875). We are one shop, so it may not apply, but the screen can show them easily. Vending machines have their own label rules, covered in [Steps, rules and gaps](5-steps-rules-gaps.md).
- **Invoices.** A 2025 report says new vending machines must issue one for every sale, and that most unstaffed shops offer [digital invoices only](https://www.setn.com/news/1665857). That would save us a printer. Ask the tax office about customers with no barcode.

## Your call

- **Prices:** are NT$45, 60, 50 and 65 right?
- **Sweetness:** are four levels right, and should half be the usual one for tea?
- **Ordering by phone:** a code on the wall could open the same menu. I'd leave it until after opening, because one screen copes.

## How sure we are

- **Calculated:** costs, what each cup leaves, and the ordering-time table.
- **Our estimates:** how many customers want less or no ice, sugar amounts, syrup at NT$40 a kilo, and the 10-minute refund limit.
- **Not found:** a Taiwan price for a new syrup dispenser. A nearly new second-hand one was listed at [NT$9,000](https://tw.bid.yahoo.com/item/101045950113/index.md).
- **Nobody has tried the order screen yet.** Watch three or four people use it, and time them.
