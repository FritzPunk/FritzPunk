#!/usr/bin/env python3
"""
Simple CLI application for capturing restaurant inventory grouped by families.

Data model
----------
{
  "families": {
     "<family_name>": {
        "description": "Produce, Meat, Dry Storage, ...",
        "storage_area": "Walk-in cooler",
        "items": [
           {
              "name": "Romaine Lettuce",
              "sku": "PROD-001",
              "unit": "case",
              "quantity": 4.0,
              "par_level": 6.0,
              "unit_cost": 18.50,
              "storage_area": "Walk-in cooler",
              "notes": "",
              "last_updated": "2025-11-26T12:00:00"
           }
        ]
     }
  }
}
"""

from __future__ import annotations

import json
from datetime import datetime
from pathlib import Path
from typing import Any, Dict, List, Optional

InventoryData = Dict[str, Any]

DATA_PATH = Path(__file__).with_name("inventory_data.json")


def utc_timestamp() -> str:
    """Return an ISO formatted timestamp (UTC, seconds precision)."""
    return datetime.utcnow().isoformat(timespec="seconds")


def ensure_data_file() -> None:
    """Ensure the directory that stores the JSON file exists."""
    DATA_PATH.parent.mkdir(parents=True, exist_ok=True)


def default_inventory() -> InventoryData:
    return {"families": {}}


def load_inventory() -> InventoryData:
    """Load inventory from disk or return an empty structure."""
    ensure_data_file()
    if not DATA_PATH.exists():
        return default_inventory()

    try:
        return json.loads(DATA_PATH.read_text())
    except json.JSONDecodeError:
        print("Inventory file is corrupted. Starting from a blank slate.")
        backup_path = DATA_PATH.with_suffix(".corrupted.json")
        DATA_PATH.rename(backup_path)
        print(f"A backup was written to {backup_path}")
        return default_inventory()


def save_inventory(data: InventoryData) -> None:
    """Persist inventory to disk."""
    ensure_data_file()
    DATA_PATH.write_text(json.dumps(data, indent=2, sort_keys=True))
    print(f"Saved inventory to {DATA_PATH}")


def prompt_non_empty(prompt_text: str) -> str:
    """Prompt until a non-empty string is provided."""
    while True:
        value = input(prompt_text).strip()
        if value:
            return value
        print("Please enter a value.")


def prompt_float(prompt_text: str, default: Optional[float] = None) -> float:
    """Prompt for a floating point value."""
    while True:
        suffix = f" [{default}]" if default is not None else ""
        raw = input(f"{prompt_text}{suffix}: ").strip()
        if not raw and default is not None:
            return default
        try:
            return float(raw)
        except ValueError:
            print("Please enter a number (decimals are allowed).")


def list_families(data: InventoryData) -> bool:
    families = data.get("families", {})
    if not families:
        print("No ingredient families yet.")
        return False

    print("\nFamilies and item counts")
    print("------------------------")
    for name in sorted(families):
        count = len(families[name].get("items", []))
        print(f"- {name} ({count} item{'s' if count != 1 else ''})")
    print()
    return False


def add_or_update_family(data: InventoryData) -> bool:
    name = prompt_non_empty("Family name: ").title()
    description = input("Description (optional): ").strip()
    storage_area = input("Default storage area: ").strip() or "General"

    families = data.setdefault("families", {})
    is_new = name not in families
    payload = families.get(name, {"items": []})
    payload["description"] = description
    payload["storage_area"] = storage_area
    payload.setdefault("items", [])
    families[name] = payload

    action = "Created" if is_new else "Updated"
    print(f"{action} family '{name}'.")
    return True


def choose_family(families: Dict[str, Any]) -> Optional[str]:
    if not families:
        print("No families defined. Please create one first.")
        return None

    names = sorted(families)
    for idx, name in enumerate(names, start=1):
        print(f"{idx}. {name}")

    while True:
        raw = input("Select a family by number or name (blank to cancel): ").strip()
        if not raw:
            return None

        if raw.isdigit():
            index = int(raw)
            if 1 <= index <= len(names):
                return names[index - 1]
            print("Invalid number.")
            continue

        proper = raw.title()
        if proper in families:
            return proper
        if raw in families:
            return raw
        print("Family not found. Please try again.")


