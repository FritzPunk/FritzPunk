from __future__ import annotations

from dataclasses import dataclass, field
from typing import Dict, Iterable, List, Optional


@dataclass
class InventoryItem:
    """Represents a single stocked item belonging to a family/category."""

    name: str
    unit: str
    quantity: float
    unit_cost: Optional[float] = None
    par_level: Optional[float] = None
    notes: str = ""

    def adjust_quantity(self, delta: float) -> None:
        """Increment or decrement the quantity while preventing negatives."""
        self.quantity = max(0.0, round(self.quantity + delta, 2))

    def update(
        self,
        *,
        quantity: Optional[float] = None,
        unit: Optional[str] = None,
        unit_cost: Optional[float] = None,
        par_level: Optional[float] = None,
        notes: Optional[str] = None,
    ) -> None:
        if quantity is not None:
            self.quantity = max(0.0, round(quantity, 2))
        if unit is not None:
            self.unit = unit
        if unit_cost is not None:
            self.unit_cost = round(unit_cost, 2)
        if par_level is not None:
            self.par_level = round(par_level, 2)
        if notes is not None:
            self.notes = notes

    def to_dict(self) -> Dict:
        return {
            "name": self.name,
            "unit": self.unit,
            "quantity": self.quantity,
            "unit_cost": self.unit_cost,
            "par_level": self.par_level,
            "notes": self.notes,
        }

    @classmethod
    def from_dict(cls, payload: Dict) -> "InventoryItem":
        return cls(
            name=payload["name"],
            unit=payload.get("unit", ""),
            quantity=float(payload.get("quantity", 0.0)),
            unit_cost=payload.get("unit_cost"),
            par_level=payload.get("par_level"),
            notes=payload.get("notes", ""),
        )


@dataclass
class InventoryFamily:
    """Logical grouping of related items (produce, proteins, beverages, etc.)."""

    name: str
    items: Dict[str, InventoryItem] = field(default_factory=dict)

    def _key(self, item_name: str) -> str:
        return item_name.strip().lower()

    def add_item(self, item: InventoryItem) -> None:
        key = self._key(item.name)
        self.items[key] = item

    def remove_item(self, item_name: str) -> None:
        key = self._key(item_name)
        if key in self.items:
            del self.items[key]

    def get_item(self, item_name: str) -> Optional[InventoryItem]:
        return self.items.get(self._key(item_name))

    def list_items(self) -> List[InventoryItem]:
        return sorted(self.items.values(), key=lambda item: item.name.lower())

    def to_dict(self) -> Dict:
        return {
            "name": self.name,
            "items": [item.to_dict() for item in self.list_items()],
        }

    @classmethod
    def from_dict(cls, payload: Dict) -> "InventoryFamily":
        items = {
            item_data["name"].strip().lower(): InventoryItem.from_dict(item_data)
            for item_data in payload.get("items", [])
        }
        return cls(name=payload["name"], items=items)


def families_from_iterable(payload: Iterable[Dict]) -> Dict[str, InventoryFamily]:
    """Utility helper to convert a list of dicts into keyed families."""
    families: Dict[str, InventoryFamily] = {}
    for family_dict in payload:
        family = InventoryFamily.from_dict(family_dict)
        families[family.name.strip().lower()] = family
    return families
