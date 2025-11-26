import React from 'react';

function InventoryContent({ items, selectedFamily, families, onAddItem, onEditItem, onDeleteItem }) {
  const getFamilyName = (familyId) => {
    const family = families.find(f => f.id === familyId);
    return family ? family.name : 'Unknown';
  };

  const getFamilyColor = (familyId) => {
    const family = families.find(f => f.id === familyId);
    return family ? family.color : '#6b7280';
  };

  const lowStockItems = items.filter(item => item.quantity <= item.minQuantity).length;
  const totalValue = items.reduce((sum, item) => sum + (item.quantity * item.price), 0);

  return (
    <div className="content">
      <div className="content-header">
        <h2>{selectedFamily ? selectedFamily.name : 'All Inventory'}</h2>
        <button className="add-item-btn" onClick={onAddItem}>
          + Add Item
        </button>
      </div>

      <div className="stats">
        <div className="stat-card">
          <h3>Total Items</h3>
          <p>{items.length}</p>
        </div>
        <div className="stat-card" style={{ background: lowStockItems > 0 ? 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)' : undefined }}>
          <h3>Low Stock</h3>
          <p>{lowStockItems}</p>
        </div>
        <div className="stat-card">
          <h3>Total Value</h3>
          <p>${totalValue.toFixed(2)}</p>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="empty-state">
          <h3>No items yet</h3>
          <p>Start by adding your first inventory item</p>
          <button className="btn-primary" onClick={onAddItem}>
            Add Your First Item
          </button>
        </div>
      ) : (
        <table className="items-table">
          <thead>
            <tr>
              <th>Name</th>
              {!selectedFamily && <th>Family</th>}
              <th>Quantity</th>
              <th>Unit</th>
              <th>Min. Qty</th>
              <th>Price</th>
              <th>Status</th>
              <th>Supplier</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map(item => (
              <tr key={item.id}>
                <td><strong>{item.name}</strong></td>
                {!selectedFamily && (
                  <td>
                    <span 
                      className="family-color" 
                      style={{ 
                        background: getFamilyColor(item.familyId),
                        marginRight: '8px'
                      }}
                    ></span>
                    {getFamilyName(item.familyId)}
                  </td>
                )}
                <td className={item.quantity <= item.minQuantity ? 'low-stock' : ''}>
                  {item.quantity}
                </td>
                <td>{item.unit}</td>
                <td>{item.minQuantity}</td>
                <td>${item.price.toFixed(2)}</td>
                <td>
                  <span className={`status-badge ${item.quantity <= item.minQuantity ? 'low' : 'ok'}`}>
                    {item.quantity <= item.minQuantity ? 'Low Stock' : 'In Stock'}
                  </span>
                </td>
                <td>{item.supplier || '-'}</td>
                <td>
                  <div className="action-buttons">
                    <button className="btn-edit" onClick={() => onEditItem(item)}>
                      Edit
                    </button>
                    <button className="btn-delete" onClick={() => onDeleteItem(item.id)}>
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default InventoryContent;
