import express, { Request, Response } from 'express';
import cors from 'cors';
import { Pool } from 'pg';
import path from 'path';
import { createClient } from 'redis';

// Replace these values with your actual database credentials
const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'youtube_clone',
  password: 'Animes38!',
  port: 5432,
});


// Test the connection immediately on startup
pool.connect()
  .then(() => console.log('Connected to PostgreSQL successfully!'))
  .catch(err => console.error('Connection error', err.stack));

const app = express();
const PORT = 3000;

app.use(cors({
    origin: 'http://localhost:5173' // trust the react app
}));

// set up express to parse JSON
app.use(express.json());

// This allows your React app to access files in a local folder
app.use('/uploads', express.static(path.join(__dirname, '/uploads/videos')));

// The 'req' and 'res' are now typed automatically thanks to @types/express
app.get('/api/videos', async (_, res) => {
    try {
      const result = await pool.query('SELECT * FROM videos');
      
      res.json(result.rows);
    } catch (err) {
      console.error('Database query error:', err);
      res.status(500).json({ error: 'Database query failed', details: err });
    }
});

// Setup Redis Logging

const redisClient = createClient({
  url: 'redis://localhost:6379'
});

redisClient.on('error', (err) => console.log('Redis Client Error', err));

// Save progress (POST)
app.post('/api/progress/:videoId', async (req, res) => {
  const { videoId } = req.params;
  const { time } = req.body; // e.g., 124.5 seconds

  // Key format: "progress:videoId"
  await redisClient.set(`progress:${videoId}`, time);
  res.sendStatus(200);
});

// Get progress (GET)
app.get('/api/progress/:videoId', async (req, res) => {
  const { videoId } = req.params;
  try {
    const time = await redisClient.get(`progress:${videoId}`);
    // Return 0 if no progress was found
    res.json({ time: time || 0 });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch from Redis' });
  }
});


app.get('/api/videos/:id', async (req, res) => {
    const { id } = req.params;
    try {
      const result = await pool.query('SELECT * FROM videos WHERE id = $1', [id]);
      if (result.rows.length === 0) return res.status(404).json({ error: 'Not found' });
      res.json(result.rows[0]);
    } catch (err) {
      res.status(500).json({ error: 'Database error' });
    }
  });

const startServer = async () => {

  try {
    await redisClient.connect(); // Ensure you call this at app startup

    console.log("Connected to redis successfully")

      app.listen(PORT, () => {
        console.log("Server is now listening on port 3000")
      })
  } catch (err){
    console.error("Failed to start server", err);
    process.exit()
  }
}

startServer();