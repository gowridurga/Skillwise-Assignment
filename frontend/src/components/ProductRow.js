import React, { useState } from 'react';

const ProductRow = ({ product, onUpdate, onDelete, onViewHistory }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({ ...product });

  const handleEdit = () => {
    setIsEditing(true);
    setEditData({ ...product });
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditData({ ...product });
  };

  const handleSave = async () => {
    await onUpdate(product.id, editData);
    setIsEditing(false);
  };

  const handleChange = (field, value) => {
    setEditData({
      ...editData,
      [field]: value,
    });
  };

  const getStatusClass = (stock) => {
    return stock > 0 ? 'status-in-stock' : 'status-out-of-stock';
  };

  const getStatusText = (stock) => {
    return stock > 0 ? 'In Stock' : 'Out of Stock';
  };

  if (isEditing) {
    return (
      <tr className="editing-row">
        <td className="product-image">{product.image}</td>
        <td>
          <input
            type="text"
            value={editData.name}
            onChange={(e) => handleChange('name', e.target.value)}
            className="edit-input"
            placeholder="Product name"
          />
        </td>
        <td>
          <input
            type="text"
            value={editData.unit}
            onChange={(e) => handleChange('unit', e.target.value)}
            className="edit-input"
            placeholder="Unit"
          />
        </td>
        <td>
          <input
            type="text"
            value={editData.category}
            onChange={(e) => handleChange('category', e.target.value)}
            className="edit-input"
            placeholder="Category"
          />
        </td>
        <td>
          <input
            type="text"
            value={editData.brand}
            onChange={(e) => handleChange('brand', e.target.value)}
            className="edit-input"
            placeholder="Brand"
          />
        </td>
        <td>
          <input
            type="number"
            value={editData.stock}
            onChange={(e) => handleChange('stock', parseInt(e.target.value) || 0)}
            className="edit-input edit-input-number"
            min="0"
          />
        </td>
        <td>
          <span className={`status-badge ${getStatusClass(editData.stock)}`}>
            {getStatusText(editData.stock)}
          </span>
        </td>
        <td>
          <div className="action-buttons">
            <button 
              className="btn btn-sm btn-success"
              onClick={handleSave}
              title="Save changes"
            >
              ✓ Save
            </button>
            <button 
              className="btn btn-sm btn-danger"
              onClick={handleCancel}
              title="Cancel editing"
            >
              ✕ Cancel
            </button>
          </div>
        </td>
      </tr>
    );
  }

  return (
    <tr className="product-row">
      <td className="product-image">{product.image}</td>
      <td className="product-name">{product.name}</td>
      <td>{product.unit}</td>
      <td>{product.category}</td>
      <td>{product.brand}</td>
      <td className="product-stock">{product.stock}</td>
      <td>
        <span className={`status-badge ${getStatusClass(product.stock)}`}>
          {product.status}
        </span>
      </td>
      <td>
        <div className="action-buttons">
          <button 
            className="btn btn-sm btn-primary"
            onClick={handleEdit}
            title="Edit product"
          >
            ✏️ Edit
          </button>
          <button 
            className="btn btn-sm btn-warning"
            onClick={() => onViewHistory(product)}
            title="View history"
          >
            📊 History
          </button>
          <button 
            className="btn btn-sm btn-danger"
            onClick={() => onDelete(product.id)}
            title="Delete product"
          >
            🗑️ Delete
          </button>
        </div>
      </td>
    </tr>
  );
};

export default ProductRow;