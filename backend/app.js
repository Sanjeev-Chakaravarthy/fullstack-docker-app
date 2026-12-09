const express = require('express');
const { Client } = require('pg');
const app = express();
const port = Number(process.env.PORT || 5001);

const requiredEnv = ['DB_USER', 'DB_PASSWORD', 'DB_NAME'];
const missingEnv = requiredEnv.filter((name) => !process.env[name]);
if (missingEnv.length) {
  throw new Error(`Missing required database environment variables: ${missingEnv.join(', ')}`);
}

const dbClient = new Client({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: Number(process.env.DB_PORT || 5432),
});

app.get('/api', async (req, res) => {
  try {
    const result = await dbClient.query('SELECT NOW() AS time');
    res.send(`Hello from Express + Postgres! Server time: ${result.rows[0].time}`);
  } catch (err) {
    console.error('DB query error:', err);
    res.status(500).send('Database error');
  }
});

async function start() {
  await dbClient.connect();
  console.log('Connected to Postgres');
  app.listen(port, () => {
    console.log(`Backend listening at http://localhost:${port}`);
  });
}

start().catch((err) => {
  console.error('Failed to start backend:', err.message);
  process.exit(1);
});
