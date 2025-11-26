# 🍽️ Restaurant Inventory Manager

A beautiful, modern web application for managing restaurant inventory organized by families (categories). Track your produce, dairy, meats, beverages, and more with ease.

## Features

### 📦 Family-Based Organization
- Create custom inventory families (categories) like Produce, Dairy, Meats, Beverages, etc.
- Each family has a customizable emoji icon for easy identification
- Quick navigation between families via the sidebar

### 📋 Comprehensive Item Tracking
- **Item Name**: What the item is
- **Quantity**: Current stock level
- **Unit**: Measurement unit (kg, lb, L, units, boxes, etc.)
- **Minimum Stock**: Alert threshold for low stock
- **Cost per Unit**: Track pricing for cost management
- **Supplier**: Optional supplier information
- **Notes**: Additional notes for each item

### 🔍 Search & Filter
- Real-time search across item names, suppliers, and notes
- Filter by stock status:
  - **All**: View all items
  - **Low Stock**: Items at or below minimum stock level
  - **Out of Stock**: Items with zero quantity

### 📊 Dashboard Statistics
- Total number of families
- Total number of items across all families
- Count of items with low/out of stock status

### 💾 Persistent Storage
- All data automatically saved to browser's local storage
- Data persists across browser sessions
- No server required

## Getting Started

### Option 1: Open Directly
Simply open the `index.html` file in your web browser.

### Option 2: Use a Local Server
For the best experience, serve the files using a local server:

```bash
# Using Python 3
cd restaurant-inventory
python -m http.server 8000

# Then open http://localhost:8000 in your browser
```

## Usage Guide

### Creating a Family
1. Click the **+** button in the sidebar or "Create Your First Family" button
2. Enter a name for the family (e.g., "Produce", "Dairy")
3. Select an emoji icon
4. Click "Save Family"

### Adding Items
1. Select a family from the sidebar
2. Click "Add Item" button
3. Fill in the item details:
   - **Name** (required): e.g., "Tomatoes"
   - **Quantity** (required): e.g., "25"
   - **Unit** (required): Select from dropdown
   - **Minimum Stock**: Set alert threshold
   - **Cost per Unit**: Price tracking
   - **Supplier**: Who you buy from
   - **Notes**: Any additional info
4. Click "Save Item"

### Managing Items
- **Edit**: Click the pencil icon on any item row
- **Delete**: Click the trash icon on any item row
- **Search**: Use the search box to find items
- **Filter**: Use filter buttons to view by stock status

### Managing Families
- **Edit**: Click the pencil icon next to the family name
- **Delete**: Click the trash icon next to the family name

## Stock Status Indicators

| Status | Meaning |
|--------|---------|
| 🟢 In Stock | Quantity is above minimum stock level |
| 🟡 Low Stock | Quantity is at or below minimum stock level |
| 🔴 Out of Stock | Quantity is zero |

## Keyboard Shortcuts

- **Escape**: Close any open modal

## Browser Support

Works in all modern browsers:
- Chrome (recommended)
- Firefox
- Safari
- Edge

## Technical Details

- **Frontend**: Vanilla HTML, CSS, JavaScript
- **Storage**: Browser LocalStorage
- **Fonts**: Playfair Display, Source Sans 3 (Google Fonts)
- **No dependencies**: No build tools or npm packages required

## File Structure

```
restaurant-inventory/
├── index.html    # Main HTML structure
├── styles.css    # Styling and theme
├── app.js        # Application logic
└── README.md     # This file
```

## License

Free to use for personal and commercial projects.

---

Made with ❤️ for restaurant owners and kitchen managers
