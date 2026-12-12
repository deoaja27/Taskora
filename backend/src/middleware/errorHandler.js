/**
 * Custom error class untuk error operasional yang disengaja
 * (misalnya validasi gagal, email duplikat, atau akses ditolak).
 */
export class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.isOperational = true;
  }
}

/**
 * Middleware penanganan error global Express.
 * Wajib memiliki 4 parameter (err, req, res, next) agar dikenali Express sebagai error handler.
 */
export function errorHandler(err, req, res, next) {
  // Jika header sudah terlanjur dikirim, serahkan ke error handler bawaan Express
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';

  // Tangani error unik PostgreSQL jika terjadi race condition
  if (err.code === '23505') {
    statusCode = 409;
    message = 'Data already exists';
  }

  // Tangani error JSON body yang tidak valid dari express.json()
  if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON payload';
  }

  // Tangani error batas ukuran atau field upload dari Multer
  if (err.code === 'LIMIT_FILE_SIZE') {
    statusCode = 400;
    message = 'Image file size must not exceed 2 MB';
  } else if (err.name === 'MulterError') {
    statusCode = 400;
    message = err.message;
  }

  if (statusCode >= 500) {
    console.error('Unhandled server error:', err);
  }

  res.status(statusCode).json({
    message,
    ...(process.env.NODE_ENV === 'development' && statusCode >= 500
      ? { detail: err.message }
      : {}),
  });
}
