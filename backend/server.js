const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { connectDB } = require('./config/db');
const apiRoutes = require('./routes');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet());
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  })
);
app.use(express.json({ limit: '8mb' }));

app.use('/api', apiRoutes);
app.use(errorHandler);

async function start() {
  await connectDB();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[TurfPlay API] Running on http://127.0.0.1:${PORT}`);
  });
}

start();
