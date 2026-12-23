"""FastAPI backend for CA II: Agricultural Information System."""

from __future__ import annotations

import os
import time
from collections import Counter
from typing import Any

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from cache import TTLCache
from doa_client import DOAApiError, DOAClient

load_dotenv()

app = FastAPI(
    title="Agricultural Information System API",
    description="Cached proxy backend for the Department of Agriculture, Sri Lanka API (data.doa.gov.lk / apiweb.doa.gov.lk).",
    version="1.1.0",
)

allowed_origins = [
    origin.strip()
    for origin in os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

cache = TTLCache(ttl_seconds=int(os.getenv("CACHE_TTL_SECONDS", "900")))
doa_client = DOAClient()
REFRESH_COOLDOWN = int(os.getenv("REFRESH_COOLDOWN_SECONDS", "30"))
_last_refresh_at: dict[str, float] = {}


def _can_force_refresh(key: str) -> bool:
    now = time.time()
    last = _last_refresh_at.get(key, 0.0)
    if now - last >= REFRESH_COOLDOWN:
        _last_refresh_at[key] = now
        return True
    return False


async def _get_or_fetch(cache_key: str, fetcher: Any, refresh: bool = False) -> dict[str, Any]:
    if not refresh or not _can_force_refresh(cache_key):
        cached_value, meta = cache.get(cache_key)
        if cached_value is not None and meta is not None:
            return {**cached_value, "meta": {**cached_value.get("meta", {}), **meta}}

    try:
        items, source, notice = await fetcher()
    except DOAApiError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message)

    payload = {
        "data": items,
        "meta": {
            "source": source,
            "data_attribution": "Data source: Department of Agriculture, Sri Lanka",
            "notice": notice,
            "count": len(items),
        },
    }
    cache_meta = cache.set(cache_key, payload)
    payload["meta"].update(cache_meta)
    return payload


@app.get("/api/health")
async def health() -> dict[str, Any]:
    return {
        "status": "ok",
        "service": "Agricultural Information System Backend",
        "api_base_url": doa_client.base_url,
        "api_key_configured": bool(doa_client.api_key),
        "fallback_enabled": doa_client.use_fallback,
        "cache_ttl_seconds": cache.ttl_seconds,
        "endpoints": {
            "crops": doa_client.crops_endpoint,
            "seasons": doa_client.seasons_endpoint,
            "regional_stats": doa_client.stats_endpoint,
        },
        "data_attribution": "Data source: Department of Agriculture, Sri Lanka",
    }


@app.get("/api/crops")
async def list_crops(
    refresh: bool = Query(default=False, description="Force refresh if cooldown elapsed"),
    search: str = Query(default="", description="Search by crop name, scientific name, category, soil, or notes"),
    category: str = Query(default="", description="Filter by crop category"),
    crop_type: str = Query(default="", description="Filter by crop type or season"),
    season: str = Query(default="", description="Alias filter for crop type or season"),
    sort: str = Query(default="name_asc", description="Sort: name_asc, name_desc, category_asc, id_asc"),
) -> dict[str, Any]:
    result = await _get_or_fetch("crops", doa_client.get_crops, refresh=refresh)
    items = list(result["data"])

    categories = sorted({item.get("category", "General") for item in items if item.get("category")})
    types_or_seasons = sorted({item.get("season") or item.get("crop_type") or "General" for item in items})

    if search.strip():
        q = search.strip().lower()
        items = [
            item
            for item in items
            if q in item.get("name", "").lower()
            or q in item.get("local_name", "").lower()
            or q in item.get("scientific_name", "").lower()
            or q in item.get("category", "").lower()
            or q in item.get("sub_category", "").lower()
            or q in item.get("family", "").lower()
            or q in item.get("agro_zone", "").lower()
            or q in item.get("notes", "").lower()
        ]

    if category.strip() and category.lower() != "all":
        items = [item for item in items if item.get("category", "").lower() == category.strip().lower()]

    type_filter = (crop_type or season).strip()
    if type_filter and type_filter.lower() != "all":
        tf = type_filter.lower()
        items = [
            item
            for item in items
            if tf in item.get("season", "").lower() or tf in item.get("crop_type", "").lower()
        ]

    if sort == "name_desc":
        items.sort(key=lambda x: x.get("name", "").lower(), reverse=True)
    elif sort == "category_asc":
        items.sort(key=lambda x: (x.get("category", "").lower(), x.get("name", "").lower()))
    elif sort == "id_asc":
        items.sort(key=lambda x: x.get("id", "").lower())
    elif sort == "extent_desc":
        items.sort(key=lambda x: float(x.get("target_extent_ha") or 0), reverse=True)
    elif sort == "yield_desc":
        items.sort(key=lambda x: float(x.get("yield_mt_ha") or 0), reverse=True)
    else:
        items.sort(key=lambda x: x.get("name", "").lower())

    return {
        "data": items,
        "facets": {"categories": categories, "seasons": types_or_seasons},
        "meta": {**result["meta"], "count": len(items), "total_available": len(result["data"])},
    }


