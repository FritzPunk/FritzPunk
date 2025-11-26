# 🍽️ Restaurant Inventory Management System

A modern web application for managing restaurant inventory organized by families (categories).

## Features

- ✨ **Family-Based Organization**: Organize inventory items by categories (Beverages, Produce, Meat & Seafood, etc.)
- 📊 **Real-Time Stats**: Track total items, low stock alerts, and total inventory value
- 🎨 **Modern UI**: Beautiful, responsive design with smooth animations
- 🔍 **Filter & Search**: View items by family or see all inventory at once
- ⚠️ **Low Stock Alerts**: Visual indicators for items running low
- 💾 **Data Persistence**: All data stored in JSON file format
- 📝 **Complete CRUD**: Create, read, update, and delete items and families

## Tech Stack

**Frontend:**
- React 18
- Modern CSS with animations
- Axios for API calls

**Backend:**
- Node.js
- Express
- JSON file-based storage

## Installation

### Prerequisites
- Node.js (v14 or higher)
- npm

### Setup Instructions

1. **Install Backend Dependencies**
```bash
cd restaurant-inventory
npm install
```

2. **Install Frontend Dependencies**
```bash
cd client
npm install
```

3. **Start the Backend Server**

From the `restaurant-inventory` directory:
```bash
npm start
```

The server will start on `http://localhost:5000`

4. **Start the Frontend (in a new terminal)**

From the `restaurant-inventory/client` directory:
```bash
npm start
```

The application will open in your browser at `http://localhost:3000`

## Quick Start

Alternatively, you can install all dependencies at once:

```bash
cd restaurant-inventory
npm run install-all
```

Then run the backend and frontend in separate terminals as described above.

## Usage

### Managing Families

1. Click the **+** button next to "Families" in the sidebar
2. Enter a family name and choose a color
3. Click "Add Family"
4. Use the edit (✏️) or delete (🗑️) icons to manage existing families

### Managing Inventory Items

1. Click **+ Add Item** button
2. Fill in the item details:
   - Name (required)
   - Family (category)
   - Quantity
   - Unit (units, kg, lbs, liters, etc.)
   - Minimum quantity (for low stock alerts)
   - Price per unit
   - Supplier
   - Notes
3. Click "Add Item" to save

### Viewing Inventory

- Click **"All Items"** to see your entire inventory
- Click any **family name** to filter items by that category
- The stats cards show:
  - Total number of items
  - Items with low stock (quantity ≤ minimum quantity)
  - Total inventory value

### Editing & Deleting

- Click **Edit** to modify an item's details
- Click **Delete** to remove an item (confirmation required)
- Use the icons next to family names to edit or delete families

## Data Storage

All data is stored in `/server/data/inventory.json`. The file is created automatically on first run with sample families.

## API Endpoints

### Families
- `GET /api/families` - Get all families
- `POST /api/families` - Create a new family
- `PUT /api/families/:id` - Update a family
- `DELETE /api/families/:id` - Delete a family

### Items
- `GET /api/items` - Get all items (optional `?familyId=` query param)
- `POST /api/items` - Create a new item
- `PUT /api/items/:id` - Update an item
- `DELETE /api/items/:id` - Delete an item

### General
- `GET /api/data` - Get all families and items
- `GET /api/health` - Health check

## Project Structure

```
restaurant-inventory/
├── server/
│   ├── index.js          # Express server & API routes
│   └── data/
│       └── inventory.json # Data storage
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── FamilyList.js
│   │   │   ├── InventoryContent.js
│   │   │   ├── ItemModal.js
│   │   │   └── FamilyModal.js
│   │   ├── App.js
│   │   ├── App.css
│   │   └── index.js
│   └── package.json
├── package.json
└── README.md
```

## Customization

### Adding New Units

Edit the `unit` select options in `client/src/components/ItemModal.js`:

```javascript
<option value="your-unit">Your Unit</option>
```

### Changing Default Families

Edit the `initialData.families` array in `server/index.js`.

### Styling

All styles are in `client/src/App.css`. The color scheme uses a purple gradient, but you can customize it by modifying the CSS variables.

## Future Enhancements

- 🔐 User authentication
- 📱 Mobile app version
- 📈 Analytics and reporting
- 🔔 Email alerts for low stock
- 📦 Purchase order management
- 🗄️ Database integration (PostgreSQL/MongoDB)
- 📊 Export data to CSV/Excel
- 🔍 Advanced search and filtering

## License

MIT

## Support

For issues or questions, please open an issue on the repository.
