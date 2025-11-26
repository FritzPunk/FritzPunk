import React from 'react';

function FamilyList({ families, selectedFamily, onSelectFamily, onAddFamily, onEditFamily, onDeleteFamily }) {
  return (
    <div className="sidebar">
      <h2>
        Families
        <button className="add-family-btn" onClick={onAddFamily} title="Add Family">
          +
        </button>
      </h2>
      <ul className="family-list">
        <li
          className={`family-item ${!selectedFamily ? 'active' : ''}`}
          onClick={() => onSelectFamily(null)}
        >
          <div className="family-info">
            <span className="family-color" style={{ background: '#6b7280' }}></span>
            All Items
          </div>
        </li>
        {families.map(family => (
          <li
            key={family.id}
            className={`family-item ${selectedFamily?.id === family.id ? 'active' : ''}`}
            onClick={() => onSelectFamily(family)}
          >
            <div className="family-info">
              <span className="family-color" style={{ background: family.color }}></span>
              {family.name}
            </div>
            <div className="family-actions">
              <button
                className="icon-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onEditFamily(family);
                }}
                title="Edit"
              >
                ✏️
              </button>
              <button
                className="icon-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteFamily(family.id);
                }}
                title="Delete"
              >
                🗑️
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default FamilyList;
