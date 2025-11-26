from __future__ import annotations

from typing import Dict, List, Optional

from .models import InventoryFamily, InventoryItem
from .store import InventoryStore


class RestaurantInventory:
    """Domain service for working with inventory families + items."""

    def __init__(self, store: InventoryStore) -> None:
        self.store = store
        self.families: Dict[str, InventoryFamily] = store.load()

    def _key(self, name: str) -> str:
        if not name.strip():
            raise ValueError("Name cannot be empty.")
        return name.strip().lower()

    def list_families(self) -> List[InventoryFamily]:
        return sorted(self.families.values(), key=lambda fam: fam.name.lower())

    def get_family(self, family_name: str) -> Optional[InventoryFamily]:
        return self.families.get(self._key(family_name))

    def create_family(self, family_name: str) -> InventoryFamily:
        key = self._key(family_name)
        if key not in self.families:
            self.families[key] = InventoryFamily(name=family_name.strip())
        return self.families[key]

    def rename_family(self, old_name: str, new_name: str) -> InventoryFamily:
        old_key = self._key(old_name)
        new_key = self._key(new_name)
        if old_key not in self.families:
            raise KeyError(f"Family '{old_name}' does not exist.")
        family = self.families.pop(old_key)
        family.name = new_name.strip()
        self.families[new_key] = family
        return family

    def delete_family(self, family_name: str) -> None:
        key = self._key(family_name)
        if key in self.families:
            del self.families[key]

    def add_item(
        self,
        family_name: str,
        *,
        item_name: str,
        unit: str,
        quantity: float,
        unit_cost: Optional[float] = None,
        par_level: Optional[float] = None,
        notes: str = "",
    ) -> InventoryItem:
        family = self.create_family(family_name)
        item = InventoryItem(
            name=item_name.strip(),
            unit=unit.strip(),
            quantity=round(max(quantity, 0.0), 2),
            unit_cost=round(unit_cost, 2) if unit_cost is not None else None,
            par_level=round(par_level, 2) if par_level is not None else None,
            notes=notes.strip(),
        )
        family.add_item(item)
        return item

    def update_item(
        self,
        family_name: str,
        item_name: str,
        **fields,
    ) -> InventoryItem:
        family = self.get_family(family_name)
        if not family:
            raise KeyError(f"Family '{family_name}' does not exist.")
        item = family.get_item(item_name)
        if not item:
            raise KeyError(f"Item '{item_name}' not found in '{family_name}'.")
        item.update(**fields)
        return item

    def adjust_item_quantity(self, family_name: str, item_name: str, delta: float) -> InventoryItem:
        item = self.update_item(family_name, item_name)
        item.adjust_quantity(delta)
        return item

    def remove_item(self, family_name: str, item_name: str) -> None:
        family = self.get_family(family_name)
        if not family:
            raise KeyError(f"Family '{family_name}' does not exist.")
        family.remove_item(item_name)

    def summarize(self) -> Dict[str, Dict]:
        summary = {}
        for family in self.list_families():
            items = family.list_items()
            total_value = sum(
                (item.unit_cost or 0.0) * item.quantity for item in items
            )
            summary[family.name] = {
                "item_count": len(items),
                "total_value": round(total_value, 2),
                "items": [item.to_dict() for item in items],
            }
        return summary

    def save(self) -> None:
        self.store.save(self.families)
