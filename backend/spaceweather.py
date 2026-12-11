"""NOAA SWPC proxy for Solar Storm Monitor.

Register in your Flask app:
    from spaceweather import bp as spaceweather_bp
    app.register_blueprint(spaceweather_bp)

Endpoints (all return {source, fetched_at, stale, units, data}):
    GET /api/spaceweather/mag?range=1d|7d     IMF Bz, Bt (nT)
    GET /api/spaceweather/plasma?range=1d|7d  solar wind speed (km/s), density (p/cm3)
    GET /api/spaceweather/kp                  planetary Kp

NOTE: feed paths and column names follow NOAA's published JSON products as
I know them; confirm them against the live endpoints before relying on them.
"""
import time
from datetime import datetime, timezone

import requests
from flask import Blueprint, jsonify, request

bp = Blueprint("spaceweather", __name__, url_prefix="/api/spaceweather")

BASE = "https://services.swpc.noaa.gov"
TTL_SECONDS = 60

FEEDS = {
    "mag": {
        "paths": {"1d": "/products/solar-wind/mag-1-day.json",
                  "7d": "/products/solar-wind/mag-7-day.json"},
        "fields": {"bz_gsm": "bz", "bt": "bt"},
        "units": {"bz": "nT", "bt": "nT"},
    },
    "plasma": {
        "paths": {"1d": "/products/solar-wind/plasma-1-day.json",
                  "7d": "/products/solar-wind/plasma-7-day.json"},
        "fields": {"speed": "speed", "density": "density"},
        "units": {"speed": "km/s", "density": "p/cm3"},
    },
    "kp": {
        "paths": {"7d": "/products/noaa-planetary-k-index.json"},
        "fields": {"Kp": "kp"},
        "units": {"kp": "index"},
    },
}

_cache = {}


def _utc_iso(tag):
    """NOAA time tags are UTC, e.g. '2026-12-11 10:00:00.000'."""
    dt = datetime.strptime(tag.split(".")[0], "%Y-%m-%d %H:%M:%S")
    return dt.replace(tzinfo=timezone.utc).isoformat().replace("+00:00", "Z")


def _num(value):
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


def _fetch(path):
    """Return cached rows; fall back to last good copy (flagged stale)."""
    now = time.time()
    hit = _cache.get(path)
    if hit and now - hit["t"] < TTL_SECONDS:
        return hit
    try:
        resp = requests.get(BASE + path, timeout=10)
        resp.raise_for_status()
        entry = {
            "t": now,
            "rows": resp.json(),
            "fetched_at": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
            "stale": False,
        }
        _cache[path] = entry
        return entry
    except (requests.RequestException, ValueError):
        if hit:
            return {**hit, "stale": True}
        raise


def _records(rows, fields):
    header, body = rows[0], rows[1:]
    idx = {name: header.index(name) for name in ["time_tag", *fields] if name in header}
    out = []
    for row in body:
        rec = {"time": _utc_iso(row[idx["time_tag"]])}
        for src, dst in fields.items():
            rec[dst] = _num(row[idx[src]]) if src in idx else None
        out.append(rec)
    return out


@bp.get("/<feed>")
def feed(feed):
    cfg = FEEDS.get(feed)
    if not cfg:
        return jsonify(error="unknown feed"), 404
    rng = request.args.get("range", "1d")
    path = cfg["paths"].get(rng) or cfg["paths"].get("7d" if feed == "kp" else "1d")
    try:
        entry = _fetch(path)
        data = _records(entry["rows"], cfg["fields"])
    except (requests.RequestException, ValueError, KeyError, IndexError):
        return jsonify(error="NOAA feed unavailable", source=BASE + path), 502
    return jsonify(
        source=BASE + path,
        fetched_at=entry["fetched_at"],
        stale=entry["stale"],
        units=cfg["units"],
        data=data,
    )