def add_inventory_item(data: InventoryData) -> bool:
    families = data.setdefault("families", {})
    if not families:
        print("You need to create a family before adding items.")
        if not add_or_update_family(data):
            return False
        families = data["families"]

    family_name = choose_family(families)
    if not family_name:
        return False

    family = families[family_name]
    print(f"Adding item to {family_name}")

    name = prompt_non_empty("Item name: ")
    sku = input("SKU / internal code (optional): ").strip()
    unit = prompt_non_empty("Unit (case, lb, oz, each, etc.): ")
    quantity = prompt_float("Quantity on hand", default=0.0)
    par_level = prompt_float("Par level", default=0.0)
    unit_cost = prompt_float("Unit cost", default=0.0)
    storage_area = input("Storage area (blank for family default): ").strip() or family.get(
        "storage_area", "General"
    )
    notes = input("Notes (optional): ").strip()

    item = {
        "name": name,
        "sku": sku,
        "unit": unit,
        "quantity": quantity,
        "par_level": par_level,
        "unit_cost": unit_cost,
        "storage_area": storage_area,
        "notes": notes,
        "last_updated": utc_timestamp(),
    }

    family.setdefault("items", []).append(item)
    print(f"Added '{name}' to {family_name}.")
    return True


def view_family_details(data: InventoryData) -> bool:
    families = data.get("families", {})
    family_name = choose_family(families)
    if not family_name:
        return False

    family = families[family_name]
    items: List[Dict[str, Any]] = family.get("items", [])
    print(f"\n{family_name}")
    if family.get("description"):
        print(family["description"])
    print(f"Default storage: {family.get('storage_area', 'General')}")
    print("-" * 50)

    if not items:
        print("No items recorded for this family.")
        print()
        return False

    header = f"{'Item':20} {'Qty':>8} {'Unit':>6} {'Par':>8} {'Cost':>8} {'Storage':>12}"
    print(header)
    print("-" * len(header))
    for item in items:
        print(
            f"{item['name'][:20]:20} "
            f"{item['quantity']:>8.2f} "
            f"{item['unit'][:6]:>6} "
            f"{item['par_level']:>8.2f} "
            f"{item['unit_cost']:>8.2f} "
            f"{item['storage_area'][:12]:>12}"
        )
    print()
    return False


def choose_item(family: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    items = family.get("items", [])
    if not items:
        print("No items found in this family.")
        return None

    for idx, item in enumerate(items, start=1):
        print(f"{idx}. {item['name']} (qty {item['quantity']} {item['unit']})")

    while True:
        raw = input("Select item (blank to cancel): ").strip()
        if not raw:
            return None
        if raw.isdigit():
            index = int(raw)
            if 1 <= index <= len(items):
                return items[index - 1]
            print("Invalid number.")
            continue

        matches = [item for item in items if item["name"].lower() == raw.lower()]
        if matches:
            return matches[0]
        print("Item not found. Please try again.")


def adjust_item_quantity(data: InventoryData) -> bool:
    families = data.get("families", {})
    family_name = choose_family(families)
    if not family_name:
        return False

    family = families[family_name]
    item = choose_item(family)
    if not item:
        return False

    current = item["quantity"]
    new_quantity = prompt_float("New quantity", default=current)
    item["quantity"] = new_quantity
    item["last_updated"] = utc_timestamp()
    print(f"Updated '{item['name']}' quantity to {new_quantity}.")
    return True


def remove_item(data: InventoryData) -> bool:
    families = data.get("families", {})
    family_name = choose_family(families)
    if not family_name:
        return False

    family = families[family_name]
    item = choose_item(family)
    if not item:
        return False

    family["items"].remove(item)
    print(f"Removed '{item['name']}' from {family_name}.")
    return True


def main() -> None:
    data = load_inventory()
    menu = {
        "1": ("List families", list_families),
        "2": ("View family details", view_family_details),
        "3": ("Add or update family", add_or_update_family),
        "4": ("Add inventory item", add_inventory_item),
        "5": ("Adjust item quantity", adjust_item_quantity),
        "6": ("Remove item", remove_item),
    }

    while True:
        print("\nRestaurant Inventory Manager")
        print("============================")
        for key in sorted(menu):
            print(f"{key}. {menu[key][0]}")
        print("0. Save & exit")

        choice = input("Choose an option: ").strip()
        if choice == "0":
            save_inventory(data)
            print("Goodbye!")
            break

        action = menu.get(choice)
        if not action:
            print("Invalid choice, please try again.")
            continue

        should_save = action[1](data)
        if should_save:
            save_inventory(data)


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\nExiting without saving. Goodbye!")
