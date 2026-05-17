import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Serve documentation site
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(express.static(path.join(__dirname, 'public')));

// ==========================================
// MOCK DATABASE & API KEYS
// ==========================================
// These are the API keys you give to your students.
const VALID_API_KEYS = [
  'student-key-123',
  'student-key-456',
  'student-key-789'
];

const MOCK_MOVIES = [
  { id: 1, title: 'Inception', director: 'Christopher Nolan', year: 2010 },
  { id: 2, title: 'The Matrix', director: 'Lana Wachowski, Lilly Wachowski', year: 1999 },
  { id: 3, title: 'Interstellar', director: 'Christopher Nolan', year: 2014 },
  { id: 4, title: 'Parasite', director: 'Bong Joon Ho', year: 2019 },
  { id: 5, title: 'Spirited Away', director: 'Hayao Miyazaki', year: 2001 }
];

// ==========================================
// MIDDLEWARE: API Key Verification
// ==========================================
const verifyApiKey = (req, res, next) => {
  // Check for API key in query string OR headers
  const apiKey = req.query.api_key || req.headers['x-api-key'];

  if (!apiKey) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized. Please provide an API key using ?api_key=YOUR_KEY or the x-api-key header.'
    });
  }

  if (!VALID_API_KEYS.includes(apiKey)) {
    return res.status(403).json({
      success: false,
      message: 'Forbidden. Invalid API key.'
    });
  }

  // Key is valid, proceed to the next function
  next();
};

// ==========================================
// ROUTES
// ==========================================

// GET /api/movies - Protected Route
app.get('/api/movies', verifyApiKey, (req, res) => {
  // Optional: filter by year
  const { year } = req.query;
  let results = MOCK_MOVIES;

  if (year) {
    results = results.filter(m => m.year.toString() === year);
  }

  res.json({
    success: true,
    count: results.length,
    data: results
  });
});

// GET /api/movies/:id - Protected Route
app.get('/api/movies/:id', verifyApiKey, (req, res) => {
  const movie = MOCK_MOVIES.find(m => m.id === parseInt(req.params.id));
  
  if (!movie) {
    return res.status(404).json({
      success: false,
      message: 'Movie not found'
    });
  }

  res.json({
    success: true,
    data: movie
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Student API Server running on http://localhost:${PORT}`);
});
