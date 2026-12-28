"""The real machines this layout is drawn around: one reference model for each station.

These are reference models, not a shopping list. Sizes come from the makers' own documents, linked in
docs/8-equipment.md. Lengths in metres. `cup` is how far the cup's centre sits behind the front of the
machine, and `tray` is how high the cup's base sits above the counter. `measured` says where those two came
from: "drawing" was scaled off the maker's drawing, "guess" is ours.
"""
MACHINES = {
    "cup": {"name": "Componenti Vending 674", "w": 0.192, "d": 0.220, "h": 0.102, "cup": 0.090, "tray": 0.05, "measured": "drawing"},
    "ice": {"name": "Hoshizaki DCM-115L", "w": 0.350, "d": 0.585, "h": 0.815, "cup": 0.070, "tray": 0.145, "clear": 0.210, "measured": "drawing"},
    "coffee": {"name": "Franke A400 FM CM", "w": 0.340, "d": 0.600, "h": 0.700, "cup": 0.080, "tray": 0.097, "clear": 0.180, "measured": "drawing"},
    "tea": {"name": "Kegco ICHK-15-SS keg fridge", "w": 0.378, "d": 0.600, "h": 0.866, "cup": 0.080, "tray": 0.134, "clear": 0.190, "measured": "guess"},
    "seal": {"name": "Yi Fang ET-95SN", "w": 0.340, "d": 0.360, "h": 0.610, "cup": -0.080, "tray": 0.10, "clear": 0.180, "measured": "guess"},
}
MILK_FRIDGE = {"name": "Franke SU05 CM", "w": 0.270, "d": 0.475, "h": 0.540}      # in the cabinet under the coffee machine
CONTROLLER = {"name": "TM5 control box", "w": 0.4115, "d": 0.210, "h": 0.429}      # in the cabinet under the pickup lockers
BREWER = {"name": "偉志 GE-300", "w": 0.260, "d": 0.560, "h": 0.850}                 # behind the scenes: fills the tea keg
