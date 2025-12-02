# 🚚 M.M.H Delivery Management System

מערכת ניהול שליחויות מתקדמת ומקצועית לניהול 100+ שליחים עם אינטגרציות מלאות.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-Proprietary-red.svg)

## 📋 תיאור המערכת

מערכת מלאה לניהול שליחויות הכוללת:
- ✅ אפליקציית Desktop מקצועית עם React + Electron
- ✅ Backend API מלא עם Node.js + PostgreSQL
- ✅ אינטגרציה מלאה עם WhatsApp (Whapi.Cloud)
- ✅ אינטגרציה עם Google Maps
- ✅ WebSocket לעדכונים בזמן אמת
- ✅ דוחות פיננסיים מתקדמים
- ✅ ניהול מלא של שליחים, לקוחות ומשלוחים

## 🎯 תכונות עיקריות

### 📦 ניהול משלוחים
- יצירת משלוח חדש עם כל הפרטים
- פרסום אוטומטי ל-WhatsApp
- מעקב בזמן אמת אחר סטטוס
- היסטוריה מלאה של כל משלוח
- תיעוד עם תמונות וחתימות דיגיטליות

### 🚗 ניהול שליחים
- רשימת שליחים עם סטטוסים
- מעקב ביצועים ודירוגים
- רשימה שחורה
- סטטיסטיקות מפורטות

### 👥 ניהול לקוחות (CRM)
- פרופיל לקוח מלא
- היסטוריית משלוחים
- לקוחות VIP עם הנחות
- דירוגים

### 💰 פיננסי
- חישובים אוטומטיים
- עמלות ורווחים
- דוחות פיננסיים מפורטים
- ייצוא לאקסל

### 📊 Dashboard ודוחות
- סטטיסטיקות בזמן אמת
- גרפים וצ'ארטים
- דוחות תקופתיים
- ניתוח ביצועים

### 💬 אינטגרציות
- **WhatsApp**: פרסום אוטומטי, הודעות פרטיות
- **Google Maps**: חישוב מרחקים, ניווט
- **SMS**: התראות (אופציונלי)
- **Email**: דוחות (אופציונלי)

## 🏗️ ארכיטקטורה

```
┌─────────────────────┐
│   Frontend (React)  │
│   Electron Desktop  │
└──────────┬──────────┘
           │
           │ HTTP/WebSocket
           │
┌──────────▼──────────┐
│  Backend (Node.js)  │
│   Express + Socket  │
└──────────┬──────────┘
           │
     ┌─────┴─────┐
     │           │
┌────▼────┐  ┌──▼──────┐
│PostgreSQL│ │ WhatsApp │
│ Database│  │   API    │
└─────────┘  └──────────┘
```

## 📁 מבנה הפרויקט

```
mmh-delivery-system/
├── backend/              # Backend (Node.js + Express)
│   ├── src/
│   │   ├── config/       # הגדרות
│   │   ├── controllers/  # לוגיקה עסקית
│   │   ├── models/       # מודלים
│   │   ├── routes/       # API Routes
│   │   ├── services/     # שירותים חיצוניים
│   │   ├── middleware/   # Auth, Validation
│   │   ├── utils/        # פונקציות עזר
│   │   └── server.js     # נקודת כניסה
│   ├── .env.example
│   ├── package.json
│   └── README.md
│
├── frontend/             # Frontend (React + Electron)
│   ├── src/
│   │   ├── components/   # קומפוננטות
│   │   ├── pages/        # דפים
│   │   ├── services/     # API calls
│   │   ├── store/        # State Management
│   │   ├── theme.js      # עיצוב
│   │   └── App.js
│   ├── public/
│   ├── .env.example
│   ├── package.json
│   └── README.md
│
├── database/             # Database Schema
│   └── schema.sql
│
├── docs/                 # תיעוד
│
├── README.md             # קובץ זה
└── INSTALLATION.md       # מדריך התקנה
```

