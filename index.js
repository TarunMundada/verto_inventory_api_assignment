//boilerplate to import necessary modules and set up the Express app and MySQL connection
const express = require('express');
const mysql = require('mysql2/promise'); 
require('dotenv').config(); 


const app = express();
const port = process.env.PORT || 3000;
app.use(express.json()); // For Middleware

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

//2 endpoints for checking
app.get('/', (req, res) => {
    res.send('Inventory Management API is running!');
});


app.get('/test-db', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT 1 + 1 AS solution');
        res.json({ success: true, message: `Database connection successful! Solution: ${rows[0].solution}` });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Database connection failed.', error: error.message });
    }
});

// Endpoints for CRUD operations
app.post('/products', async (req, res) => { //Create a new product
    try {
        const { name, description, stock_quantity, low_stock_threshold } = req.body;

        // Basic validation
        if (!name || stock_quantity === undefined) {
            return res.status(400).json({ error: 'Name and stock_quantity are required.' });
        }

        const sql = 'INSERT INTO products (name, description, stock_quantity, low_stock_threshold) VALUES (?, ?, ?, ?)';
        const [result] = await pool.query(sql, [name, description, stock_quantity, low_stock_threshold]);

        res.status(201).json({
            message: 'Product created successfully!',
            productId: result.insertId
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to create product.' });
    }
});

app.get('/products', async (req, res) => { // Retrieve all products
    try {
        const [rows] = await pool.query('SELECT * FROM products');
        res.status(200).json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to retrieve products.' });
    }
});

app.get('/products/:id', async (req, res) => { // Retrieve a product by ID
    try {
        const { id } = req.params; // Get the ID from the URL parameter
        const [rows] = await pool.query('SELECT * FROM products WHERE id = ?', [id]);

        if (rows.length === 0) {
            return res.status(404).json({ error: 'Product not found.' });
        }
        res.status(200).json(rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to retrieve the product.' });
    }
});

app.put('/products/:id', async (req, res) => { // Update product details
    try {
        const { id } = req.params;
        const { name, description, low_stock_threshold } = req.body;

        if (!name && !description && low_stock_threshold === undefined) {
           return res.status(400).json({ error: 'Please provide at least one field to update (name, description, low_stock_threshold).' });
        }

        const sql = 'UPDATE products SET name = ?, description = ?, low_stock_threshold = ? WHERE id = ?';
        const [result] = await pool.query(sql, [name, description, low_stock_threshold, id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Product not found or no new data to update.' });
        }

        res.status(200).json({ message: `Product with ID ${id} updated.` });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to update the product.' });
    }
});

app.delete('/products/:id', async (req, res) => { //Delete
    try {
        const { id } = req.params;
        const [result] = await pool.query('DELETE FROM products WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Product not found.' });
        }
        
        res.status(204).send(); //Standard Response
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to delete the product.' });
    }
});

// Endpoints for increasing and decreasing stock
app.post('/products/:id/increase', async (req, res) => {
    try {
        const { id } = req.params;
        const { quantity } = req.body;

        if (!quantity || quantity <= 0) {
            return res.status(400).json({ error: 'Quantity must be a positive number.' });
        }

        const sql = 'UPDATE products SET stock_quantity = stock_quantity + ? WHERE id = ?';
        const [result] = await pool.query(sql, [quantity, id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Product not found.' });
        }

        res.status(200).json({ message: 'Stock increased successfully.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to increase stock.' });
    }
});

app.post('/products/:id/decrease', async (req, res) => {
    const { id } = req.params;
    const { quantity } = req.body;

    if (!quantity || quantity <= 0) {
        return res.status(400).json({ error: 'Quantity must be a positive number.' });
    }

    let connection;
    try {
        connection = await pool.getConnection();
        await connection.beginTransaction();

        const [rows] = await connection.query('SELECT stock_quantity FROM products WHERE id = ? FOR UPDATE', [id]);

        if (rows.length === 0) {
            await connection.rollback(); // Rollback the transaction
            connection.release(); // Release the connection
            return res.status(404).json({ error: 'Product not found.' });
        }

        const currentStock = rows[0].stock_quantity;

        if (currentStock < quantity) {
            await connection.rollback();
            connection.release();
            return res.status(400).json({ error: 'Insufficient stock available.' });
        }

        await connection.query('UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?', [quantity, id]);

        await connection.commit();

        res.status(200).json({ message: 'Stock decreased successfully.' });

    } catch (error) {
        if (connection) await connection.rollback();
        console.error(error);
        res.status(500).json({ error: 'Failed to decrease stock.' });
    } finally {
        if (connection) connection.release();
    }
});

// GET products that are below their stock threshold
app.get('/products/low-stock', async (req, res) => {
    try {
        const sql = 'SELECT id, name, stock_quantity, low_stock_threshold FROM products WHERE stock_quantity < low_stock_threshold';
        const [rows] = await pool.query(sql);
        res.status(200).json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to retrieve low-stock products.' });
    }
});


app.listen(port, () => {
    console.log(`Server is listening on port ${port}`);
});