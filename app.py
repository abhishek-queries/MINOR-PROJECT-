"""Urban Mobility & Ride-Hailing Analytics: Flask REST API
Pipeline: rides.csv -> cleaning (pandas) -> SQLite (SQL analytics) -> K-Means (scikit-learn) -> JSON."""
import os
import sqlite3

import pandas as pd
from flask import Flask, abort, jsonify, request, send_from_directory
from flask_cors import CORS
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
from sklearn.preprocessing import MinMaxScaler

BASE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(BASE, ".."))          # the website files sit in the project root
SITE_FILES = {"index.html", "style.css", "app.js", "data.js"}
app = Flask(__name__, static_folder=None)
CORS(app)  # lets the website call this API from another origin
CSV = os.path.join(BASE, "rides.csv")
if not os.path.exists(CSV):  # first run: create demo data automatically
    import generate_data  # noqa: F401


def time_of_day(h):
    return "morning" if 5 <= h <= 11 else "afternoon" if 12 <= h <= 16 else "evening" if 17 <= h <= 21 else "night"


def load_and_clean():
    df = pd.read_csv(CSV)
    df = df.drop_duplicates("ride_id")                                   # duplicate records
    df = df.dropna(subset=["ride_id", "customer_id", "vehicle", "zone", "hour", "fare", "distance_km"])  # missing
    df = df[(df.fare > 0) & (df.distance_km > 0) & df.hour.between(0, 23)]  # invalid values
    df["hour"] = df["hour"].astype(int)
    df["time_of_day"] = df["hour"].map(time_of_day)
    return df.reset_index(drop=True)


df = load_and_clean()
conn = sqlite3.connect(":memory:", check_same_thread=False)
df.to_sql("rides", conn, index=False)

SQL_QUERIES = {  # only these named queries can run: no user-supplied SQL
    "revenue_by_vehicle": "SELECT vehicle, COUNT(*) AS rides, SUM(fare) AS revenue FROM rides GROUP BY vehicle ORDER BY revenue DESC",
    "peak_hours": "SELECT hour, COUNT(*) AS rides FROM rides GROUP BY hour ORDER BY rides DESC LIMIT 5",
    "avg_fare_by_zone": "SELECT zone, ROUND(AVG(fare),1) AS avg_fare, ROUND(AVG(distance_km),1) AS avg_km FROM rides GROUP BY zone ORDER BY avg_fare DESC",
    "top_customers": "SELECT customer_id, COUNT(*) AS rides, SUM(fare) AS spend FROM rides GROUP BY customer_id ORDER BY spend DESC LIMIT 5",
}


def filtered():
    d = df
    for arg, col in (("vehicle", "vehicle"), ("zone", "zone"), ("time", "time_of_day")):
        v = request.args.get(arg)
        if v and v != "all":
            d = d[d[col] == v]
    return d


@app.get("/")
def home():
    return send_from_directory(ROOT, "index.html")  # serves the website


@app.get("/<name>")
def site_file(name):
    if name in SITE_FILES:
        return send_from_directory(ROOT, name)
    abort(404)


@app.get("/api/health")
def health():
    return jsonify(status="ok", rows=len(df))


@app.get("/api/kpis")
def kpis():
    d = filtered()
    return jsonify(
        rides=len(d), revenue=int(d.fare.sum()),
        avg_fare=round(float(d.fare.mean()), 1) if len(d) else 0,
        avg_distance=round(float(d.distance_km.mean()), 1) if len(d) else 0,
        active_customers=int(d.customer_id.nunique()),
    )


@app.get("/api/charts")
def charts():
    d = filtered()
    day_order = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    return jsonify(
        hourly=d.groupby("hour").size().reindex(range(24), fill_value=0).tolist(),
        zones=d.groupby("zone").size().to_dict(),
        vehicles=d.groupby("vehicle").size().to_dict(),
        revenue_by_day=d.groupby("day").fare.sum().reindex(day_order, fill_value=0).to_dict(),
    )


@app.get("/api/segments")
def segments():
    k = max(2, min(8, request.args.get("k", 3, type=int)))
    cust = df.groupby("customer_id").agg(rides=("ride_id", "count"), avg_fare=("fare", "mean")).reset_index()
    X = MinMaxScaler().fit_transform(cust[["rides", "avg_fare"]])
    model = KMeans(n_clusters=k, n_init=10, random_state=42).fit(X)
    cust["cluster"] = model.labels_
    summary = (cust.groupby("cluster").agg(customers=("customer_id", "count"), avg_rides=("rides", "mean"), avg_fare=("avg_fare", "mean"))
               .round(1).reset_index().to_dict("records"))
    return jsonify(k=k, silhouette=round(float(silhouette_score(X, model.labels_)), 3),
                   inertia=round(float(model.inertia_), 3), summary=summary,
                   customers=cust.round(1).to_dict("records"))


@app.get("/api/rides")
def rides():
    d = filtered()
    q = request.args.get("q", "").lower()
    if q:
        d = d[d[["ride_id", "customer_id", "vehicle", "zone"]].astype(str).apply(lambda c: c.str.lower().str.contains(q)).any(axis=1)]
    sort = request.args.get("sort", "ride_id")
    if sort in d.columns:
        d = d.sort_values(sort, ascending=request.args.get("order", "asc") != "desc")
    page, per = request.args.get("page", 1, type=int), min(request.args.get("per_page", 10, type=int), 100)
    return jsonify(total=len(d), page=page, rows=d.iloc[(page - 1) * per: page * per].to_dict("records"))


@app.get("/api/sql/<name>")
def run_sql(name):
    if name not in SQL_QUERIES:
        return jsonify(error="unknown query", available=list(SQL_QUERIES)), 404
    return jsonify(query=SQL_QUERIES[name], rows=pd.read_sql_query(SQL_QUERIES[name], conn).to_dict("records"))


if __name__ == "__main__":
    print("Open http://127.0.0.1:5000 in your browser")
    app.run(debug=False, port=5000)