## 🚀 התקנה מהירה

### דרישות מקדימות
- **Node.js** 18+ 
- **PostgreSQL** 14+
- **npm** או **yarn**

### התקנה בשלב 1: Database

```bash
# צור Database
createdb mmh_delivery

# הרץ Schema
psql -d mmh_delivery -f database/schema.sql
```

### התקנה בשלב 2: Backend

```bash
cd backend
npm install
cp .env.example .env
# ערוך את .env עם הפרטים שלך
npm run dev
```

השרת יעלה על: `http://localhost:5000`

### התקנה בשלב 3: Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm start
```

האפליקציה תיפתח ב: `http://localhost:3000`

**למדריך מפורט ראה: [INSTALLATION.md](INSTALLATION.md)**

## 🔐 התחברות ראשונית

**משתמש ברירת מחדל:**
```
Username: admin
Password: admin123
```

**⚠️ חשוב: שנה את הסיסמה מיד אחרי ההתחברות הראשונה!**

## 📚 תיעוד

- [Backend Documentation](backend/README.md)
- [Frontend Documentation](frontend/README.md)
- [Installation Guide](INSTALLATION.md)
- [API Documentation](docs/API.md) (בפיתוח)

## 🔧 טכנולוגיות

### Backend
- **Node.js** + **Express**
- **PostgreSQL** + **pg**
- **JWT** לאימות
- **Socket.IO** ל-WebSocket
- **Axios** לAPI calls
- **Joi** לvalidation
- **bcrypt** להצפנה

### Frontend
- **React 18**
- **Material-UI (MUI) v5**
- **Zustand** (State Management)
- **React Router v6**
- **Framer Motion** (אנימציות)
- **Axios**
- **Socket.IO Client**
- **Electron** (Desktop)

### APIs חיצוניים
- **Whapi.Cloud** - WhatsApp Business API
- **Google Maps API** - מרחקים וניווט

## 🌟 Screenshots

*(בפיתוח - יתווספו צילומי מסך)*

## 🛠️ Development

### הרצה במצב Development

**Backend:**
```bash
cd backend
npm run dev
```

**Frontend:**
```bash
cd frontend
npm start
```

### Build לProduction

**Backend:**
```bash
cd backend
npm run build
```

**Frontend:**
```bash
cd frontend
npm run build
```

**Electron Desktop:**
```bash
cd frontend
npm run electron-build
```

## 📊 Features Checklist

### ✅ מיושם
- [x] Authentication (Login/Register)
- [x] Dashboard עם סטטיסטיקות
- [x] CRUD משלוחים מלא
- [x] CRUD שליחים מלא
- [x] CRUD לקוחות מלא
- [x] אינטגרציית WhatsApp
- [x] אינטגרציית Google Maps
- [x] WebSocket בזמן אמת
- [x] חישובים פיננסיים
- [x] דוחות פיננסיים
- [x] הגדרות מערכת
- [x] Responsive Design
- [x] RTL Support (עברית)

### 🚧 בפיתוח / תכנון עתידי
- [ ] אפליקציית מובייל (React Native)
- [ ] העלאת תמונות לCloudinary
- [ ] שליחת SMS אוטומטית
- [ ] אינטגרציה עם מערכות חשבונאות
- [ ] ניהול משמרות שליחים
- [ ] מפה עם מעקב GPS בזמן אמת
- [ ] AI לניבוי זמני משלוח

## 🐛 Bug Reports & Feature Requests

לדיווח על באגים או בקשות לתכונות חדשות, צור Issue ב-GitHub.

## 📞 תמיכה

**אימייל:** support@mmh.co.il  
**טלפון:** [מספר טלפון]

## 👨‍💻 מפתחים

פותח ע"י: **M.M.H Development Team**

## 📄 License

Proprietary License - כל הזכויות שמורות © 2024 M.M.H

---

**Made with ❤️ for M.M.H Delivery Services**
