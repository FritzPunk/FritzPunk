from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Dict

from .models import InventoryFamily, families_from_iterable


class InventoryStore:
    """Persists inventory families + items to a JSON file."""

    def __init__(self, data_path: Path) -> None:
        self.data_path = data_path

    def load(self) -> Dict[str, InventoryFamily]:
        if not self.data_path.exists():
            return {}

        with self.data_path.open("r", encoding="utf-8") as handle:
            payload = json.load(handle)

        return families_from_iterable(payload.get("families", []))

    def save(self, families: Dict[str, InventoryFamily]) -> None:
        timestamp = datetime.now(timezone.utc).isoformat(timespec="seconds")
        data = {
            "updated_at": timestamp,
            "families": [family.to_dict() for family in sorted(families.values(), key=lambda fam: fam.name.lower())],
        }
        self.data_path.parent.mkdir(parents=True, exist_ok=True)
        with self.data_path.open("w", encoding="utf-8") as handle:
            json.dump(data, handle, indent=2)
