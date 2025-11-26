# FritzPunk

## Restaurant Inventory CLI

A lightweight Python CLI to capture a restaurant's inventory, grouped by
ingredient families (produce, proteins, dry goods, etc.). Each family can
track any number of items along with quantity on hand, units, unit cost,
par level, and notes.

### Key Capabilities
- Unlimited inventory families with case-insensitive lookups.
- Item level details with optional cost + par tracking.
- Automatic JSON persistence with timestamp history.
- Text-based menu for adding, updating, and removing items.

### Usage
```
python -m restaurant_inventory.cli --data-file data/inventory.json
```
If `--data-file` is omitted the app stores data next to the package inside
`restaurant_inventory/inventory_data.json`.

### Testing
```
pytest
```