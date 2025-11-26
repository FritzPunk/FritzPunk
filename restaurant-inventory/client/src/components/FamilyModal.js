import React, { useState, useEffect } from 'react';

const COLORS = [
  '#3B82F6', '#10B981', '#EF4444', '#F59E0B', 
  '#8B5CF6', '#6366F1', '#EC4899', '#14B8A6',
  '#F97316', '#84CC16', '#06B6D4', '#A855F7'
];

function FamilyModal({ family, onSave, onClose }) {
  const [formData, setFormData] = useState({
    name: '',
    color: COLORS[0]
  });

  useEffect(() => {
    if (family) {
      setFormData(family);
    }
  }, [family]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      alert('Please enter a family name');
      return;
    }
    onSave(formData);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>{family ? 'Edit Family' : 'Add New Family'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Family Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g., Beverages, Produce"
              required
            />
          </div>

          <div className="form-group">
            <label>Color</label>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '8px' }}>
              {COLORS.map(color => (
                <div
                  key={color}
                  onClick={() => setFormData(prev => ({ ...prev, color }))}
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '8px',
                    background: color,
                    cursor: 'pointer',
                    border: formData.color === color ? '3px solid #1f2937' : '2px solid #e5e7eb',
                    transition: 'all 0.2s',
                    transform: formData.color === color ? 'scale(1.1)' : 'scale(1)'
                  }}
                />
              ))}
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {family ? 'Update' : 'Add'} Family
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default FamilyModal;