@app.get("/api/seasons")
async def list_seasons(
    refresh: bool = Query(default=False, description="Force refresh if cooldown elapsed"),
) -> dict[str, Any]:
    return await _get_or_fetch("seasons", doa_client.get_seasons, refresh=refresh)


@app.get("/api/summary")
async def get_summary(
    refresh: bool = Query(default=False, description="Force refresh if cooldown elapsed"),
) -> dict[str, Any]:
    crops_res = await _get_or_fetch("crops", doa_client.get_crops, refresh=refresh)
    seasons_res = await _get_or_fetch("seasons", doa_client.get_seasons, refresh=refresh)
    stats_res = await _get_or_fetch("district_stats", doa_client.get_district_production, refresh=refresh)

    crops = crops_res["data"]
    seasons = seasons_res["data"]
    regions = stats_res["data"]

    cat_counts = Counter(item.get("category", "General") for item in crops)
    by_category = [
        {"category": name, "count": count}
        for name, count in cat_counts.most_common()
    ]

    # Live CROPIX crops provide crop_type (Annual / Perennial / etc.);
    # sample data provides Maha / Yala seasons.
    is_live_crops = crops_res["meta"].get("source") == "live"
    if is_live_crops:
        type_counts = Counter(item.get("crop_type") or item.get("season") or "Other" for item in crops)
        by_season = [{"name": k, "value": v} for k, v in type_counts.most_common()]
        breakdown_mode = "crop_type"
    else:
        season_counts = Counter()
        for item in crops:
            s = item.get("season", "")
            if "Maha" in s and "Yala" in s:
                season_counts["Both (Maha & Yala)"] += 1
            elif "Maha" in s:
                season_counts["Maha Only"] += 1
            elif "Yala" in s:
                season_counts["Yala Only"] += 1
            else:
                season_counts["Other"] += 1
        by_season = [{"name": k, "value": v} for k, v in season_counts.items()]
        breakdown_mode = "season"

    active_season = next(
        (s for s in seasons if s.get("status", "").lower() == "in progress"),
        seasons[0] if seasons else None,
    )

    is_province_totals = bool(regions and "total_ha" in regions[0])
    total_cultivation_ha = (
        round(sum(float(r.get("total_ha") or 0) for r in regions))
        if is_province_totals
        else round(sum(float(item.get("target_extent_ha") or 0) for item in crops))
    )

    overall_source = (
        "live"
        if crops_res["meta"].get("source") == "live"
        and seasons_res["meta"].get("source") == "live"
        and stats_res["meta"].get("source") == "live"
        else "sample"
    )

    return {
        "kpis": {
            "total_crops": len(crops),
            "categories_tracked": len(cat_counts),
            "active_seasons": len(seasons),
            "active_season_name": active_season["name"] if active_season else "—",
            "active_season_progress": active_season["progress_pct"] if active_season else 0,
            "total_target_extent_ha": total_cultivation_ha,
            "extent_label_mode": "paddy_province_total" if is_province_totals else "planned_target",
        },
        "charts": {
            "by_category": by_category,
            "by_season": by_season,
            "breakdown_mode": breakdown_mode,
            "district_production": regions,
            "regional_mode": "province_total" if is_province_totals else "district_comparison",
            "regional_year": regions[0].get("year", "") if is_province_totals else "",
        },
        "meta": {
            "source": overall_source,
            "cached": crops_res["meta"].get("cached", False),
            "age_seconds": crops_res["meta"].get("age_seconds", 0),
            "ttl_seconds": cache.ttl_seconds,
            "notice": crops_res["meta"].get("notice") or seasons_res["meta"].get("notice") or stats_res["meta"].get("notice"),
            "data_attribution": "Data source: Department of Agriculture, Sri Lanka",
        },
    }


@app.post("/api/cache/clear")
async def clear_cache() -> dict[str, Any]:
    removed = cache.clear()
    _last_refresh_at.clear()
    return {"status": "cleared", "entries_removed": removed}
