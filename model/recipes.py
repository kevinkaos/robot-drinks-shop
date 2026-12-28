"""Draft recipes and menu: do they fit the cup, what does a cup cost and leave, and how many cups does one refill make?

Change an amount or price below and run:  python recipes.py     (then node build.mjs, so the order screen follows)
Amounts are grams (ice, beans, syrup) and millilitres. Prices are in NT$. docs/9-recipes.md and docs/10-menu-and-ordering.md
explain where they come from. build.mjs reads the lists below, so keep one entry on each line.
"""
from math import pi

DRINKS = {                      # price on the menu, ice, tea, coffee (hot), milk (cold), beans, usual syrup, share of sales
    "Black tea": {"price": 45, "ice": 150, "tea": 230, "coffee": 0, "milk": 0, "beans": 0, "syrup": 12, "share": 0.25},
    "Black tea with milk": {"price": 60, "ice": 150, "tea": 150, "coffee": 0, "milk": 80, "beans": 0, "syrup": 12, "share": 0.25},
    "Coffee": {"price": 50, "ice": 200, "tea": 0, "coffee": 120, "milk": 0, "beans": 18, "syrup": 0, "share": 0.25},
    "Coffee with milk": {"price": 65, "ice": 150, "tea": 0, "coffee": 50, "milk": 170, "beans": 18, "syrup": 0, "share": 0.25},
}
LESS_ICE = {                    # what changes when the customer picks less ice or no ice. An iced coffee can't: it is poured hot
    "Black tea": {"ice": 80, "tea": 300},
    "Black tea with milk": {"ice": 80, "tea": 195, "milk": 105},
}
NO_ICE = {
    "Black tea": {"ice": 0, "tea": 390},
    "Black tea with milk": {"ice": 0, "tea": 255, "milk": 135},
}
HOT = {                         # the two coffees made hot: no ice, more water or more (steamed) milk
    "Coffee": {"ice": 0, "coffee": 330},
    "Coffee with milk": {"ice": 0, "milk": 280},
}
HOT_SHARE = 0.30                # our guess at how many coffees are ordered hot, over a year
ICE_CHOICE = {"regular": 0.50, "less": 0.25, "none": 0.25}           # our guess at what tea customers pick, for the second refill column
SUGAR = {"none": 0, "light": 7, "half": 12, "regular": 24}          # grams of syrup
PRICE = {"leaf": 0.30, "beans": 0.50, "milk": 0.09, "syrup": 0.04, "cup": 1.4, "film": 0.7}   # a gram, a gram, a ml, a gram, each, each
TEA = {"water": 10.0, "ratio": 40, "soaked_up": 2.5}                # litres a batch, water to leaf, water kept by each gram of leaf
CUP = {"height": 126, "top": 43, "bottom": 30, "headroom": 20}      # inside of a 16 oz cup in mm (radii); empty space left on top
HOLDS = {"Milk fridge, 12 l": ("milk", 12000), "Tea keg, 19 l": ("tea", 19000), "Syrup, 10 l": ("syrup", 13500),
         "Two bean hoppers, 2.4 kg": ("beans", 2400)}
COFFEE_TEMP, COLD_TEMP = 75, 4                                      # in the cup, in the fridge, in C
SYRUP_DENSITY, SUGAR_IN_SYRUP = 1.35, 0.77                          # grams a ml, share of the syrup that is sugar
SALES_TAX, PAYMENT_FEE = 0.05, 0.03                                 # the same as business_model.py

room = lambda h: pi * h / 3 * (CUP["bottom"] ** 2 + CUP["bottom"] * (r := CUP["bottom"] + (CUP["top"] - CUP["bottom"]) * h / CUP["height"]) + r * r) / 1000
batch_leaf = TEA["water"] * 1000 / TEA["ratio"]
batch_tea = TEA["water"] * 1000 - batch_leaf * TEA["soaked_up"]     # ml that comes out


