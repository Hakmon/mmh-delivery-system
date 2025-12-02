import jwt from 'jsonwebtoken';
import config from '../config/config.js';
import User from '../models/User.js';

// אימות JWT Token
export const authenticateToken = async (req, res, next) => {
  try {
    // קבלת Token מה-Header
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token required',
      });
    }

    // אימות ה-Token
    jwt.verify(token, config.jwt.secret, async (err, decoded) => {
      if (err) {
        return res.status(403).json({
          success: false,
          message: 'Invalid or expired token',
        });
      }

      // קבלת פרטי המשתמש מה-DB
      const user = await User.findById(decoded.userId);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found',
        });
      }

      if (!user.is_active) {
        return res.status(403).json({
          success: false,
          message: 'User account is inactive',
        });
      }

      // הוספת המשתמש ל-request
      req.user = user;
      next();
    });
  } catch (error) {
    console.error('Authentication error:', error);
    return res.status(500).json({
      success: false,
      message: 'Authentication failed',
    });
  }
};

// בדיקת הרשאות לפי תפקיד
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated',
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Insufficient permissions',
        requiredRoles: roles,
        userRole: req.user.role,
      });
    }

    next();
  };
};

// יצירת JWT Token
export const generateToken = (userId, role) => {
  return jwt.sign(
    { userId, role },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );
};

// Refresh Token (אופציונלי)
export const generateRefreshToken = (userId) => {
  return jwt.sign(
    { userId },
    config.jwt.secret + '_refresh',
    { expiresIn: '30d' }
  );
};

export default {
  authenticateToken,
  authorize,
  generateToken,
  generateRefreshToken,
};
