import React, { useEffect, useState, useCallback } from 'react';
import { getInventoryHistory } from '../api';

const HistorySidebar = ({ product, onClose }) => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadHistory = useCallback(async () => {
    if (!product) return;
    
    setLoading(true);
    setError(null);
    try {
      const response = await getInventoryHistory(product.id);
      setHistory(response.data);
    } catch (err) {
      console.error('Error loading history:', err);
      setError('Failed to load history');
    } finally {
      setLoading(false);
    }
  }, [product]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getChangeIndicator = (oldQty, newQty) => {
    const diff = newQty - oldQty;
    if (diff > 0) {
      return <span className="change-positive">+{diff}</span>;
    } else if (diff < 0) {
      return <span className="change-negative">{diff}</span>;
    }
    return <span className="change-neutral">0</span>;
  };

  if (!product) return null;

  return (
    <div className="sidebar-overlay" onClick={onClose}>
      <div className="sidebar" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="sidebar-header">
          <div>
            <h2>📊 Inventory History</h2>
            <p className="sidebar-product-name">
              {product.image} {product.name}
            </p>
          </div>
          <button className="close-button" onClick={onClose}>
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="sidebar-content">
          {loading ? (
            <div className="sidebar-loading">
              <div className="spinner"></div>
              <p>Loading history...</p>
            </div>
          ) : error ? (
            <div className="sidebar-error">
              <p>❌ {error}</p>
              <button className="btn btn-sm btn-primary" onClick={loadHistory}>
                Try Again
              </button>
            </div>
          ) : history.length === 0 ? (
            <div className="sidebar-empty">
              <div className="empty-icon">📭</div>
              <p>No history available for this product</p>
            </div>
          ) : (
            <div className="history-list">
              {history.map((log) => (
                <div key={log.id} className="history-item">
                  <div className="history-date">
                    {formatDate(log.change_date)}
                  </div>
                  
                  <div className="history-change">
                    <div className="quantity-change">
                      <div className="quantity-box old-quantity">
                        <span className="quantity-label">Old Stock</span>
                        <span className="quantity-value">{log.old_quantity}</span>
                      </div>
                      
                      <div className="change-arrow">
                        →
                        {getChangeIndicator(log.old_quantity, log.new_quantity)}
                      </div>
                      
                      <div className="quantity-box new-quantity">
                        <span className="quantity-label">New Stock</span>
                        <span className="quantity-value">{log.new_quantity}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="history-user">
                    Changed by: <strong>{log.user_info}</strong>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HistorySidebar;