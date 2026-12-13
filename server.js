const path = require('path');
const express = require('express');
const { Pool } = require('pg');

// Connection settings come from PGHOST, PGPORT, PGUSER, PGPASSWORD, PGDATABASE
const pool = new Pool();
pool.on('error', (err) => console.error('Idle database connection error:', err.message));

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/health', async (req, res) => {
  await pool.query('SELECT 1');
  res.json({ status: 'ok' });
});

// Create
app.post('/users', async (req, res) => {
  const { name, email } = req.body ?? {};
  if (!name || !email) {
    return res.status(400).json({ error: 'name and email are required' });
  }
  const { rows } = await pool.query(
    'INSERT INTO users (name, email) VALUES ($1, $2) RETURNING *',
    [name, email]
  );
  res.status(201).json(rows[0]);
});

// Read all
app.get('/users', async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM users ORDER BY id');
  res.json(rows);
});

// Reject ids that are not positive integers before they reach the database
app.param('id', (req, res, next, id) => {
  if (!/^[1-9]\d{0,8}$/.test(id)) {
    return res.status(400).json({ error: 'id must be a positive integer' });
  }
  next();
});

// Read one
app.get('/users/:id', async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [req.params.id]);
  if (!rows.length) return res.status(404).json({ error: 'user not found' });
  res.json(rows[0]);
});

// Update
app.put('/users/:id', async (req, res) => {
  const { name, email } = req.body ?? {};
  if (!name || !email) {
    return res.status(400).json({ error: 'name and email are required' });
  }
  const { rows } = await pool.query(
    'UPDATE users SET name = $1, email = $2 WHERE id = $3 RETURNING *',
    [name, email, req.params.id]
  );
  if (!rows.length) return res.status(404).json({ error: 'user not found' });
  res.json(rows[0]);
});

// Delete
app.delete('/users/:id', async (req, res) => {
  const { rowCount } = await pool.query('DELETE FROM users WHERE id = $1', [req.params.id]);
  if (!rowCount) return res.status(404).json({ error: 'user not found' });
  res.status(204).end();
});

app.use((err, req, res, next) => {
  if (err.code === '23505') {
    return res.status(409).json({ error: 'email already exists' });
  }
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ error: err.message });
  }
  console.error(err);
  res.status(500).json({ error: 'internal server error' });
});

async function start() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id    SERIAL PRIMARY KEY,
      name  TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE
    )
  `);

  const port = process.env.PORT || 3000;
  const server = app.listen(port, () => console.log(`Listening on port ${port}`));

  process.on('SIGTERM', () => server.close(() => pool.end()));
}

start().catch((err) => {
  console.error('Startup failed:', err);
  process.exit(1);
});
