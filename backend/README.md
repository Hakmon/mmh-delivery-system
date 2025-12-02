# M.M.H Delivery Management System - Backend

## 📋 תיאור
מערכת ניהול שליחויות מתקדמת עם אינטגרציה מלאה ל-WhatsApp, Google Maps, ועוד.

## 🚀 התקנה והפעלה

### דרישות מקדימות
- Node.js 18+ 
- PostgreSQL 14+
- npm או yarn

### שלבי התקנה

1. **התקנת תלויות**
```bash
npm install
```

2. **הגדרת משתני סביבה**
```bash
cp .env.example .env
```

ערוך את קובץ `.env` והגדר את המשתנים:
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`
- `JWT_SECRET`
- `WHAPI_API_KEY`, `WHATSAPP_PHONE`, `WHATSAPP_GROUP_ID`
- `GOOGLE_MAPS_API_KEY`

3. **יצירת Database**
```bash
# התחבר ל-PostgreSQL
psql -U postgres

# צור את ה-Database
CREATE DATABASE mmh_delivery;

# הרץ את ה-Schema
psql -U postgres -d mmh_delivery -f ../database/schema.sql
```

4. **הפעלת השרת**
```bash
# Development mode
npm run dev

# Production mode
npm start
```

השרת יעלה על: `http://localhost:5000`

## 📁 מבנה הפרויקט

```
backend/
├── src/
│   ├── config/           # הגדרות (Database, Config)
│   ├── controllers/      # לוגיקה עסקית
│   ├── middleware/       # Authentication, Validation
│   ├── models/           # מודלים (User, Delivery, Courier, Customer)
│   ├── routes/           # API Routes
│   ├── services/         # שירותים חיצוניים (WhatsApp, Maps)
│   ├── utils/            # פונקציות עזר
│   ├── uploads/          # קבצים שהועלו
│   └── server.js         # נקודת כניסה ראשית
├── .env                  # משתני סביבה
├── .env.example          # דוגמה למשתני סביבה
└── package.json          # תלויות ו-scripts
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - רישום משתמש חדש
- `POST /api/auth/login` - התחברות
- `GET /api/auth/profile` - קבלת פרופיל משתמש
- `PUT /api/auth/profile` - עדכון פרופיל
- `PUT /api/auth/change-password` - שינוי סיסמה

### Deliveries
- `POST /api/deliveries` - יצירת משלוח חדש
- `GET /api/deliveries` - קבלת כל המשלוחים
- `GET /api/deliveries/:id` - קבלת משלוח ספציפי
- `PUT /api/deliveries/:id` - עדכון משלוח
- `POST /api/deliveries/:id/announce` - פרסום משלוח ל-WhatsApp
- `POST /api/deliveries/:id/assign` - הקצאת משלוח לשליח
- `PUT /api/deliveries/:id/status` - עדכון סטטוס
- `POST /api/deliveries/:id/cancel` - ביטול משלוח
- `DELETE /api/deliveries/:id` - מחיקת משלוח

### Couriers
- `POST /api/couriers` - יצירת שליח חדש
- `GET /api/couriers` - קבלת כל השליחים
- `GET /api/couriers/available` - קבלת שליחים פנויים
- `GET /api/couriers/:id` - קבלת שליח ספציפי
- `PUT /api/couriers/:id` - עדכון שליח
- `PUT /api/couriers/:id/status` - עדכון סטטוס שליח
- `POST /api/couriers/:id/blacklist` - הוספה/הסרה מרשימה שחורה

### Customers
- `POST /api/customers` - יצירת לקוח חדש
- `GET /api/customers` - קבלת כל הלקוחות
- `GET /api/customers/search` - חיפוש לקוחות
- `GET /api/customers/:id` - קבלת לקוח ספציפי
- `PUT /api/customers/:id` - עדכון לקוח
- `POST /api/customers/:id/vip` - קידום ל-VIP

### Dashboard
- `GET /api/dashboard` - נתוני Dashboard ראשי
- `GET /api/dashboard/charts` - נתונים לגרפים
- `GET /api/dashboard/financial` - דוח פיננסי
- `GET /api/dashboard/performance` - דוח ביצועים
- `GET /api/dashboard/realtime` - סטטיסטיקות בזמן אמת

## 🔐 Authentication

כל ה-API endpoints (מלבד `/api/auth/register` ו-`/api/auth/login`) דורשים JWT Token.

**כיצד להשתמש:**

1. קבל Token דרך Login/Register
2. הוסף את ה-Token לכל בקשה ב-Header:
```
Authorization: Bearer YOUR_TOKEN_HERE
```

## 🌐 WebSocket (Socket.IO)

השרת תומך ב-WebSocket לעדכונים בזמן אמת:

```javascript
// התחברות
const socket = io('http://localhost:5000');

