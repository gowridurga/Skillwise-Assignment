const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Database file path
const dbPath = path.resolve(__dirname, 'inventory.db');

// Create database connection
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('❌ Error opening database:', err.message);
    process.exit(1);
  } else {
    console.log('✅ Connected to SQLite database');
  }
});

// Initialize database tables
db.serialize(() => {
  // Create products table
  db.run(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL,
      unit TEXT NOT NULL,
      category TEXT NOT NULL,
      brand TEXT NOT NULL,
      stock INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL,
      image TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) {
      console.error('❌ Error creating products table:', err.message);
    } else {
      console.log('✅ Products table ready');
    }
  });

  // Create inventory history table
  db.run(`
    CREATE TABLE IF NOT EXISTS inventory_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      old_quantity INTEGER NOT NULL,
      new_quantity INTEGER NOT NULL,
      change_date TEXT NOT NULL,
      user_info TEXT DEFAULT 'admin',
      FOREIGN KEY(product_id) REFERENCES products(id) ON DELETE CASCADE
    )
  `, (err) => {
    if (err) {
      console.error('❌ Error creating inventory_history table:', err.message);
    } else {
      console.log('✅ Inventory history table ready');
    }
  });

  // Check if products table is empty and insert sample data
  db.get('SELECT COUNT(*) as count FROM products', (err, row) => {
    if (err) {
      console.error('Error checking products count:', err.message);
      return;
    }

    if (row.count === 0) {
      console.log('📦 Inserting sample products...');
      
      const sampleProducts = [
        ['Laptop', 'piece', 'Electronics', 'Dell', 15, 'In Stock', '💻'],
        ['Mouse', 'piece', 'Electronics', 'Logitech', 50, 'In Stock', '🖱️'],
        ['Keyboard', 'piece', 'Electronics', 'Corsair', 0, 'Out of Stock', '⌨️'],
        ['Monitor', 'piece', 'Electronics', 'Samsung', 8, 'In Stock', '🖥️'],
        ['Desk Chair', 'piece', 'Furniture', 'IKEA', 12, 'In Stock', '🪑'],
        ['Notebook', 'piece', 'Stationery', 'Moleskine', 100, 'In Stock', '📓'],
        ['Pen Set', 'set', 'Stationery', 'Parker', 25, 'In Stock', '🖊️'],
        ['Office Desk', 'piece', 'Furniture', 'Herman Miller', 5, 'In Stock', '🪑'],
        ['Whiteboard', 'piece', 'Office', 'Quartet', 3, 'In Stock', '📋'],
        ['Printer', 'piece', 'Electronics', 'HP', 0, 'Out of Stock', '🖨️']
      ];

      const stmt = db.prepare(`
        INSERT INTO products (name, unit, category, brand, stock, status, image) 
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `);

      sampleProducts.forEach(product => {
        stmt.run(product, (err) => {
          if (err) {
            console.error('Error inserting product:', err.message);
          }
        });
      });

      stmt.finalize(() => {
        console.log('✅ Sample data inserted successfully');
      });
    }
  });
});

// Graceful shutdown
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err.message);
    } else {
      console.log('Database connection closed');
    }
    process.exit(0);
  });
});

module.exports = db;