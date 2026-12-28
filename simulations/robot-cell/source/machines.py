"""The real machines this layout is drawn around: one reference model for each station.

These are reference models, not a shopping list. Sizes come from the makers' own documents, linked in
docs/8-equipment.md. Lengths in metres. `cup` is how far the cup's centre sits behind the front of the
machine, and `tray` is how high the cup's base sits above the counter. `measured` says where those two came
from: "drawing" was scaled off the maker's drawing, "guess" is ours. The A600's cup position is taken from the
A400, which has the same width and depth.
"""
MACHINES = {
    "cup": {"name": "Componenti Vending 674 under four tubes", "w": 0.192, "d": 0.220, "h": 0.102, "cup": 0.090, "tray": 0.05, "measured": "drawing"},
    "ice": {"name": "Hoshizaki DCM-115L", "w": 0.350, "d": 0.585, "h": 0.815, "cup": 0.070, "tray": 0.145, "clear": 0.210, "measured": "drawing"},
    "coffee": {"name": "Franke A600 FM EC", "w": 0.340, "d": 0.600, "h": 0.750, "cup": 0.080, "tray": 0.097, "clear": 0.180, "measured": "A400 drawing"},
    "tea": {"name": "Kegco ICHK-15-SS keg fridge", "w": 0.378, "d": 0.600, "h": 0.866, "cup": 0.080, "tray": 0.134, "clear": 0.190, "measured": "guess"},
    "seal": {"name": "Yi Fang ET-95SN", "w": 0.340, "d": 0.360, "h": 0.610, "cup": -0.080, "tray": 0.10, "clear": 0.180, "measured": "guess"},
}
CUP_TUBES = {"n": 4, "each": 60, "across": 0.250, "h": 0.600, "behind": 0.075}    # turning tubes over the dropper: how wide together, and how far their centre sits behind the cup
MILK_FRIDGE = {"name": "Franke SU12 EC", "w": 0.340, "d": 0.475, "h": 0.540}      # in the cabinet under the coffee machine
CONTROLLER = {"name": "TM5 control box", "w": 0.4115, "d": 0.210, "h": 0.429}      # in the cabinet under the pickup lockers
SPARE_FRIDGE = {"name": "HERAN HRE-0513", "w": 0.472, "d": 0.450, "h": 0.492}       # spare milk, under the stock shelf
BREWER = {"name": "偉志 GE-300", "w": 0.260, "d": 0.560, "h": 0.850}                 # behind the scenes: fills the tea keg
