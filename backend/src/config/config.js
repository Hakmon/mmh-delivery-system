import dotenv from 'dotenv';

dotenv.config();

export const config = {
  // Server
  port: process.env.PORT || 5000,
  env: process.env.NODE_ENV || 'development',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',

  // Database
  database: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    name: process.env.DB_NAME || 'mmh_delivery',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD,
  },

  // JWT
  jwt: {
    secret: process.env.JWT_SECRET || 'change_this_secret_in_production',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },

  // WhatsApp (Whapi.Cloud)
  whatsapp: {
    apiKey: process.env.WHAPI_API_KEY,
    baseUrl: process.env.WHAPI_BASE_URL || 'https://gate.whapi.cloud',
    phone: process.env.WHATSAPP_PHONE,
    groupId: process.env.WHATSAPP_GROUP_ID,
  },

  // Google Maps
  googleMaps: {
    apiKey: process.env.GOOGLE_MAPS_API_KEY,
  },

  // SMS
  sms: {
    gatewayUrl: process.env.SMS_GATEWAY_URL,
    apiKey: process.env.SMS_GATEWAY_API_KEY,
    senderName: process.env.SMS_SENDER_NAME || 'MMH',
  },

  // File Upload
  upload: {
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE || '10485760'), // 10MB
    path: process.env.UPLOAD_PATH || './src/uploads',
    allowedTypes: ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'],
  },

  // Email
  email: {
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587'),
    user: process.env.SMTP_USER,
    password: process.env.SMTP_PASSWORD,
  },

  // Backup
  backup: {
    enabled: process.env.BACKUP_ENABLED === 'true',
    path: process.env.BACKUP_PATH || './backups',
    schedule: process.env.BACKUP_SCHEDULE || '0 2 * * *', // Daily at 2 AM
  },

  // Business Logic
  business: {
    defaultCommissionRate: 20, // 20%
    responseTimeoutMinutes: 10,
    maxCouriersPerDelivery: 5,
  },
};

export default config;
