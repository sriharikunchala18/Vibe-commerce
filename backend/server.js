const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Database setup
const dbPath = path.join(__dirname, 'database.db');
const db = new sqlite3.Database(dbPath);

// Initialize database tables
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    price REAL NOT NULL
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS cart (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    productId INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    FOREIGN KEY (productId) REFERENCES products(id)
  )`);

  // Fetch and insert products from Fake Store API if not exists
  db.get("SELECT COUNT(*) as count FROM products", async (err, row) => {
    if (row.count === 0) {
      try {
        const response = await axios.get('https://fakestoreapi.com/products');
        const products = response.data.slice(0, 8).map(product => ({
          name: product.title,
          price: product.price
        }));

        const stmt = db.prepare("INSERT INTO products (name, price) VALUES (?, ?)");
        products.forEach(product => {
          stmt.run(product.name, product.price);
        });
        stmt.finalize();
      } catch (error) {
        console.error('Error fetching products from Fake Store API:', error);
        // Fallback to hardcoded products
        const fallbackProducts = [
          { name: 'Laptop', price: 999.99 },
          { name: 'Mouse', price: 29.99 },
          { name: 'Keyboard', price: 79.99 },
          { name: 'Monitor', price: 299.99 },
          { name: 'Headphones', price: 149.99 },
          { name: 'Webcam', price: 89.99 },
          { name: 'Microphone', price: 119.99 },
          { name: 'Speakers', price: 199.99 }
        ];

        const stmt = db.prepare("INSERT INTO products (name, price) VALUES (?, ?)");
        fallbackProducts.forEach(product => {
          stmt.run(product.name, product.price);
        });
        stmt.finalize();
      }
    }
  });
});

// Routes

// GET /api/products
app.get('/api/products', (req, res) => {
  db.all("SELECT * FROM products", (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// POST /api/cart
app.post('/api/cart', (req, res) => {
  const { productId, qty } = req.body;
  if (!productId || !qty) {
    return res.status(400).json({ error: 'productId and qty are required' });
  }

  // Check if product exists
  db.get("SELECT * FROM products WHERE id = ?", [productId], (err, product) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Check if item already in cart
    db.get("SELECT * FROM cart WHERE productId = ?", [productId], (err, cartItem) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      if (cartItem) {
        // Update quantity
        db.run("UPDATE cart SET quantity = quantity + ? WHERE productId = ?", [qty, productId], function(err) {
          if (err) {
            return res.status(500).json({ error: err.message });
          }
          res.json({ message: 'Cart updated', id: cartItem.id });
        });
      } else {
        // Insert new item
        db.run("INSERT INTO cart (productId, quantity) VALUES (?, ?)", [productId, qty], function(err) {
          if (err) {
            return res.status(500).json({ error: err.message });
          }
          res.json({ message: 'Item added to cart', id: this.lastID });
        });
      }
    });
  });
});

// GET /api/cart
app.get('/api/cart', (req, res) => {
  const query = `
    SELECT c.id, c.productId, c.quantity, p.name, p.price
    FROM cart c
    JOIN products p ON c.productId = p.id
  `;
  db.all(query, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    const total = rows.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    res.json({ items: rows, total: total.toFixed(2) });
  });
});

// DELETE /api/cart/:id
app.delete('/api/cart/:id', (req, res) => {
  const { id } = req.params;
  db.run("DELETE FROM cart WHERE id = ?", [id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Cart item not found' });
    }
    res.json({ message: 'Item removed from cart' });
  });
});

// POST /api/checkout
app.post('/api/checkout', (req, res) => {
  const { cartItems } = req.body;
  if (!cartItems || !Array.isArray(cartItems)) {
    return res.status(400).json({ error: 'cartItems array is required' });
  }

  // Calculate total
  let total = 0;
  cartItems.forEach(item => {
    total += item.price * item.quantity;
  });

  // Mock checkout - in real app, this would process payment
  const receipt = {
    total: total.toFixed(2),
    timestamp: new Date().toISOString(),
    items: cartItems
  };

  // Clear cart after checkout
  db.run("DELETE FROM cart", (err) => {
    if (err) {
      console.error('Error clearing cart:', err);
    }
  });

  res.json(receipt);
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
