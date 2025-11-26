# FritzPunk

## Restaurant Inventory Manager

This repo now includes a tiny Python CLI that lets you collect restaurant
inventory data grouped by ingredient families (Produce, Dry Storage, Meat, etc).
Entries are saved to `restaurant_inventory/inventory_data.json` so you can keep
recorded quantities over time.

### Prerequisites

- Python 3.10+ (comes preinstalled on most Linux distributions)

### Run the app

```bash
python restaurant_inventory/inventory_app.py
```

Use the menu to:

- Define or update ingredient families with descriptions and storage areas
- Add items to a family along with quantity, par level, and unit cost
- Review everything that belongs to a family
- Adjust counts or remove items as inventory changes

The app auto-saves after any change and writes the data file next to the script.