def cup(d):
    melted = min(d["ice"], (d["coffee"] * COFFEE_TEMP + (d["tea"] + d["milk"]) * COLD_TEMP) / 80)      # 1 g of ice takes up 80 calories
    liquid = d["tea"] + d["coffee"] + d["milk"] + d["syrup"] / SYRUP_DENSITY
    return {"fill": d["ice"] / 0.917 + liquid, "ice left": d["ice"] - melted, "drink": liquid + melted}


def cost(d):
    return {"tea": d["tea"] * batch_leaf * PRICE["leaf"] / batch_tea, "beans": d["beans"] * PRICE["beans"], "milk": d["milk"] * PRICE["milk"],
            "syrup": d["syrup"] * PRICE["syrup"], "cup and film": PRICE["cup"] + PRICE["film"]}


def leaves(d):
    return d["price"] / (1 + SALES_TAX) - PAYMENT_FEE * d["price"] - sum(cost(d).values())


def average(k):
    return sum(d[k] * d["share"] for d in DRINKS.values())


def chosen(name):
    """One drink, averaged over the ice choices, or over iced and hot."""
    d, w = DRINKS[name], ICE_CHOICE
    kinds = {"regular": d, "less": {**d, **LESS_ICE.get(name, {})}, "none": {**d, **NO_ICE.get(name, {})}}
    if name in HOT:
        w, kinds = {"iced": 1 - HOT_SHARE, "hot": HOT_SHARE}, {"iced": d, "hot": {**d, **HOT[name]}}
    return {k: sum(kinds[c][k] * w[c] for c in w) for k in d}


if __name__ == "__main__":
    assert abs(sum(d["share"] for d in DRINKS.values()) - 1) < 1e-9, "the shares must add up to 1"
    limit = room(CUP["height"] - CUP["headroom"])
    print(f"Cup: {room(CUP['height']):.0f} ml to the brim, {limit:.0f} ml with {CUP['headroom']} mm left empty\n")
    for name, d in DRINKS.items():
        for label, v in ((name, d), (name + ", less ice", {**d, **LESS_ICE.get(name, {})}), (name + ", no ice", {**d, **NO_ICE.get(name, {})}), (name + ", hot", {**d, **HOT.get(name, {})})):
            if v == d and label != name:
                continue
            c, m, full = cup(v), cost(v), cup({**v, "syrup": max(SUGAR.values())})["fill"]
            print(f"{label:30} fills {full:.0f} ml with the most sugar ({'fits' if full <= limit else 'TOO FULL'}), then {c['drink']:.0f} ml of drink and {c['ice left']:.0f} g of ice.\n"
                  f"{'':30} NT${v['price']} leaves NT${leaves(v):.1f}. Costs NT${sum(m.values()):.1f} = " + ", ".join(f"{k} {x:.1f}" for k, x in m.items() if x))
    print(f"\nAverage cup: price NT${average('price'):.1f}, cost NT${sum(sum(cost(d).values()) * d['share'] for d in DRINKS.values()):.1f}, leaves NT${sum(leaves(d) * d['share'] for d in DRINKS.values()):.1f} before waste")
    print("Added sugar: " + ", ".join(f"{k} {g * SUGAR_IN_SYRUP:.0f} g" for k, g in SUGAR.items()))
    print(f"Tea batch: {batch_leaf:.0f} g of leaf in {TEA['water']:.0f} l of water gives about {batch_tea / 1000:.1f} l")
    mixed = {n: chosen(n) for n in DRINKS}
    print(f"With the ice and hot choices, the average cup costs NT${sum(sum(cost(d).values()) * d['share'] for d in mixed.values()):.1f}")
    print("\nCups one fill makes: everyone takes regular ice, or the ice and hot choices above")
    for name, (k, amount) in HOLDS.items():
        print(f"  {name:26} {amount / average(k):5.0f} {amount / sum(d[k] * d['share'] for d in mixed.values()):6.0f}")
    print("\nNeeded for   " + "".join(f"{k:>9}" for k in ("ice kg", "tea l", "milk l", "beans kg", "syrup kg")))
    for n in (80, 180, 200, 300):
        print(f"  {n} cups   " + "".join(f"{average(k) * n / 1000:9.1f}" for k in ("ice", "tea", "milk", "beans", "syrup")))
