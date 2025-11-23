import React from 'react';
import ImportExport from './ImportExport';

const Header = ({ 
  searchQuery, 
  onSearchChange, 
  categoryFilter, 
  onCategoryChange, 
  categories,
  onAddProduct,
  onImport,
  onExport,
  productsCount
}) => {
  return (
    <div className="header-container">
      <div className="header-title">
        <h1>📦 Product Inventory Management</h1>
        <p className="product-count">{productsCount} products in inventory</p>
      </div>
      
      <div className="header-controls">
        {/* Left side - Search and Filter */}
        <div className="left-controls">
          {/* Search Bar */}
          <div className="search-container">
            <input
              type="text"
              placeholder="🔍 Search products..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="search-input"
            />
          </div>

          {/* Category Filter */}
          <div className="filter-container">
            <select
              value={categoryFilter}
              onChange={(e) => onCategoryChange(e.target.value)}
              className="category-filter"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Add New Product Button */}
          <button 
            className="btn btn-success"
            onClick={onAddProduct}
          >
            ➕ Add Product
          </button>
        </div>

        {/* Right side - Import/Export */}
        <ImportExport 
          onImport={onImport}
          onExport={onExport}
        />
      </div>
    </div>
  );
};

export default Header;