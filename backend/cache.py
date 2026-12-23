"""Simple in-memory + JSON-file TTL cache to avoid excessive DOA API calls."""

from __future__ import annotations

import json
import threading
import time
from pathlib import Path
from typing import Any, Optional, Tuple


class TTLCache:
    def __init__(self, ttl_seconds: int = 900, store_path: Optional[Path] = None) -> None:
        self.ttl_seconds = max(30, int(ttl_seconds))
        self.store_path = store_path or Path(__file__).parent / ".cache_store.json"
        self._lock = threading.Lock()
        self._data: dict[str, dict[str, Any]] = {}
        self._load_from_disk()

    def _load_from_disk(self) -> None:
        try:
            if self.store_path.exists():
                raw = json.loads(self.store_path.read_text(encoding="utf-8"))
                if isinstance(raw, dict):
                    self._data = raw
        except Exception:
            # If the cache file is corrupted, start clean.
            self._data = {}

    def _save_to_disk(self) -> None:
        try:
            self.store_path.write_text(json.dumps(self._data, ensure_ascii=False), encoding="utf-8")
        except Exception:
            pass

    def get(self, key: str) -> Tuple[Optional[Any], Optional[dict[str, Any]]]:
        now = time.time()
        with self._lock:
            entry = self._data.get(key)
            if not entry:
                return None, None
            created_at = float(entry.get("created_at", 0))
            expires_at = float(entry.get("expires_at", 0))
            if now >= expires_at:
                return None, None
            meta = {
                "cached": True,
                "cached_at": created_at,
                "expires_at": expires_at,
                "age_seconds": max(0, int(now - created_at)),
                "ttl_seconds": self.ttl_seconds,
            }
            return entry.get("value"), meta

    def set(self, key: str, value: Any) -> dict[str, Any]:
        now = time.time()
        expires_at = now + self.ttl_seconds
        with self._lock:
            self._data[key] = {
                "value": value,
                "created_at": now,
                "expires_at": expires_at,
            }
            self._save_to_disk()
        return {
            "cached": False,
            "cached_at": now,
            "expires_at": expires_at,
            "age_seconds": 0,
            "ttl_seconds": self.ttl_seconds,
        }

    def clear(self) -> int:
        with self._lock:
            count = len(self._data)
            self._data = {}
            try:
                if self.store_path.exists():
                    self.store_path.unlink()
            except Exception:
                pass
            return count
