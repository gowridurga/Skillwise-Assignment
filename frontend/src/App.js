import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import ProductTable from './components/ProductTable';
import HistorySidebar from './components/HistorySidebar';
import EditModal from './components/EditModal';
import {
  getProducts,
  searchProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  importCSV,
  exportCSV,
} from './api';
import './styles.css';

function App() {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [categories, setCategories] = useState(['All']);
  const [loading, setLoading] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showHistory, setShowHistory] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [notification, setNotification] = useState({ show: false, message: '', type: '' });

  const showNotification = useCallback((message, type = 'success') => {
    setNotification({ show: true, message, type });
    setTimeout(() => {
      setNotification({ show: false, message: '', type: '' });
    }, 3000);
  }, []);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getProducts();
      const productList = response.data.products || response.data;
      setProducts(productList);
      setFilteredProducts(productList);
    } catch (error) {
      console.error('Error loading products:', error);
      showNotification('Failed to load products', 'error');
    } finally {
      setLoading(false);
    }
  }, [showNotification]);

  // Load products on mount
  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  // Update categories when products change
  useEffect(() => {
    const uniqueCategories = ['All', ...new Set(products.map((p) => p.category))];
    setCategories(uniqueCategories);
  }, [products]);

  // Filter products based on search and category
  useEffect(() => {
    const filterProducts = async () => {
      if (!searchQuery && categoryFilter === 'All') {
        setFilteredProducts(products);
        return;
      }

      try {
        if (searchQuery) {
          const response = await searchProducts(searchQuery, categoryFilter);
          setFilteredProducts(response.data);
        } else {
          const filtered = products.filter((p) =>
            categoryFilter === 'All' ? true : p.category === categoryFilter
          );
          setFilteredProducts(filtered);
        }
      } catch (error) {
        console.error('Error filtering products:', error);
        const filtered = products.filter((p) => {
          const matchesSearch = searchQuery
            ? p.name.toLowerCase().includes(searchQuery.toLowerCase())
            : true;
          const matchesCategory =
            categoryFilter === 'All' ? true : p.category === categoryFilter;
          return matchesSearch && matchesCategory;
        });
        setFilteredProducts(filtered);
      }
    };

    filterProducts();
  }, [searchQuery, categoryFilter, products]);

  const handleUpdate = async (id, data) => {
    try {
      await updateProduct(id, data);
      await loadProducts();
      showNotification('Product updated successfully', 'success');
    } catch (error) {
      console.error('Error updating product:', error);
      showNotification(
        error.response?.data?.error || 'Failed to update product',
        'error'
      );
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) {
      return;
    }

    try {
      await deleteProduct(id);
      await loadProducts();
      showNotification('Product deleted successfully', 'success');
    } catch (error) {
      console.error('Error deleting product:', error);
      showNotification('Failed to delete product', 'error');
    }
  };

  const handleViewHistory = (product) => {
    setSelectedProduct(product);
    setShowHistory(true);
  };

  const handleAddProduct = () => {
    setEditingProduct({});
  };

  const handleSaveModal = async (data) => {
    try {
      if (editingProduct.id) {
        await updateProduct(editingProduct.id, data);
        showNotification('Product updated successfully', 'success');
      } else {
        await createProduct(data);
        showNotification('Product created successfully', 'success');
      }
      setEditingProduct(null);
      await loadProducts();
    } catch (error) {
      console.error('Error saving product:', error);
      showNotification(
        error.response?.data?.error || 'Failed to save product',
        'error'
      );
    }
  };

  const handleImport = async (file) => {
    setLoading(true);
    try {
      const response = await importCSV(file);
      const { added, skipped } = response.data;
      
      let message = `Import complete! ${added} products added`;
      if (skipped > 0) {
        message += `, ${skipped} skipped`;
      }
      
      showNotification(message, 'success');
      await loadProducts();
    } catch (error) {
      console.error('Error importing CSV:', error);
      showNotification(
        error.response?.data?.error || 'Failed to import CSV',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const response = await exportCSV();
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      
      const timestamp = new Date().toISOString().split('T')[0];
      link.setAttribute('download', `products_export_${timestamp}.csv`);
      
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      showNotification('Products exported successfully', 'success');
    } catch (error) {
      console.error('Error exporting CSV:', error);
      showNotification('Failed to export CSV', 'error');
    }
  };

  return (
    <div className="app">
      {notification.show && (
        <div className={`notification notification-${notification.type}`}>
          {notification.message}
        </div>
      )}

      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        categoryFilter={categoryFilter}
        onCategoryChange={setCategoryFilter}
        categories={categories}
        onAddProduct={handleAddProduct}
        onImport={handleImport}
        onExport={handleExport}
        productsCount={products.length}
      />

      <ProductTable
        products={filteredProducts}
        onUpdate={handleUpdate}
        onDelete={handleDelete}
        onViewHistory={handleViewHistory}
        loading={loading}
      />

      {!loading && (
        <div className="results-summary">
          Showing {filteredProducts.length} of {products.length} products
        </div>
      )}

      {showHistory && (
        <HistorySidebar
          product={selectedProduct}
          onClose={() => setShowHistory(false)}
        />
      )}

      {editingProduct && (
        <EditModal
          product={editingProduct}
          onSave={handleSaveModal}
          onClose={() => setEditingProduct(null)}
        />
      )}
    </div>
  );
}

export default App;