import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import multer from 'multer';
import { AppError } from './errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Folder penyimpanan: backend/uploads/avatars
export const UPLOADS_ROOT_DIR = path.resolve(__dirname, '../../uploads');
export const AVATARS_DIR = path.join(UPLOADS_ROOT_DIR, 'avatars');

fs.mkdirSync(AVATARS_DIR, { recursive: true });

const MIME_TO_EXT = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, AVATARS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = MIME_TO_EXT[file.mimetype] || '.jpg';
    const uniqueName = `${crypto.randomUUID()}${ext}`;
    cb(null, uniqueName);
  },
});

function fileFilter(_req, file, cb) {
  if (!MIME_TO_EXT[file.mimetype]) {
    return cb(
      new AppError('Only JPG, PNG, or WebP images are allowed', 400),
      false
    );
  }
  return cb(null, true);
}

export const uploadAvatar = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 2 * 1024 * 1024, // Maksimal 2 MB
  },
}).single('avatar');

/**
 * Menghapus file avatar lokal secara aman apabila file berada di dalam AVATARS_DIR.
 */
export async function deleteLocalAvatarFile(avatarUrl) {
  if (!avatarUrl || typeof avatarUrl !== 'string') return;
  if (!avatarUrl.startsWith('/uploads/avatars/')) return;

  const fileName = path.basename(avatarUrl);
  const fullPath = path.resolve(AVATARS_DIR, fileName);

  // Cegah path traversal keluar dari AVATARS_DIR
  if (!fullPath.startsWith(AVATARS_DIR)) return;

  try {
    await fs.promises.unlink(fullPath);
  } catch {
    // Abaikan jika file sudah tidak ada
  }
}
