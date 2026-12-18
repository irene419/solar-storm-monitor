"""NOAA SWPC proxy for Solar Storm Monitor.

Place at backend/routes/spaceweather.py and register in app.py:
    from routes.spaceweather import bp as spaceweather_bp
    app.register_blueprint(spaceweather_bp)

Endpoints (all return {source, fetched_at, stale, units, data}):
    GET /api/spaceweather/mag      IMF Bz, Bt (nT), last 24 h, 1-minute cadence
    GET /api/spaceweather/plasma   solar wind speed (km/s) and density (p/cm3)
    GET /api/spaceweather/kp       planetary Kp

Feed locations follow NOAA SWPC Service Change Notice 26-21 (March 2026):
the old products/solar-wind/*-1-day.json files were retired in favour of
json/rtsw/*, and several products moved from a header-row layout to plain
JSON objects. The parser accepts both layouts. The exact field names in the
new files should still be confirmed against the live JSON.
"""
import time
from datetime import datetime, timezone

import requests
from flask import Blueprint, current_app, jsonify

bp = Blueprint("spaceweather", __name__, url_prefix="/api/spaceweather")

BASE = "https://services.swpc.noaa.gov"
TTL_SECONDS = 60

FEEDS = {
    "mag": {
        "path": "/json/rtsw/rtsw_mag_1m.json",
        "fields": {"bz_gsm": "bz", "bt": "bt"},
        "units": {"bz": "nT", "bt": "nT"},
    },
    "plasma": {
        "path": "/json/rtsw/rtsw_wind_1m.json",
        "fields": {"proton_speed": "speed", "proton_density": "density"},
        "units": {"speed": "km/s", "density": "p/cm3"},
    },
    "kp": {
        "path": "/products/noaa-planetary-k-index.json",
        "fields": {"Kp": "kp"},
        "units": {"kp": "index"},
    },
}

_cache = {}


def _now_iso():
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


def _utc_iso(tag):
    """NOAA time tags are UTC, with or without a 'T' or trailing 'Z'."""
    s = str(tag).replace("Z", "").replace("T", " ").split(".")[0]
    dt = datetime.strptime(s, "%Y-%m-%d %H:%M:%S")
    return dt.replace(tzinfo=timezone.utc).isoformat().replace("+00:00", "Z")


def _num(value):
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


def _fetch(path):
    """Return cached rows; fall back to the last good copy (flagged stale)."""
    now = time.time()
    hit = _cache.get(path)
    if hit and now - hit["t"] < TTL_SECONDS:
        return hit
    try:
        resp = requests.get(BASE + path, timeout=15)
        resp.raise_for_status()
        entry = {"t": now, "rows": resp.json(), "fetched_at": _now_iso(), "stale": False}
        _cache[path] = entry
        return entry
    except (requests.RequestException, ValueError):
        if hit:
            return {**hit, "stale": True}
        raise


def _as_dicts(rows):
    """Accept both NOAA layouts: list of objects, or header row + value rows."""
    if not rows:
        return []
    if isinstance(rows[0], dict):
        return rows
    header = rows[0]
    return [dict(zip(header, r)) for r in rows[1:]]


def _records(rows, fields):
    dicts = _as_dicts(rows)
    # New RTSW files carry several satellites; keep the one SWPC marks active.
    if any("active" in d for d in dicts):
        dicts = [d for d in dicts if d.get("active") in (True, "true", "True", 1)]
    out = []
    for d in dicts:
        if "time_tag" not in d:
            continue
        rec = {"time": _utc_iso(d["time_tag"])}
        for src, dst in fields.items():
            rec[dst] = _num(d.get(src))
        if "source" in d:
            rec["satellite"] = d["source"]
        out.append(rec)
    out.sort(key=lambda r: r["time"])
    return out


@bp.get("/<feed>")
def feed(feed):
    cfg = FEEDS.get(feed)
    if not cfg:
        return jsonify(error="unknown feed"), 404
    url = BASE + cfg["path"]
    try:
        entry = _fetch(cfg["path"])
        data = _records(entry["rows"], cfg["fields"])
    except Exception as exc:  # report the real cause instead of hiding it
        current_app.logger.exception("space-weather feed %s failed", feed)
        return jsonify(error="NOAA feed unavailable", detail=repr(exc), source=url), 502
    return jsonify(
        source=url,
        fetched_at=entry["fetched_at"],
        stale=entry["stale"],
        units=cfg["units"],
        data=data,
    )