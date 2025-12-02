import { query } from '../config/database.js';
import bcrypt from 'bcryptjs';

class User {
  // יצירת משתמש חדש
  static async create(userData) {
    const { username, email, password, full_name, role = 'user', phone } = userData;
    
    // Hash password
    const password_hash = await bcrypt.hash(password, 10);
    
    const sql = `
      INSERT INTO users (username, email, password_hash, full_name, role, phone)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, username, email, full_name, role, phone, avatar_url, is_active, created_at
    `;
    
    const result = await query(sql, [username, email, password_hash, full_name, role, phone]);
    return result.rows[0];
  }

  // מציאת משתמש לפי ID
  static async findById(id) {
    const sql = `
      SELECT id, username, email, full_name, role, phone, avatar_url, 
             is_active, last_login, created_at, updated_at
      FROM users
      WHERE id = $1
    `;
    
    const result = await query(sql, [id]);
    return result.rows[0];
  }

  // מציאת משתמש לפי username
  static async findByUsername(username) {
    const sql = `
      SELECT id, username, email, password_hash, full_name, role, phone, 
             avatar_url, is_active, last_login, created_at
      FROM users
      WHERE username = $1
    `;
    
    const result = await query(sql, [username]);
    return result.rows[0];
  }

  // מציאת משתמש לפי email
  static async findByEmail(email) {
    const sql = `
      SELECT id, username, email, password_hash, full_name, role, phone, 
             avatar_url, is_active, created_at
      FROM users
      WHERE email = $1
    `;
    
    const result = await query(sql, [email]);
    return result.rows[0];
  }

  // קבלת כל המשתמשים
  static async findAll(filters = {}) {
    let sql = `
      SELECT id, username, email, full_name, role, phone, avatar_url, 
             is_active, last_login, created_at, updated_at
      FROM users
      WHERE 1=1
    `;
    const params = [];
    let paramCount = 1;

    if (filters.role) {
      sql += ` AND role = $${paramCount}`;
      params.push(filters.role);
      paramCount++;
    }

    if (filters.is_active !== undefined) {
      sql += ` AND is_active = $${paramCount}`;
      params.push(filters.is_active);
      paramCount++;
    }

    sql += ' ORDER BY created_at DESC';

    const result = await query(sql, params);
    return result.rows;
  }

  // עדכון משתמש
  static async update(id, updateData) {
    const fields = [];
    const values = [];
    let paramCount = 1;

    Object.keys(updateData).forEach((key) => {
      if (key !== 'id' && key !== 'password' && updateData[key] !== undefined) {
        fields.push(`${key} = $${paramCount}`);
        values.push(updateData[key]);
        paramCount++;
      }
    });

    if (fields.length === 0) {
      throw new Error('No fields to update');
    }

    values.push(id);
    const sql = `
      UPDATE users
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${paramCount}
      RETURNING id, username, email, full_name, role, phone, avatar_url, 
                is_active, last_login, created_at, updated_at
    `;

    const result = await query(sql, values);
    return result.rows[0];
  }

  // עדכון סיסמה
  static async updatePassword(id, newPassword) {
    const password_hash = await bcrypt.hash(newPassword, 10);
    
    const sql = `
      UPDATE users
      SET password_hash = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING id
    `;
    
    const result = await query(sql, [password_hash, id]);
    return result.rows[0];
  }

  // עדכון זמן התחברות אחרון
  static async updateLastLogin(id) {
    const sql = `
      UPDATE users
      SET last_login = CURRENT_TIMESTAMP
      WHERE id = $1
    `;
    
    await query(sql, [id]);
  }

  // מחיקת משתמש (Soft delete)
  static async delete(id) {
    const sql = `
      UPDATE users
      SET is_active = false, updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING id
    `;
    
    const result = await query(sql, [id]);
    return result.rows[0];
  }

  // אימות סיסמה
  static async verifyPassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  // ספירת משתמשים
  static async count(filters = {}) {
    let sql = 'SELECT COUNT(*) FROM users WHERE 1=1';
    const params = [];
    let paramCount = 1;

    if (filters.role) {
      sql += ` AND role = $${paramCount}`;
      params.push(filters.role);
      paramCount++;
    }

    if (filters.is_active !== undefined) {
      sql += ` AND is_active = $${paramCount}`;
      params.push(filters.is_active);
    }

    const result = await query(sql, params);
    return parseInt(result.rows[0].count);
  }
}

export default User;
