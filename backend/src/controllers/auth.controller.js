import User from '../models/User.js';
import { generateToken } from '../middleware/auth.js';

// רישום משתמש חדש
export const register = async (req, res) => {
  try {
    const { username, email, password, full_name, phone, role } = req.body;

    // בדיקה אם המשתמש קיים
    const existingUser = await User.findByUsername(username);
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Username already exists',
      });
    }

    const existingEmail = await User.findByEmail(email);
    if (existingEmail) {
      return res.status(400).json({
        success: false,
        message: 'Email already exists',
      });
    }

    // יצירת משתמש חדש
    const user = await User.create({
      username,
      email,
      password,
      full_name,
      phone,
      role: role || 'user',
    });

    // יצירת Token
    const token = generateToken(user.id, user.role);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          full_name: user.full_name,
          role: user.role,
        },
        token,
      },
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed',
      error: error.message,
    });
  }
};

// התחברות
export const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // מציאת משתמש
    const user = await User.findByUsername(username);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    // בדיקת סיסמה
    const isPasswordValid = await User.verifyPassword(password, user.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    // בדיקה אם המשתמש פעיל
    if (!user.is_active) {
      return res.status(403).json({
        success: false,
        message: 'User account is inactive',
      });
    }

    // עדכון זמן התחברות אחרון
    await User.updateLastLogin(user.id);

    // יצירת Token
    const token = generateToken(user.id, user.role);

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          full_name: user.full_name,
          role: user.role,
          avatar_url: user.avatar_url,
        },
        token,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed',
      error: error.message,
    });
  }
};

// קבלת פרופיל משתמש מחובר
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.json({
      success: true,
      data: {
        id: user.id,
        username: user.username,
        email: user.email,
        full_name: user.full_name,
        phone: user.phone,
        role: user.role,
        avatar_url: user.avatar_url,
        last_login: user.last_login,
        created_at: user.created_at,
      },
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get profile',
      error: error.message,
    });
  }
};

// עדכון פרופיל
export const updateProfile = async (req, res) => {
  try {
    const { full_name, phone, email } = req.body;

    const updatedUser = await User.update(req.user.id, {
      full_name,
      phone,
      email,
    });

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: updatedUser,
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
      error: error.message,
    });
  }
};

// שינוי סיסמה
export const changePassword = async (req, res) => {
  try {
    const { current_password, new_password } = req.body;

    // קבלת משתמש עם סיסמה מה-DB
    const user = await User.findByUsername(req.user.username);

    // אימות סיסמה נוכחית
    const isPasswordValid = await User.verifyPassword(current_password, user.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect',
      });
    }

    // עדכון סיסמה
    await User.updatePassword(req.user.id, new_password);

    res.json({
      success: true,
      message: 'Password changed successfully',
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to change password',
      error: error.message,
    });
  }
};

// התנתקות (אופציונלי - אם משתמשים ב-Token Blacklist)
export const logout = async (req, res) => {
  try {
    // כאן ניתן להוסיף לוגיקה של Token blacklist
    res.json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Logout failed',
      error: error.message,
    });
  }
};

export default {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword,
  logout,
};
