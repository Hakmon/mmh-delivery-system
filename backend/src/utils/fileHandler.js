import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';
import fs from 'fs/promises';
import config from '../config/config.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// הגדרת אחסון
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadPath = path.join(__dirname, '..', 'uploads', 
      file.fieldname === 'avatar' ? 'profiles' : 'deliveries'
    );
    
    // יצירת תיקייה אם לא קיימת
    try {
      await fs.mkdir(uploadPath, { recursive: true });
    } catch (error) {
      console.error('Error creating upload directory:', error);
    }
    
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
  },
});

// פילטר סוגי קבצים
const fileFilter = (req, file, cb) => {
  const allowedTypes = config.upload.allowedTypes;
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Invalid file type. Allowed types: ${allowedTypes.join(', ')}`), false);
  }
};

// הגדרת multer
export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: config.upload.maxFileSize,
  },
});

// דחיסה ואופטימיזציה של תמונות
export const optimizeImage = async (inputPath, outputPath, options = {}) => {
  try {
    const {
      width = 1200,
      quality = 85,
      format = 'jpeg',
    } = options;

    await sharp(inputPath)
      .resize(width, null, {
        fit: 'inside',
        withoutEnlargement: true,
      })
      .toFormat(format, { quality })
      .toFile(outputPath);

    // מחיקת הקובץ המקורי
    await fs.unlink(inputPath);

    return outputPath;
  } catch (error) {
    console.error('Error optimizing image:', error);
    throw error;
  }
};

// יצירת thumbnail
export const createThumbnail = async (inputPath, outputPath, size = 200) => {
  try {
    await sharp(inputPath)
      .resize(size, size, {
        fit: 'cover',
        position: 'center',
      })
      .toFormat('jpeg', { quality: 80 })
      .toFile(outputPath);

    return outputPath;
  } catch (error) {
    console.error('Error creating thumbnail:', error);
    throw error;
  }
};

// מחיקת קובץ
export const deleteFile = async (filePath) => {
  try {
    await fs.unlink(filePath);
    return true;
  } catch (error) {
    console.error('Error deleting file:', error);
    return false;
  }
};

// קבלת גודל קובץ
export const getFileSize = async (filePath) => {
  try {
    const stats = await fs.stat(filePath);
    return stats.size;
  } catch (error) {
    console.error('Error getting file size:', error);
    return 0;
  }
};

// המרת Base64 לקובץ
export const base64ToFile = async (base64String, filename) => {
  try {
    const matches = base64String.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    
    if (!matches || matches.length !== 3) {
      throw new Error('Invalid base64 string');
    }

    const type = matches[1];
    const data = matches[2];
    const buffer = Buffer.from(data, 'base64');

    const uploadPath = path.join(__dirname, '..', 'uploads', 'deliveries');
    await fs.mkdir(uploadPath, { recursive: true });

    const filePath = path.join(uploadPath, filename);
    await fs.writeFile(filePath, buffer);

    return {
      path: filePath,
      type,
      size: buffer.length,
    };
  } catch (error) {
    console.error('Error converting base64 to file:', error);
    throw error;
  }
};

export default {
  upload,
  optimizeImage,
  createThumbnail,
  deleteFile,
  getFileSize,
  base64ToFile,
};
