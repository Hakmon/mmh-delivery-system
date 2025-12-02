# 📦 M.M.H Delivery System - מדריך התקנה מלא

מדריך שלב אחר שלב להתקנה והרצת המערכת.

## 📋 תוכן עניינים
1. [דרישות מקדימות](#דרישות-מקדימות)
2. [התקנת Database](#התקנת-database)
3. [התקנת Backend](#התקנת-backend)
4. [התקנת Frontend](#התקנת-frontend)
5. [הגדרות API חיצוניים](#הגדרות-api-חיצוניים)
6. [הרצה והפעלה](#הרצה-והפעלה)
7. [בדיקות ואימות](#בדיקות-ואימות)
8. [Troubleshooting](#troubleshooting)

---

## 🔧 דרישות מקדימות

### תוכנות נדרשות:

1. **Node.js** (גרסה 18 ומעלה)
   - הורד מ: https://nodejs.org/
   - אמת התקנה: `node --version` (צריך להראות v18.x.x או יותר)

2. **PostgreSQL** (גרסה 14 ומעלה)
   - Windows: https://www.postgresql.org/download/windows/
   - Mac: `brew install postgresql@14`
   - Linux: `sudo apt-get install postgresql-14`
   - אמת התקנה: `psql --version`

3. **Git** (אופציונלי)
   - הורד מ: https://git-scm.com/

4. **Code Editor** (מומלץ)
   - VS Code: https://code.visualstudio.com/

---

## 💾 התקנת Database

### שלב 1: הפעלת PostgreSQL

**Windows:**
```cmd
# PostgreSQL מתחיל אוטומטית כ-Service
```

**Mac:**
```bash
brew services start postgresql@14
```

**Linux:**
```bash
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

### שלב 2: יצירת Database

```bash
# התחבר ל-PostgreSQL (ייתכן שתתבקש להזין סיסמה)
psql -U postgres

# צור Database חדש
CREATE DATABASE mmh_delivery;

# צא מ-psql
\q
```

### שלב 3: הרצת Schema

```bash
# נווט לתיקיית הפרויקט
cd mmh-delivery-system

# הרץ את ה-Schema
psql -U postgres -d mmh_delivery -f database/schema.sql
```

**אמת שהכל עבד:**
```bash
psql -U postgres -d mmh_delivery -c "\dt"
# צריך להציג רשימה של כל הטבלאות
```

---

## ⚙️ התקנת Backend

### שלב 1: נווט לתיקיית Backend

```bash
cd backend
```

### שלב 2: התקן תלויות

```bash
npm install
```

זה ייקח כמה דקות...

### שלב 3: הגדר משתני סביבה

```bash
# העתק את קובץ הדוגמה
cp .env.example .env
```

**ערוך את קובץ `.env`:**

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=mmh_delivery
DB_USER=postgres
DB_PASSWORD=YOUR_POSTGRES_PASSWORD_HERE

# JWT Configuration
JWT_SECRET=YOUR_SUPER_SECRET_KEY_CHANGE_THIS
JWT_EXPIRES_IN=7d

# WhatsApp API (נגדיר מאוחר יותר)
WHAPI_API_KEY=
WHAPI_BASE_URL=https://gate.whapi.cloud
WHATSAPP_PHONE=
WHATSAPP_GROUP_ID=

# Google Maps API (נגדיר מאוחר יותר)
GOOGLE_MAPS_API_KEY=

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

**חשוב:**
- שנה את `DB_PASSWORD` לסיסמת PostgreSQL שלך
- שנה את `JWT_SECRET` למשהו אקראי וארוך

### שלב 4: יצירת משתמש Admin

המשתמש נוצר אוטומטית ע"י ה-Schema, אבל צריך לעדכן את הסיסמה:

```bash
# התחבר ל-Database
psql -U postgres -d mmh_delivery

# עדכן סיסמה (hash של "admin123")
UPDATE users SET password_hash = '$2a$10$YourActualHashHere' WHERE username = 'admin';

# צא
\q
```

---

## 💻 התקנת Frontend

### שלב 1: נווט לתיקיית Frontend

```bash
# מתיקיית הפרויקט הראשית
cd frontend
```

### שלב 2: התקן תלויות

```bash
npm install
```

זה עשוי לקחת כמה דקות...

### שלב 3: הגדר משתני סביבה

```bash
# העתק את קובץ הדוגמה
cp .env.example .env
```

**ערוך את קובץ `.env`:**

```env
REACT_APP_API_URL=http://localhost:5000
```

---

## 🌐 הגדרות API חיצוניים

### 1. WhatsApp (Whapi.Cloud)

**אם אתה רוצה אינטגרציית WhatsApp:**

1. היכנס ל: https://whapi.cloud/
2. הירשם וצור Channel חדש
3. סרוק QR Code עם WhatsApp Business שלך
4. העתק את ה-API Key
5. העתק את ה-Group ID של קבוצת השליחים

**עדכן ב-`backend/.env`:**
```env
WHAPI_API_KEY=your_api_key_here
WHATSAPP_PHONE=972XXXXXXXXX
WHATSAPP_GROUP_ID=your_group_id_here
```

### 2. Google Maps API

**אם אתה רוצה חישוב מרחקים אוטומטי:**

1. היכנס ל: https://console.cloud.google.com/
2. צור פרויקט חדש
3. אפשר את ה-APIs:
   - Maps JavaScript API
   - Geocoding API
   - Distance Matrix API
4. צור API Key

**עדכן ב-`backend/.env`:**
```env
GOOGLE_MAPS_API_KEY=your_api_key_here
```

---

## 🚀 הרצה והפעלה

### שלב 1: הרץ את ה-Backend

```bash
# מתיקיית backend
cd backend
npm run dev
```

**תראה:**
```
🚀 M.M.H Delivery Management System
📡 Server running on: http://localhost:5000
💾 Database: localhost:5432/mmh_delivery
✅ Database connection successful
```

**השאר חלון זה פתוח!**

### שלב 2: הרץ את ה-Frontend

**פתח חלון terminal חדש:**

```bash
# מתיקיית frontend
cd frontend
npm start
```

הדפדפן יפתח אוטומטית ב: `http://localhost:3000`

**תראה:**
```
Compiled successfully!

You can now view mmh-desktop in the browser.

  Local:            http://localhost:3000
```

---

## ✅ בדיקות ואימות

### 1. בדוק את ה-Backend

פתח דפדפן וגש ל:
```
http://localhost:5000/api/health
```

אמור להציג:
```json
{
  "success": true,
  "message": "M.M.H Delivery API is running",
  "timestamp": "..."
}
```

### 2. בדוק את ה-Frontend

גש ל: `http://localhost:3000`

אמור לראות:
- מסך התחברות מעוצב
- לוגו M.M.H
- שדות Username ו-Password

### 3. התחבר למערכת

```
Username: admin
Password: admin123
```

אמור להיכנס ל-Dashboard עם:
- סטטיסטיקות
- Sidebar עם תפריט
- גרפים

---

## 🐛 Troubleshooting

### בעיה: Backend לא עולה

**שגיאה: `Error: connect ECONNREFUSED`**

**פתרון:**
```bash
# וודא ש-PostgreSQL רץ
# Windows:
services.msc  # חפש PostgreSQL
# Mac:
brew services list
# Linux:
sudo systemctl status postgresql
```

**שגיאה: `password authentication failed`**

**פתרון:**
- בדוק שהסיסמה ב-`.env` נכונה
- נסה להתחבר ידנית: `psql -U postgres`

### בעיה: Frontend לא נטען

**שגיאה: `EADDRINUSE: address already in use`**

**פתרון:**
```bash
# Port 3000 תפוס
# הרוג את התהליך:
# Windows:
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Mac/Linux:
lsof -ti:3000 | xargs kill -9
```

### בעיה: CORS Errors

**שגיאה בקונסול:**
```
Access to fetch at 'http://localhost:5000/api/...' has been blocked by CORS policy
```

**פתרון:**
- וודא ש-`FRONTEND_URL` ב-`backend/.env` הוא `http://localhost:3000`
- הפעל מחדש את הBackend

### בעיה: לא מצליח להתחבר

**שגיאה: `Invalid credentials`**

**פתרון:**
1. וודא שהמשתמש קיים ב-Database:
```sql
psql -U postgres -d mmh_delivery
SELECT * FROM users WHERE username = 'admin';
```

2. צור משתמש חדש:
```sql
INSERT INTO users (username, email, password_hash, full_name, role)
VALUES ('admin', 'admin@mmh.co.il', '$2a$10$...', 'מנהל', 'admin');
```

### בעיה: npm install נכשל

**שגיאה: `ERESOLVE unable to resolve dependency tree`**

**פתרון:**
```bash
# נקה cache
npm cache clean --force

# התקן עם force
npm install --force

# או עם legacy peer deps
npm install --legacy-peer-deps
```

---

## 📱 הרצה כ-Desktop App (Electron)

**אם רוצה אפליקציית Desktop:**

```bash
cd frontend
npm run electron-dev
```

**Build לWindows:**
```bash
npm run electron-build-win
```

הקובץ יהיה ב: `frontend/dist/`

---

## 🎉 סיימת!

המערכת אמורה לעבוד עכשיו!

### צעדים הבאים:
1. ✅ שנה את סיסמת admin
2. ✅ הגדר WhatsApp API
3. ✅ הגדר Google Maps API
4. ✅ צור שליחים ולקוחות ראשונים
5. ✅ צור משלוח ראשון לבדיקה

---

## 📞 עזרה נוספת

**אם יש בעיות:**
1. בדוק את הלוגים ב-Terminal
2. בדוק את Console בדפדפן (F12)
3. חפש בתיעוד: `README.md`
4. פנה לתמיכה: support@mmh.co.il

---

**בהצלחה! 🚀**