// האזנה לעדכונים
socket.on('delivery_created', (data) => {
  console.log('New delivery:', data);
});

socket.on('delivery_updated', (data) => {
  console.log('Delivery updated:', data);
});

socket.on('courier_status_changed', (data) => {
  console.log('Courier status changed:', data);
});
```

## 🔧 הגדרות נוספות

### WhatsApp Integration (Whapi.Cloud)
1. הירשם ל-Whapi.Cloud
2. קבל API Key
3. סרוק QR Code לחיבור WhatsApp Business
4. העתק את ה-Group ID של קבוצת השליחים
5. הגדר במשתני הסביבה

### Google Maps API
1. צור Google Cloud Project
2. אפשר את ה-APIs:
   - Maps JavaScript API
   - Geocoding API
   - Distance Matrix API
   - Places API
3. צור API Key
4. הגדר במשתני הסביבה

## 📊 Database Models

### Users
משתמשי המערכת (Admin, Manager, Dispatcher, User)

### Couriers
שליחים עם מידע על רכב, סטטוס, דירוגים

### Customers
לקוחות עם היסטוריית משלוחים וסטטוס VIP

### Deliveries
משלוחים עם כל הפרטים - איסוף, מסירה, פיננסי, סטטוס

### Delivery History
מעקב אחר שינויי סטטוס של משלוחים

### WhatsApp Messages
לוג של כל ההודעות שנשלחו

### Notifications
התראות למשתמשים

## 🛠️ Development

### הוספת Endpoint חדש

1. צור Controller ב-`src/controllers/`
2. צור Route ב-`src/routes/`
3. הוסף את ה-Route ל-`src/routes/index.js`

### הוספת Model חדש

1. צור Table ב-`database/schema.sql`
2. צור Model class ב-`src/models/`
3. השתמש ב-`query` function מ-`config/database.js`

## 🐛 Debugging

```bash
# הפעלה עם logs מפורטים
DEBUG=* npm run dev

# בדיקת חיבור ל-Database
psql -U postgres -d mmh_delivery -c "SELECT NOW();"

# בדיקת API health
curl http://localhost:5000/api/health
```

## 📝 Logging

כל הבקשות מתועדות ב-console:
```
GET /api/deliveries - 200 - 45ms
POST /api/auth/login - 200 - 123ms
```

## 🔒 Security

- Passwords מוצפנים עם bcrypt
- JWT Tokens לאימות
- Input validation עם Joi
- SQL injection protection עם Parameterized queries
- CORS מוגדר
- Rate limiting (מומלץ להוסיף ב-Production)

## 🚀 Production Deployment

1. הגדר משתני סביבה ל-Production
2. הגדר `NODE_ENV=production`
3. השתמש ב-Process Manager (PM2)
4. הגדר HTTPS
5. הגדר Database backups
6. הגדר Monitoring

```bash
# PM2 Deployment
npm install -g pm2
pm2 start src/server.js --name mmh-backend
pm2 save
pm2 startup
```

## 📞 Support

לשאלות ותמיכה: support@mmh.co.il

## 📄 License

Proprietary - M.M.H © 2024
