const express = require('express');
const router = express.Router();
const db = require('../db');
const { upload, handleUploadError } = require('../middleware/upload');
const csv = require('csv-parser');
const fs = require('fs');
const { body, validationResult } = require('express-validator');


router.get('/', (req, res) => {
  const { page, limit, sort = 'name', order = 'ASC', category } = req.query;
  
  let query = 'SELECT * FROM products WHERE 1=1';
  const params = [];
  
  
  if (category && category !== 'All') {
    query += ' AND category = ?';
    params.push(category);
  }
  
 
  const allowedSortFields = ['name', 'category', 'brand', 'stock', 'created_at'];
  const sortField = allowedSortFields.includes(sort) ? sort : 'name';
  const sortOrder = order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
  query += ` ORDER BY ${sortField} ${sortOrder}`;
  
  
  if (page && limit) {
    const offset = (parseInt(page) - 1) * parseInt(limit);
    query += ` LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), offset);
  }
  
  db.all(query, params, (err, rows) => {
    if (err) {
      console.error('Error fetching products:', err.message);
      return res.status(500).json({ error: err.message });
    }
    
    
    let countQuery = 'SELECT COUNT(*) as total FROM products WHERE 1=1';
    const countParams = [];
    if (category && category !== 'All') {
      countQuery += ' AND category = ?';
      countParams.push(category);
    }
    
    db.get(countQuery, countParams, (err, countRow) => {
      if (err) {
        console.error('Error counting products:', err.message);
      }
      
      res.json({
        products: rows,
        total: countRow ? countRow.total : rows.length,
        page: page ? parseInt(page) : 1,
        limit: limit ? parseInt(limit) : rows.length
      });
    });
  });
});


router.get('/search', (req, res) => {
  const { name, category } = req.query;
  
  let query = 'SELECT * FROM products WHERE 1=1';
  const params = [];
  
  if (name) {
    query += ' AND LOWER(name) LIKE LOWER(?)';
    params.push(`%${name}%`);
  }
  
  if (category && category !== 'All') {
    query += ' AND category = ?';
    params.push(category);
  }
  
  query += ' ORDER BY name ASC';
  
  db.all(query, params, (err, rows) => {
    if (err) {
      console.error('Error searching products:', err.message);
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});


router.get('/:id', (req, res) => {
  const { id } = req.params;
  
  db.get('SELECT * FROM products WHERE id = ?', [id], (err, row) => {
    if (err) {
      console.error('Error fetching product:', err.message);
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(row);
  });
});


router.post('/', [
  body('name').notEmpty().trim().withMessage('Name is required'),
  body('unit').notEmpty().trim().withMessage('Unit is required'),
  body('category').notEmpty().trim().withMessage('Category is required'),
  body('brand').notEmpty().trim().withMessage('Brand is required'),
  body('stock').isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  
  const { name, unit, category, brand, stock, image } = req.body;
  const status = stock > 0 ? 'In Stock' : 'Out of Stock';
  
  const query = `
    INSERT INTO products (name, unit, category, brand, stock, status, image) 
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;
  
  db.run(query, [name, unit, category, brand, stock, status, image || '📦'], function(err) {
    if (err) {
      if (err.message.includes('UNIQUE')) {
        return res.status(400).json({ error: 'Product name already exists' });
      }
      console.error('Error creating product:', err.message);
      return res.status(500).json({ error: err.message });
    }
    
    res.status(201).json({
      id: this.lastID,
      name,
      unit,
      category,
      brand,
      stock,
      status,
      image: image || '📦',
      message: 'Product created successfully'
    });
  });
});


router.put('/:id', [
  body('name').optional().notEmpty().trim(),
  body('stock').optional().isInt({ min: 0 }),
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  
  const { id } = req.params;
  const { name, unit, category, brand, stock, image } = req.body;
  
  db.get('SELECT * FROM products WHERE id = ?', [id], (err, oldProduct) => {
    if (err) {
      console.error('Error fetching product:', err.message);
      return res.status(500).json({ error: err.message });
    }
    if (!oldProduct) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    const status = stock > 0 ? 'In Stock' : 'Out of Stock';
    const query = `
      UPDATE products 
      SET name = ?, unit = ?, category = ?, brand = ?, stock = ?, status = ?, image = ?, updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `;
    
    db.run(query, [name, unit, category, brand, stock, status, image, id], function(err) {
      if (err) {
        if (err.message.includes('UNIQUE')) {
          return res.status(400).json({ error: 'Product name already exists' });
        }
        console.error('Error updating product:', err.message);
        return res.status(500).json({ error: err.message });
      }
      
     
      if (oldProduct.stock !== stock) {
        const historyQuery = `
          INSERT INTO inventory_history (product_id, old_quantity, new_quantity, change_date, user_info) 
          VALUES (?, ?, ?, ?, ?)
        `;
        db.run(historyQuery, [id, oldProduct.stock, stock, new Date().toISOString(), 'admin'], (err) => {
          if (err) {
            console.error('Error logging history:', err.message);
          } else {
            console.log(`✅ Stock change logged for product ${id}: ${oldProduct.stock} → ${stock}`);
          }
        });
      }
      
      res.json({
        id: parseInt(id),
        name,
        unit,
        category,
        brand,
        stock,
        status,
        image,
        message: 'Product updated successfully'
      });
    });
  });
});


router.delete('/:id', (req, res) => {
  const { id } = req.params;
  
  db.run('DELETE FROM products WHERE id = ?', [id], function(err) {
    if (err) {
      console.error('Error deleting product:', err.message);
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json({ 
      message: 'Product deleted successfully', 
      deletedId: parseInt(id) 
    });
  });
});


router.post('/import', upload.single('csvFile'), handleUploadError, (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }
  
  console.log('📥 Processing CSV import:', req.file.filename);
  
  const results = [];
  let added = 0;
  let skipped = 0;
  const duplicates = [];
  
  fs.createReadStream(req.file.path)
    .pipe(csv())
    .on('data', (data) => results.push(data))
    .on('end', () => {
      if (results.length === 0) {
        fs.unlinkSync(req.file.path);
        return res.status(400).json({ error: 'CSV file is empty or invalid' });
      }
      
      let processed = 0;
      const totalRows = results.length;
      
      console.log(`📊 Processing ${totalRows} rows from CSV`);
      
      results.forEach((product, index) => {
        const name = product.name?.trim();
        const unit = product.unit?.trim() || 'piece';
        const category = product.category?.trim() || 'General';
        const brand = product.brand?.trim() || 'Generic';
        const stock = parseInt(product.stock) || 0;
        const status = product.status?.trim() || (stock > 0 ? 'In Stock' : 'Out of Stock');
        const image = product.image?.trim() || '📦';
        
        if (!name) {
          processed++;
          skipped++;
          console.log(`⚠️ Row ${index + 1}: Skipped (no name)`);
          
          if (processed === totalRows) {
            finishImport();
          }
          return;
        }
        
        
        db.get('SELECT id FROM products WHERE LOWER(name) = LOWER(?)', [name], (err, existing) => {
          if (err) {
            console.error('Database error:', err.message);
            processed++;
            skipped++;
          } else if (existing) {
            skipped++;
            duplicates.push({ name, existingId: existing.id });
            console.log(`⚠️ Row ${index + 1}: Duplicate - ${name}`);
            processed++;
          } else {
            const query = `
              INSERT INTO products (name, unit, category, brand, stock, status, image) 
              VALUES (?, ?, ?, ?, ?, ?, ?)
            `;
            db.run(query, [name, unit, category, brand, stock, status, image], function(err) {
              if (err) {
                console.error('Insert error:', err.message);
                skipped++;
              } else {
                added++;
                console.log(`✅ Row ${index + 1}: Added - ${name}`);
              }
              processed++;
              
              if (processed === totalRows) {
                finishImport();
              }
            });
            return;
          }
          
          if (processed === totalRows) {
            finishImport();
          }
        });
      });
      
      function finishImport() {
        
        fs.unlink(req.file.path, (err) => {
          if (err) console.error('Error deleting temp file:', err.message);
        });
        
        console.log(`✅ Import complete: ${added} added, ${skipped} skipped`);
        res.json({ 
          added, 
          skipped, 
          duplicates,
          message: `Successfully imported ${added} products. ${skipped} were skipped.`
        });
      }
    })
    .on('error', (err) => {
      console.error('CSV parsing error:', err.message);
      fs.unlink(req.file.path, () => {});
      res.status(500).json({ error: 'Error processing CSV file' });
    });
});


router.get('/export', (req, res) => {
  console.log('📤 Exporting products to CSV');
  
  db.all('SELECT name, unit, category, brand, stock, status, image FROM products ORDER BY name', [], (err, rows) => {
    if (err) {
      console.error('Error exporting products:', err.message);
      return res.status(500).json({ error: err.message });
    }
    
   
    const headers = 'name,unit,category,brand,stock,status,image\n';
    const csvData = headers + rows.map(p => {
      
      const escape = (val) => {
        if (val && val.toString().includes(',')) {
          return `"${val}"`;
        }
        return val;
      };
      
      return `${escape(p.name)},${escape(p.unit)},${escape(p.category)},${escape(p.brand)},${p.stock},${escape(p.status)},${escape(p.image)}`;
    }).join('\n');
    
    const timestamp = new Date().toISOString().split('T')[0];
    const filename = `products_export_${timestamp}.csv`;
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.status(200).send(csvData);
    
    console.log(`✅ Exported ${rows.length} products`);
  });
});


router.get('/:id/history', (req, res) => {
  const { id } = req.params;
  
  const query = `
    SELECT 
      ih.*,
      p.name as product_name
    FROM inventory_history ih
    JOIN products p ON ih.product_id = p.id
    WHERE ih.product_id = ?
    ORDER BY ih.change_date DESC
  `;
  
  db.all(query, [id], (err, rows) => {
    if (err) {
      console.error('Error fetching history:', err.message);
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

module.exports = router;