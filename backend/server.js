import 'dotenv/config';
import app from './src/app.js';
import { testConnection } from './src/db/index.js';

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    const dbStatus = await testConnection();
    console.log(`PostgreSQL connected (server time: ${dbStatus.current_time})`);
  } catch (error) {
    console.error('Failed to connect to PostgreSQL on startup:', error.message);
    console.error(
      'Pastikan database "taskora" sudah dibuat dan konfigurasi di backend/.env sudah benar.'
    );
  }

  app.listen(PORT, () => {
    console.log(`Taskora backend listening on http://localhost:${PORT}`);
  });
}

startServer();
