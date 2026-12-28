"""Startup cost, break-even and profit for the Taipei robot drinks shop.

Change the numbers in PLAN and run:  python business_model.py
All money is in NT$. These are planning estimates, not quotes.
"""
BUDGET = 3_000_000
PLAN = {
    "price": 55, "ingredients": 15, "sales_tax": 0.05, "payment_fee": 0.02,
    "rent": 35_000, "utilities": 20_000, "other": 25_000,       # other: internet, insurance, accounts, marketing
    "robot_buy": 1_300_000, "robot_service": 30_000,            # bought: price delivered and installed, monthly service
    "robot_rent": 82_500,                                       # rented: US$2,500 a month at about NT$33, service included
    "visits_per_day": 2, "visit_hours": 1.25, "wage": 250, "on_call": 6_000,
    "fit_out": 350_000, "equipment": 200_000, "automation": 200_000, "opening_stock_marketing": 160_000,
    "registration": 70_000, "deposit_months": 3, "contingency": 0.10,
}


def earn_per_cup(p):
    return p["price"] / (1 + p["sales_tax"]) - p["ingredients"] - p["payment_fee"] * p["price"]


def monthly_fixed(p, buy):
    staff = p["visits_per_day"] * p["visit_hours"] * p["wage"] * 30 + p["on_call"]
    return p["rent"] + staff + (p["robot_service"] if buy else p["robot_rent"]) + p["utilities"] + p["other"]


def startup(p, buy):
    items = (p["robot_buy"] if buy else 0) + p["fit_out"] + p["equipment"] + p["automation"] \
        + p["opening_stock_marketing"] + p["registration"] + p["deposit_months"] * p["rent"]
    return items * (1 + p["contingency"])


def break_even(p, buy):
    return monthly_fixed(p, buy) / earn_per_cup(p) / 30


def profit(p, buy, cups):
    return cups * 30 * earn_per_cup(p) - monthly_fixed(p, buy)


if __name__ == "__main__":
    for buy in (True, False):
        s = startup(PLAN, buy)
        print(f"\n{'BUY' if buy else 'RENT'} the robot")
        print(f"  startup {s:,.0f}, left from NT$3 million {BUDGET - s:,.0f}")
        print(f"  fixed costs a month {monthly_fixed(PLAN, buy):,.0f}, break-even {break_even(PLAN, buy):.0f} cups a day")
        for cups in (120, 150, 200, 250, 300):
            print(f"  {cups} cups a day: {profit(PLAN, buy, cups):>9,.0f} a month")
