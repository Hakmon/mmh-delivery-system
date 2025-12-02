# M.M.H Delivery Management System - Frontend

## 📋 תיאור
אפליקציית Desktop מתקדמת לניהול מערכת שליחויות עם ממשק משתמש מקצועי.

## 🚀 טכנולוגיות
- **React 18** - ספריית UI
- **Material-UI (MUI) v5** - עיצוב ו-Components
- **Zustand** - State Management
- **React Router v6** - ניתוב
- **Axios** - HTTP Client
- **Socket.IO Client** - WebSocket בזמן אמת
- **Framer Motion** - אנימציות
- **Electron** (אופציונלי) - אפליקציית Desktop

## 📦 התקנה

### 1. התקנת תלויות
```bash
npm install
```

### 2. הגדרת משתני סביבה
```bash
cp .env.example .env
```

ערוך את קובץ `.env`:
```
REACT_APP_API_URL=http://localhost:5000
```

### 3. הפעלת האפליקציה

**מצב Development (Web):**
```bash
npm start
```

האפליקציה תיפתח ב: `http://localhost:3000`

**מצב Electron (Desktop):**
```bash
npm run electron-dev
```

## 🏗️ מבנה הפרויקט

```
frontend/
├── public/              # קבצים סטטיים
├── src/
│   ├── components/      # קומפוננטות משותפות
│   │   └── Layout/      # Layouts (Main, Auth)
│   ├── pages/           # דפים/מסכים
│   │   ├── Auth/        # Login, Register
│   │   ├── Dashboard/   # לוח בקרה
│   │   ├── Deliveries/  # משלוחים
│   │   ├── Couriers/    # שליחים
│   │   ├── Customers/   # לקוחות
│   │   ├── Reports/     # דוחות
│   │   └── Settings/    # הגדרות
│   ├── services/        # API calls
│   │   ├── apiClient.js
│   │   ├── authService.js
│   │   ├── deliveryService.js
│   │   ├── courierService.js
│   │   ├── customerService.js
│   │   └── dashboardService.js
│   ├── store/           # State Management (Zustand)
│   │   ├── authStore.js
│   │   └── socketStore.js
│   ├── hooks/           # Custom Hooks
│   ├── utils/           # פונקציות עזר
│   ├── styles/          # סגנונות
│   ├── theme.js         # Material-UI Theme
│   ├── App.js           # קומפוננטה ראשית
│   └── index.js         # נקודת כניסה
├── .env.example         # דוגמה למשתני סביבה
└── package.json
```

## 🎨 עיצוב

### ערכת עיצוב
- **צבעים**: תכלת-כחול למיתוג, אפור-לבן לרקע
- **טיפוגרפיה**: Heebo לעברית, Inter לאנגלית
- **RTL**: תמיכה מלאה בעברית
- **אנימציות**: Fade, Slide, Hover effects

### תמיכה ב-RTL
האפליקציה תומכת מלאה בכיוון כתיבה מימין לשמאל (RTL) עם Material-UI.

## 🔌 תכונות

### ✅ מיושם
- **Authentication**: התחברות ורישום עם JWT
- **Dashboard**: לוח בקרה עם סטטיסטיקות
- **Deliveries**: ניהול מלא של משלוחים
  - רשימה עם חיפוש וסינון
  - יצירת משלוח חדש (Stepper)
  - צפייה בפרטי משלוח
  - היסטוריה וטיימליין
- **Couriers**: ניהול שליחים
  - רשימה עם כרטיסים
  - פרטי שליח מלאים
  - סטטיסטיקות וביצועים
- **Customers**: ניהול לקוחות
  - רשימה עם טבלה
  - פרטי לקוח
  - היסטוריית משלוחים
- **Reports**: דוחות פיננסיים ומתקדמים
- **Settings**: הגדרות מערכת ופרופיל
- **Real-time Updates**: WebSocket עם Socket.IO
- **Responsive**: תמיכה במובייל וטאבלט

### 🎯 תכונות מתקדמות
- State Management עם Zustand
- Animations עם Framer Motion
- Error Handling מקיף
- Loading States
- Toast Notifications
- Protected Routes

## 🔐 Authentication Flow

1. משתמש מתחבר דרך `/login`
2. Backend מחזיר JWT Token
3. Token נשמר ב-LocalStorage (דרך Zustand persist)
4. כל בקשה ל-API כוללת את ה-Token ב-Header
5. אם Token לא תקף - redirect ל-Login

## 📡 WebSocket (Real-time)

האפליקציה מתחברת ל-WebSocket עם Socket.IO:

```javascript
// Events מהשרת
- delivery_created    // משלוח חדש
- delivery_updated    // עדכון משלוח
- courier_status_changed  // שינוי סטטוס שליח
```

## 🛠️ Scripts זמינים

```bash
# Development
npm start              # הפעל Web בדפדפן
npm run electron-dev   # הפעל Desktop עם Electron

# Build
npm run build          # Build לProduction
npm run electron-build # Build Electron Desktop App

# Platform-specific builds
npm run electron-build-win    # Windows
npm run electron-build-mac    # macOS
npm run electron-build-linux  # Linux
```

## 🌐 דפדפנים נתמכים

- Chrome (מומלץ)
- Firefox
- Safari
- Edge

## 📱 Responsive Design

האפליקציה מותאמת למסכים:
- Desktop: 1920x1080+
- Laptop: 1366x768+
- Tablet: 768px+
- Mobile: 375px+

## 🔧 Troubleshooting

### בעיות נפוצות

**1. הסרבר לא מגיב**
```bash
# וודא שהBackend רץ
cd ../backend
npm run dev
```

**2. שגיאות CORS**
```bash
# וודא ש-REACT_APP_API_URL נכון ב-.env
REACT_APP_API_URL=http://localhost:5000
```

**3. בעיות התקנה**
```bash
# נקה cache והתקן מחדש
rm -rf node_modules package-lock.json
npm install
```

## 📚 למידה נוספת

- [React Documentation](https://react.dev)
- [Material-UI](https://mui.com)
- [Zustand](https://github.com/pmndrs/zustand)
- [React Router](https://reactrouter.com)
- [Electron](https://www.electronjs.org)

## 👨‍💻 Development Tips

### הוספת דף חדש
1. צור קומפוננטה ב-`src/pages/`
2. הוסף Route ב-`App.js`
3. הוסף קישור ב-`MainLayout.js` (אם נדרש)

### הוספת Service חדש
1. צור קובץ ב-`src/services/`
2. השתמש ב-`apiClient` לבקשות
3. החזר את הdata מהתגובה

### הוספת Store
1. צור קובץ ב-`src/store/`
2. השתמש ב-`create` של Zustand
3. ייבא והשתמש בקומפוננטות

## 🚀 Production Deployment

### Build
```bash
npm run build
```

הקבצים יישמרו ב-`build/`

### Electron Package
```bash
npm run electron-build
```

הקבצים יישמרו ב-`dist/`

## 📄 License

Proprietary - M.M.H © 2024
