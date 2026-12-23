"""Async client for the Department of Agriculture, Sri Lanka API (data.doa.gov.lk).

Uses the official public CROPIX endpoints discovered on apiweb.doa.gov.lk
(no API key required for public endpoints). Keeps optional API keys strictly
on the server, applies strict timeouts, and returns clean error messages
instead of raw tracebacks.
"""

from __future__ import annotations

import os
from datetime import datetime, timezone
from typing import Any

import httpx

from sample_data import SAMPLE_CROPS, SAMPLE_DISTRICT_PRODUCTION, SAMPLE_SEASONS


class DOAApiError(Exception):
    """User-friendly error raised when the DOA API request fails."""

    def __init__(self, message: str, status_code: int = 502) -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code


class DOAClient:
    def __init__(self) -> None:
        self.base_url = os.getenv("DOA_API_BASE_URL", "https://data.doa.gov.lk").rstrip("/")
        self.api_key = os.getenv("DOA_API_KEY", "").strip()
        self.api_key_header = os.getenv("DOA_API_KEY_HEADER", "Authorization").strip() or "Authorization"
        self.crops_endpoint = os.getenv(
            "DOA_CROPS_ENDPOINT",
            "/cropix/api/v1/crop-details/crops?page=0&size=200",
        )
        self.seasons_endpoint = os.getenv(
            "DOA_SEASONS_ENDPOINT",
            "/cropix/api/v1/geo-data/agriculture-seasons/all-seasons",
        )
        self.stats_endpoint = os.getenv(
            "DOA_STATS_ENDPOINT",
            "/cropix/api/v1/historical-district-crop-cultivations/province-crop-summary/1",
        )
        self.use_fallback = os.getenv("USE_FALLBACK_SAMPLE", "true").lower() in ("1", "true", "yes")
        self.timeout = 12.0

    def _headers(self) -> dict[str, str]:
        headers = {"Accept": "application/json", "User-Agent": "DOA-CA2-Dashboard/1.0"}
        if self.api_key:
            headers[self.api_key_header] = self.api_key
        return headers

    async def _fetch_json(self, path: str) -> Any:
        url = f"{self.base_url}/{path.lstrip('/')}"
        try:
            async with httpx.AsyncClient(timeout=self.timeout, follow_redirects=True) as client:
                response = await client.get(url, headers=self._headers())
        except httpx.TimeoutException:
            raise DOAApiError("The Department of Agriculture API timed out. Please try again shortly.", 504)
        except httpx.RequestError:
            raise DOAApiError("Could not reach the Department of Agriculture API server.", 502)

        if response.status_code in (401, 403):
            raise DOAApiError(
                "Authentication failed for the Department of Agriculture API. Check DOA_API_KEY in backend/.env.",
                502,
            )
        if response.status_code >= 400:
            raise DOAApiError(
                f"The Department of Agriculture API returned HTTP {response.status_code}.",
                502,
            )

        try:
            return response.json()
        except ValueError:
            raise DOAApiError("The Department of Agriculture API returned unexpected non-JSON data.", 502)

    @staticmethod
    def _extract_list(payload: Any) -> list[dict[str, Any]]:
        if isinstance(payload, list):
            return [item for item in payload if isinstance(item, dict)]
        if isinstance(payload, dict):
            for key in ("payloadDto", "payload", "data", "items", "results", "crops", "seasons", "records"):
                val = payload.get(key)
                if isinstance(val, list):
                    return [item for item in val if isinstance(item, dict)]
        return []

    @staticmethod
    def _format_label(raw: Any, default: str = "") -> str:
        text = str(raw or "").strip()
        if not text:
            return default
        if text.isupper() or "_" in text:
            return text.replace("_", " ").title()
        return text

    @staticmethod
    def _parse_iso_date(raw: Any) -> datetime | None:
        if not raw or not isinstance(raw, str):
            return None
        try:
            cleaned = raw.replace("Z", "+00:00")
            dt = datetime.fromisoformat(cleaned)
            return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)
        except ValueError:
            return None

    @classmethod
    def _normalize_crop(cls, item: dict[str, Any], index: int) -> dict[str, Any]:
        sub_cat = item.get("cropSubCategoryDTO") if isinstance(item.get("cropSubCategoryDTO"), dict) else {}
        cat_dto = sub_cat.get("cropCategoryDTO") if isinstance(sub_cat.get("cropCategoryDTO"), dict) else {}
        soil_dto = item.get("soilTypeDTO") if isinstance(item.get("soilTypeDTO"), dict) else {}

        name = str(item.get("description") or item.get("name") or item.get("crop_name") or item.get("title") or "Unknown Crop").strip()
        scientific_name = str(item.get("scientificName") or item.get("local_name") or "").strip()
        category = str(
            cat_dto.get("description")
            or item.get("category")
            or item.get("crop_category")
            or item.get("group")
            or "General"
        ).strip()
        sub_category = str(sub_cat.get("description") or "").strip()
        crop_type = cls._format_label(item.get("cropType") or item.get("crop_type") or "", default="General")
        soil_type = str(soil_dto.get("description") or "").strip()
        family = cls._format_label(item.get("family") or "")
        optimum_temp = str(item.get("optimumTemperature") or "").strip()
        nursery_period = str(item.get("nurseryEstablishmentPeriod") or "").strip()
        harvesting = str(item.get("harvesting") or "").strip()

        notes_parts: list[str] = []
        if item.get("notes"):
            notes_parts.append(str(item["notes"]).strip())
        else:
            if sub_category and sub_category != category:
                notes_parts.append(f"Sub-category: {sub_category}.")
            if family:
                notes_parts.append(f"Botanical family: {family}.")
            if soil_type:
                notes_parts.append(f"Recommended soil: {soil_type}.")
            if optimum_temp:
                notes_parts.append(f"Optimum temperature: {optimum_temp}.")
            if nursery_period:
                notes_parts.append(f"Nursery period: {nursery_period}.")
            if harvesting:
                notes_parts.append(f"Harvesting: {harvesting}.")

        is_plantation = bool(item.get("isPlantationCrop"))
        is_multipick = bool(item.get("isMultiPick"))
        status = str(item.get("status") or ("Plantation" if is_plantation else "Multi-pick" if is_multipick else "Active"))

        return {
            "id": str(item.get("cropId") or item.get("id") or item.get("crop_id") or f"CRP-{index + 1:03d}"),
            "name": name,
            "local_name": scientific_name,
            "scientific_name": scientific_name,
            "category": category,
            "sub_category": sub_category or category,
            "crop_type": crop_type,
            "family": family or "—",
            "soil_type": soil_type or "—",
            "optimum_temp": optimum_temp or "—",
            "nursery_period": nursery_period or "—",
            "harvesting": harvesting or "—",
            "season": str(item.get("season") or item.get("recommended_season") or crop_type),
            "agro_zone": str(item.get("agro_zone") or item.get("zone") or soil_type or "All Island"),
            "duration_days": item.get("duration_days") or item.get("duration") or None,
            "yield_mt_ha": item.get("yield_mt_ha") or item.get("average_yield") or None,
            "water_need": str(item.get("water_need") or item.get("water_requirement") or ("Moderate" if not optimum_temp else optimum_temp)),
            "target_extent_ha": item.get("target_extent_ha") or item.get("target_extent") or 0,
            "status": status,
            "is_plantation": is_plantation,
            "is_multipick": is_multipick,
            "notes": " ".join(notes_parts),
        }

    @classmethod
    def _normalize_season(cls, item: dict[str, Any], index: int) -> dict[str, Any]:
        raw_name = str(item.get("seasonName") or item.get("name") or item.get("code") or "Season").strip()
        start_dt = cls._parse_iso_date(item.get("startDate"))
        end_dt = cls._parse_iso_date(item.get("endDate"))
        now = datetime.now(timezone.utc)

        if item.get("period"):
            period = str(item["period"])
        elif start_dt and end_dt:
            period = f"{start_dt.strftime('%b %Y')} – {end_dt.strftime('%b %Y')}"
        else:
            period = str(item.get("year") or "")

        season_type = str(item.get("type") or ("Yala" if "yala" in raw_name.lower() else "Maha" if "maha" in raw_name.lower() else "Season"))
        monsoon = str(
            item.get("monsoon")
            or ("South-West Monsoon" if season_type.lower() == "yala" else "North-East Monsoon" if season_type.lower() == "maha" else "Regional Calendar")
        )

        target = float(item.get("target_extent_ha") or item.get("target_extent") or 0)
        cultivated = float(item.get("cultivated_extent_ha") or item.get("cultivated_extent") or 0)
        pct = item.get("progress_pct")

        if item.get("status"):
            status = str(item["status"])
        elif start_dt and end_dt:
            if now < start_dt:
                status = "Upcoming"
                pct = 0.0
            elif now > end_dt:
                status = "Completed"
                pct = 100.0
            else:
                status = "In Progress"
                total_span = max(1.0, (end_dt - start_dt).total_seconds())
                elapsed = max(0.0, (now - start_dt).total_seconds())
                pct = round(min(100.0, (elapsed / total_span) * 100.0), 1)
        else:
            status = "Active"

        if pct is None:
            pct = round((cultivated / target) * 100, 1) if target > 0 else 0.0

        sort_year = int(item.get("year") or (start_dt.year if start_dt else 0) or 0)
        sort_month = int(item.get("month") or (start_dt.month if start_dt else 0) or 0)

        return {
            "id": str(item.get("code") or item.get("id") or f"SEA-{index + 1:03d}"),
            "name": raw_name,
            "type": season_type,
            "year": sort_year,
            "month": sort_month,
            "period": period,
            "monsoon": monsoon,
            "target_extent_ha": target,
            "cultivated_extent_ha": cultivated,
            "progress_pct": pct,
            "status": status,
            "primary_crops": item.get("primary_crops") if isinstance(item.get("primary_crops"), list) else [],
        }

    async def get_crops(self) -> tuple[list[dict[str, Any]], str, str | None]:
        """Returns (items, source, notice). source is 'live' or 'sample'."""
        try:
            payload = await self._fetch_json(self.crops_endpoint)
            rows = self._extract_list(payload)
            if not rows:
                raise DOAApiError("The crops endpoint returned no records.", 502)
            return [self._normalize_crop(r, i) for i, r in enumerate(rows)], "live", None
        except DOAApiError as exc:
            if not self.use_fallback:
                raise
            return (
                SAMPLE_CROPS,
                "sample",
                f"Showing demo sample data ({exc.message})",
            )

    async def get_seasons(self) -> tuple[list[dict[str, Any]], str, str | None]:
        """Returns (items, source, notice). source is 'live' or 'sample'."""
        try:
            payload = await self._fetch_json(self.seasons_endpoint)
            rows = self._extract_list(payload)
            if not rows:
                raise DOAApiError("The seasons endpoint returned no records.", 502)
            normalized = [self._normalize_season(r, i) for i, r in enumerate(rows)]
            # Put In Progress first, then nearest Upcoming, then newest Completed
            def _season_sort_key(s: dict[str, Any]) -> tuple[int, int, int]:
                st = s.get("status", "")
                y = s.get("year") or 0
                m = s.get("month") or 0
                if st == "In Progress":
                    return (0, -y, -m)
                if st == "Upcoming":
                    return (1, y, m)
                if st == "Completed":
                    return (2, -y, -m)
                return (3, -y, -m)

            normalized.sort(key=_season_sort_key)
            return normalized, "live", None
        except DOAApiError as exc:
            if not self.use_fallback:
                raise
            return (
                SAMPLE_SEASONS,
                "sample",
                f"Showing demo sample data ({exc.message})",
            )

    async def get_district_production(self) -> tuple[list[dict[str, Any]], str, str | None]:
        """Returns province/district cultivation totals. source is 'live' or 'sample'."""
        try:
            payload = await self._fetch_json(self.stats_endpoint)
            rows = self._extract_list(payload)
            if not rows:
                raise DOAApiError("The historical summary endpoint returned no records.", 502)
            normalized = []
            for item in rows:
                province = str(item.get("province") or item.get("district") or item.get("name") or "Unknown").strip()
                if "total" in item:
                    total_ha = round(float(item.get("total") or 0), 1)
                    normalized.append(
                        {
                            "region": province,
                            "year": str(item.get("year") or ""),
                            "total_ha": total_ha,
                        }
                    )
                else:
                    normalized.append(
                        {
                            "region": province,
                            "maha_mt": float(item.get("maha_mt") or item.get("maha") or 0),
                            "yala_mt": float(item.get("yala_mt") or item.get("yala") or 0),
                        }
                    )
            if normalized and "total_ha" in normalized[0]:
                normalized.sort(key=lambda r: r.get("total_ha", 0), reverse=True)
            return normalized, "live", None
        except DOAApiError as exc:
            if not self.use_fallback:
                raise
            return (
                [
                    {
                        "region": row["district"],
                        "maha_mt": row["maha_mt"],
                        "yala_mt": row["yala_mt"],
                    }
                    for row in SAMPLE_DISTRICT_PRODUCTION
                ],
                "sample",
                f"Showing demo sample data ({exc.message})",
            )
