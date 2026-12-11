const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
    connectionString: process.env.DATABASE_URL || 'postgresql://invuser:invpass@db:5432/invdb'
});

app.get('/api/warehouses', async (req, res) => {
    const result = await pool.query('SELECT * FROM warehouses');
    res.json(result.rows);
});

app.get('/api/inventory', async (req, res) => {
    const result = await pool.query(`
        SELECT i.*, p.name as product_name, w.name as warehouse_name 
        FROM inventory i
        JOIN products p ON i.product_id = p.id
        JOIN warehouses w ON i.warehouse_id = w.id
    `);
    res.json(result.rows);
});

app.post('/api/transfers', async (req, res) => {
    const { source_warehouse_id, dest_warehouse_id, product_id, quantity } = req.body;
    
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        
        const invRes = await client.query(
            'SELECT quantity FROM inventory WHERE warehouse_id = $1 AND product_id = $2 FOR UPDATE',
            [source_warehouse_id, product_id]
        );
        
        if (invRes.rows.length === 0 || invRes.rows[0].quantity < quantity) {
            throw new Error('Insufficient stock');
        }
        
        await client.query(
            'UPDATE inventory SET quantity = quantity - $1 WHERE warehouse_id = $2 AND product_id = $3',
            [quantity, source_warehouse_id, product_id]
        );
        
        await client.query(`
            INSERT INTO inventory (warehouse_id, product_id, quantity) 
            VALUES ($1, $2, $3)
            ON CONFLICT (warehouse_id, product_id) 
            DO UPDATE SET quantity = inventory.quantity + EXCLUDED.quantity
        `, [dest_warehouse_id, product_id, quantity]);
        
        const transferRes = await client.query(
            'INSERT INTO transfers (source_warehouse_id, dest_warehouse_id, product_id, quantity, status) VALUES ($1, $2, $3, $4, $5) RETURNING id',
            [source_warehouse_id, dest_warehouse_id, product_id, quantity, 'COMPLETED']
        );
        
        await client.query(
            'INSERT INTO audit_logs (action, details) VALUES ($1, $2)',
            ['TRANSFER_COMPLETED', JSON.stringify({ source_warehouse_id, dest_warehouse_id, product_id, quantity, transfer_id: transferRes.rows[0].id })]
        );
        
        await client.query('COMMIT');
        res.json({ status: 'success', transfer_id: transferRes.rows[0].id });
    } catch (err) {
        await client.query('ROLLBACK');
        res.status(400).json({ error: err.message });
    } finally {
        client.release();
    }
});

app.listen(8004, () => console.log('Node API running on port 8004'));
