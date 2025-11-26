from __future__ import annotations

import argparse
from pathlib import Path
from typing import Callable, Dict

from .service import RestaurantInventory
from .store import InventoryStore


class InventoryCLI:
    """Simple terminal UI for recording restaurant inventory by family."""

    def __init__(self, inventory: RestaurantInventory) -> None:
        self.inventory = inventory
        self._actions: Dict[str, Callable[[], None]] = {
            "1": self.show_summary,
            "2": self.add_or_rename_family,
            "3": self.add_item,
            "4": self.update_item,
            "5": self.remove_item,
            "6": self.save,
            "0": self.exit,
        }
        self._running = True

    def run(self) -> None:
        while self._running:
            self._print_menu()
            choice = input("Select an option: ").strip()
            action = self._actions.get(choice)
            if action:
                try:
                    action()
                except Exception as exc:  # noqa: BLE001 - surface to user
                    print(f"Error: {exc}")
            else:
                print("Invalid option. Please try again.")

    def _print_menu(self) -> None:
        print("\n--- Restaurant Inventory ---")
        print("[1] Show families + totals")
        print("[2] Add or rename a family")
        print("[3] Add an inventory item")
        print("[4] Update an item's quantity/details")
        print("[5] Remove an item")
        print("[6] Save inventory to disk")
        print("[0] Save & exit")

    def show_summary(self) -> None:
        summary = self.inventory.summarize()
        if not summary:
            print("No families recorded yet.")
            return
        for family_name, data in summary.items():
            print(f"\n{family_name} ({data['item_count']} items, value ${data['total_value']:.2f})")
            for item in data["items"]:
                qty = item['quantity']
                unit = item['unit']
                notes = f" | Notes: {item['notes']}" if item['notes'] else ""
                cost = f" @ ${item['unit_cost']}/unit" if item['unit_cost'] is not None else ""
                par = f" | Par: {item['par_level']}" if item['par_level'] is not None else ""
                print(f" - {item['name']}: {qty} {unit}{cost}{par}{notes}")

    def add_or_rename_family(self) -> None:
        choice = input("Type 'add' to create or 'rename' to rename: ").strip().lower()
        if choice == "rename":
            old_name = self._require("Current family name: ")
            new_name = self._require("New family name: ")
            family = self.inventory.rename_family(old_name, new_name)
            print(f"Family renamed to '{family.name}'.")
        else:
            family_name = self._require("Family name to add: ")
            family = self.inventory.create_family(family_name)
            print(f"Family '{family.name}' ready for items.")

    def add_item(self) -> None:
        family = self._require("Family name: ")
        item_name = self._require("Item name: ")
        unit = self._require("Unit (kg, lb, case, etc.): ")
        quantity = self._require_float("Quantity: ")
        unit_cost = self._optional_float("Unit cost (optional): ")
        par_level = self._optional_float("Par level (optional): ")
        notes = input("Notes (optional): ").strip()

        item = self.inventory.add_item(
            family,
            item_name=item_name,
            unit=unit,
            quantity=quantity,
            unit_cost=unit_cost,
            par_level=par_level,
            notes=notes,
        )
        print(f"Added {item.name} under {family}.")

    def update_item(self) -> None:
        family = self._require("Family name: ")
        item_name = self._require("Item name: ")
        quantity = self._optional_float("New quantity (blank to skip): ")
        unit_cost = self._optional_float("New unit cost (blank to skip): ")
        par_level = self._optional_float("New par level (blank to skip): ")
        unit = input("New unit (blank to keep): ").strip() or None
        notes = input("New notes (blank to keep): ").strip() or None

        fields = {
            "quantity": quantity,
            "unit_cost": unit_cost,
            "par_level": par_level,
            "unit": unit,
            "notes": notes,
        }
        filtered = {key: value for key, value in fields.items() if value is not None}
        if not filtered:
            print("No updates supplied.")
            return
        item = self.inventory.update_item(family, item_name, **filtered)
        print(f"Updated {item.name}.")

    def remove_item(self) -> None:
        family = self._require("Family name: ")
        item_name = self._require("Item to remove: ")
        self.inventory.remove_item(family, item_name)
        print(f"Removed {item_name} from {family}.")

    def save(self) -> None:
        self.inventory.save()
        print("Inventory saved.")

    def exit(self) -> None:
        self.save()
        self._running = False

    def _require(self, prompt: str) -> str:
        value = input(prompt).strip()
        if not value:
            raise ValueError("Value cannot be blank.")
        return value

    def _require_float(self, prompt: str) -> float:
        value = self._require(prompt)
        return float(value)

    def _optional_float(self, prompt: str):
        value = input(prompt).strip()
        return float(value) if value else None


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Restaurant inventory CLI grouped by family.")
    parser.add_argument(
        "--data-file",
        type=Path,
        default=Path(__file__).with_name("inventory_data.json"),
        help="Path to the JSON file used to store inventory data.",
    )
    return parser


def main() -> None:
    parser = build_parser()
    args = parser.parse_args()

    store = InventoryStore(args.data_file)
    inventory = RestaurantInventory(store)
    cli = InventoryCLI(inventory)
    cli.run()


if __name__ == "__main__":
    main()
