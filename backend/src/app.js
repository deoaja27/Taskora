import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { testConnection } from './db/index.js';
import { UPLOADS_ROOT_DIR } from './middleware/uploadMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import personalTaskRoutes from './routes/personalTaskRoutes.js';
import teamRoutes from './routes/teamRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import calendarRoutes from './routes/calendarRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

// Penting untuk platform hosting (Render, Railway, dll.) yang berada di balik reverse proxy HTTPS
app.set('trust proxy', 1);

function getAllowedOrigins() {
  const raw =
    process.env.FRONTEND_URL ||
    process.env.CLIENT_URL ||
    'http://localhost:5173';

  return raw
    .split(',')
    .map((url) => url.trim().replace(/\/+$/, ''))
    .filter(Boolean);
}

// Middleware global untuk parsing JSON, cookie, dan izin akses CORS dinamis dari frontend
app.use(
  cors({
    origin(origin, callback) {
      // Izinkan request non-browser seperti curl / health check yang tidak mengirim header Origin
      if (!origin) {
        return callback(null, true);
      }

      const normalizedOrigin = origin.replace(/\/+$/, '');
      const allowedOrigins = getAllowedOrigins();

      if (allowedOrigins.includes(normalizedOrigin)) {
        return callback(null, true);
      }

      return callback(
        new Error(`Origin ${origin} is not allowed by CORS policy`)
      );
    },
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());
app.use('/uploads', express.static(UPLOADS_ROOT_DIR));

// Endpoint kesehatan server & koneksi database (untuk verifikasi awal)
app.get('/api/health', async (req, res) => {
  try {
    const dbStatus = await testConnection();
    res.json({
      status: 'ok',
      message: 'Taskora API and PostgreSQL connection are healthy',
      databaseTime: dbStatus.current_time,
    });
  } catch (error) {
    console.error('Health check failed:', error.message);
    res.status(500).json({
      status: 'error',
      message: 'Database connection failed',
      detail: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks/personal', personalTaskRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/calendar', calendarRoutes);

// Penanganan route yang tidak ditemukan (404)
app.use((req, res) => {
  res.status(404).json({
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
});

// Middleware penanganan error global (wajib ditempatkan paling akhir)
app.use(errorHandler);

export default app;
