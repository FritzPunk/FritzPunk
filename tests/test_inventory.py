from pathlib import Path

from restaurant_inventory.service import RestaurantInventory
from restaurant_inventory.store import InventoryStore


def make_inventory(tmp_path: Path) -> RestaurantInventory:
    store = InventoryStore(tmp_path / "inventory.json")
    return RestaurantInventory(store)


def test_add_family_and_item(tmp_path):
    inventory = make_inventory(tmp_path)

    inventory.add_item(
        "Produce",
        item_name="Tomatoes",
        unit="kg",
        quantity=12.5,
        unit_cost=2.5,
        par_level=10,
        notes="Roma",
    )
    inventory.save()

    saved = make_inventory(tmp_path)
    family = saved.get_family("produce")
    assert family is not None

    item = family.get_item("tomatoes")
    assert item is not None
    assert item.quantity == 12.5
    assert item.unit_cost == 2.5


def test_update_and_summary(tmp_path):
    inventory = make_inventory(tmp_path)
    inventory.add_item("Dairy", item_name="Butter", unit="lb", quantity=5, unit_cost=4.2)
    inventory.add_item("Dairy", item_name="Milk", unit="gal", quantity=3, unit_cost=3.1)

    inventory.update_item("Dairy", "Butter", quantity=6, notes="Salted")
    summary = inventory.summarize()

    assert summary["Dairy"]["item_count"] == 2
    assert summary["Dairy"]["total_value"] == round(6 * 4.2 + 3 * 3.1, 2)


def test_rename_family(tmp_path):
    inventory = make_inventory(tmp_path)
    inventory.add_item("Dry Goods", item_name="Flour", unit="kg", quantity=20)

    inventory.rename_family("Dry Goods", "Baking")
    assert inventory.get_family("baking") is not None
    assert inventory.get_family("dry goods") is None
