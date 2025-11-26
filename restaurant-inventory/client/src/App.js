import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';
import FamilyList from './components/FamilyList';
import InventoryContent from './components/InventoryContent';
import ItemModal from './components/ItemModal';
import FamilyModal from './components/FamilyModal';

const API_URL = '/api';

function App() {
  const [families, setFamilies] = useState([]);
  const [items, setItems] = useState([]);
  const [selectedFamily, setSelectedFamily] = useState(null);
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [isFamilyModalOpen, setIsFamilyModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [editingFamily, setEditingFamily] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/data`);
      setFamilies(response.data.families);
      setItems(response.data.items);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoading(false);
    }
  };

  const handleAddItem = () => {
    setEditingItem(null);
    setIsItemModalOpen(true);
  };

  const handleEditItem = (item) => {
    setEditingItem(item);
    setIsItemModalOpen(true);
  };

  const handleDeleteItem = async (itemId) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        await axios.delete(`${API_URL}/items/${itemId}`);
        setItems(items.filter(item => item.id !== itemId));
      } catch (error) {
        console.error('Error deleting item:', error);
        alert('Failed to delete item');
      }
    }
  };

  const handleSaveItem = async (itemData) => {
    try {
      if (editingItem) {
        const response = await axios.put(`${API_URL}/items/${editingItem.id}`, itemData);
        setItems(items.map(item => item.id === editingItem.id ? response.data : item));
      } else {
        const response = await axios.post(`${API_URL}/items`, itemData);
        setItems([...items, response.data]);
      }
      setIsItemModalOpen(false);
      setEditingItem(null);
    } catch (error) {
      console.error('Error saving item:', error);
      alert('Failed to save item');
    }
  };

  const handleAddFamily = () => {
    setEditingFamily(null);
    setIsFamilyModalOpen(true);
  };

  const handleEditFamily = (family) => {
    setEditingFamily(family);
    setIsFamilyModalOpen(true);
  };

  const handleDeleteFamily = async (familyId) => {
    if (window.confirm('Are you sure? This will delete all items in this family.')) {
      try {
        await axios.delete(`${API_URL}/families/${familyId}`);
        setFamilies(families.filter(f => f.id !== familyId));
        setItems(items.filter(item => item.familyId !== familyId));
        if (selectedFamily && selectedFamily.id === familyId) {
          setSelectedFamily(null);
        }
      } catch (error) {
        console.error('Error deleting family:', error);
        alert('Failed to delete family');
      }
    }
  };

  const handleSaveFamily = async (familyData) => {
    try {
      if (editingFamily) {
        const response = await axios.put(`${API_URL}/families/${editingFamily.id}`, familyData);
        setFamilies(families.map(f => f.id === editingFamily.id ? response.data : f));
      } else {
        const response = await axios.post(`${API_URL}/families`, familyData);
        setFamilies([...families, response.data]);
      }
      setIsFamilyModalOpen(false);
      setEditingFamily(null);
    } catch (error) {
      console.error('Error saving family:', error);
      alert('Failed to save family');
    }
  };

  const filteredItems = selectedFamily
    ? items.filter(item => item.familyId === selectedFamily.id)
    : items;

  if (loading) {
    return (
      <div className="app">
        <div className="container">
          <div className="app-header">
            <h1>Loading...</h1>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <div className="container">
        <div className="app-header">
          <h1>🍽️ Restaurant Inventory Management</h1>
          <p>Organize your inventory by families and track stock levels</p>
        </div>

        <div className="main-content">
          <FamilyList
            families={families}
            selectedFamily={selectedFamily}
            onSelectFamily={setSelectedFamily}
            onAddFamily={handleAddFamily}
            onEditFamily={handleEditFamily}
            onDeleteFamily={handleDeleteFamily}
          />

          <InventoryContent
            items={filteredItems}
            selectedFamily={selectedFamily}
            families={families}
            onAddItem={handleAddItem}
            onEditItem={handleEditItem}
            onDeleteItem={handleDeleteItem}
          />
        </div>

        {isItemModalOpen && (
          <ItemModal
            item={editingItem}
            families={families}
            selectedFamily={selectedFamily}
            onSave={handleSaveItem}
            onClose={() => {
              setIsItemModalOpen(false);
              setEditingItem(null);
            }}
          />
        )}

        {isFamilyModalOpen && (
          <FamilyModal
            family={editingFamily}
            onSave={handleSaveFamily}
            onClose={() => {
              setIsFamilyModalOpen(false);
              setEditingFamily(null);
            }}
          />
        )}
      </div>
    </div>
  );
}

export default App;
