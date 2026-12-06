"""Creates a synthetic rides.csv. Skip this if you have a real dataset:
just save it as rides.csv with the same column names."""
import os
import numpy as np
import pandas as pd

rng = np.random.default_rng(2026)
N, CUSTOMERS = 4000, 250
VEHICLES = ["Bike", "Auto", "Mini", "Sedan"]
BASE = {"Bike": 25, "Auto": 35, "Mini": 45, "Sedan": 65}
PER_KM = {"Bike": 12, "Auto": 15, "Mini": 17, "Sedan": 22}
ZONES = ["Malviya Nagar", "Vaishali Nagar", "C-Scheme", "Mansarovar", "Sitapura", "Railway Station"]
HOUR_W = np.array([1,1,1,1,1,2,4,8,10,7,5,5,6,5,4,4,5,8,10,9,7,5,3,2], float)

# each customer has a vehicle preference, so clusters actually exist
prefs = rng.dirichlet(np.ones(4) * 0.6, CUSTOMERS)
activity = rng.random(CUSTOMERS) ** 1.6 * 1.8 + 0.15
cust = rng.choice(CUSTOMERS, N, p=activity / activity.sum())
vehicle = np.array([rng.choice(VEHICLES, p=prefs[c]) for c in cust])
hour = rng.choice(24, N, p=HOUR_W / HOUR_W.sum())
dist = np.round(1.5 + rng.random(N) ** 1.7 * np.where(vehicle == "Bike", 9, 18), 1)
surge = np.where((hour >= 17) & (hour <= 20), 1.25, 1.0)
fare = np.round([BASE[v] + PER_KM[v] * d * s + rng.random() * 15 for v, d, s in zip(vehicle, dist, surge)])

pd.DataFrame({
    "ride_id": [f"R{10001 + i}" for i in range(N)],
    "customer_id": [f"C{100 + c}" for c in cust],
    "vehicle": vehicle,
    "zone": rng.choice(ZONES, N, p=np.array([5,5,3,4,2,3]) / 22),
    "hour": hour,
    "day": rng.choice(["Mon","Tue","Wed","Thu","Fri","Sat","Sun"], N),
    "distance_km": dist,
    "fare": fare,
}).to_csv(os.path.join(os.path.dirname(os.path.abspath(__file__)), "rides.csv"), index=False)
print("rides.csv created with", N, "rows")
