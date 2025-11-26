const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const DATA_FILE = path.join(__dirname, 'data', 'inventory.json');

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Ensure data directory exists
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Initialize data file if it doesn't exist
if (!fs.existsSync(DATA_FILE)) {
  const initialData = {
    families: [
      { id: 1, name: 'Beverages', color: '#3B82F6' },
      { id: 2, name: 'Produce', color: '#10B981' },
      { id: 3, name: 'Meat & Seafood', color: '#EF4444' },
      { id: 4, name: 'Dairy', color: '#F59E0B' },
      { id: 5, name: 'Bakery', color: '#8B5CF6' },
      { id: 6, name: 'Dry Goods', color: '#6366F1' }
    ],
    items: []
  };
  fs.writeFileSync(DATA_FILE, JSON.stringify(initialData, null, 2));
}

// Helper functions
const readData = () => {
  const data = fs.readFileSync(DATA_FILE, 'utf8');
  return JSON.parse(data);
};

const writeData = (data) => {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
};

// Routes

// Get all data
app.get('/api/data', (req, res) => {
  try {
    const data = readData();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to read data' });
  }
});

// Get all families
app.get('/api/families', (req, res) => {
  try {
    const data = readData();
    res.json(data.families);
  } catch (error) {
    res.status(500).json({ error: 'Failed to read families' });
  }
});

// Add a new family
app.post('/api/families', (req, res) => {
  try {
    const data = readData();
    const newFamily = {
      id: Date.now(),
      name: req.body.name,
      color: req.body.color || '#6B7280'
    };
    data.families.push(newFamily);
    writeData(data);
    res.status(201).json(newFamily);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create family' });
  }
});

// Update a family
app.put('/api/families/:id', (req, res) => {
  try {
    const data = readData();
    const familyId = parseInt(req.params.id);
    const familyIndex = data.families.findIndex(f => f.id === familyId);
    
    if (familyIndex === -1) {
      return res.status(404).json({ error: 'Family not found' });
    }
    
    data.families[familyIndex] = {
      ...data.families[familyIndex],
      ...req.body,
      id: familyId
    };
    
    writeData(data);
    res.json(data.families[familyIndex]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update family' });
  }
});

// Delete a family
app.delete('/api/families/:id', (req, res) => {
  try {
    const data = readData();
    const familyId = parseInt(req.params.id);
    data.families = data.families.filter(f => f.id !== familyId);
    // Also remove items from this family
    data.items = data.items.filter(item => item.familyId !== familyId);
    writeData(data);
    res.json({ message: 'Family deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete family' });
  }
});

// Get all items
app.get('/api/items', (req, res) => {
  try {
    const data = readData();
    const { familyId } = req.query;
    
    let items = data.items;
    if (familyId) {
      items = items.filter(item => item.familyId === parseInt(familyId));
    }
    
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: 'Failed to read items' });
  }
});

// Add a new item
app.post('/api/items', (req, res) => {
  try {
    const data = readData();
    const newItem = {
      id: Date.now(),
      name: req.body.name,
      familyId: req.body.familyId,
      quantity: req.body.quantity || 0,
      unit: req.body.unit || 'units',
      minQuantity: req.body.minQuantity || 0,
      price: req.body.price || 0,
      supplier: req.body.supplier || '',
      notes: req.body.notes || '',
      lastUpdated: new Date().toISOString()
    };
    data.items.push(newItem);
    writeData(data);
    res.status(201).json(newItem);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create item' });
  }
});

// Update an item
app.put('/api/items/:id', (req, res) => {
  try {
    const data = readData();
    const itemId = parseInt(req.params.id);
    const itemIndex = data.items.findIndex(item => item.id === itemId);
    
    if (itemIndex === -1) {
      return res.status(404).json({ error: 'Item not found' });
    }
    
    data.items[itemIndex] = {
      ...data.items[itemIndex],
      ...req.body,
      id: itemId,
      lastUpdated: new Date().toISOString()
    };
    
    writeData(data);
    res.json(data.items[itemIndex]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update item' });
  }
});

// Delete an item
app.delete('/api/items/:id', (req, res) => {
  try {
    const data = readData();
    const itemId = parseInt(req.params.id);
    data.items = data.items.filter(item => item.id !== itemId);
    writeData(data);
    res.json({ message: 'Item deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete item' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
