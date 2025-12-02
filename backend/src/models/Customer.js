import { query } from '../config/database.js';

class Customer {
  // יצירת לקוח חדש
  static async create(customerData) {
    const {
      full_name,
      company_name,
      phone,
      email,
      address,
      city,
      is_vip = false,
      discount_rate = 0,
      notes
    } = customerData;

    const sql = `
      INSERT INTO customers (
        full_name, company_name, phone, email, address, city,
        is_vip, discount_rate, notes
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;

    const result = await query(sql, [
      full_name, company_name, phone, email, address, city,
      is_vip, discount_rate, notes
    ]);

    return result.rows[0];
  }

  // מציאת לקוח לפי ID
  static async findById(id) {
    const sql = 'SELECT * FROM customers WHERE id = $1';
    const result = await query(sql, [id]);
    return result.rows[0];
  }

  // מציאת לקוח לפי טלפון
  static async findByPhone(phone) {
    const sql = 'SELECT * FROM customers WHERE phone = $1';
    const result = await query(sql, [phone]);
    return result.rows[0];
  }

  // חיפוש לקוחות
  static async search(searchTerm) {
    const sql = `
      SELECT * FROM customers 
      WHERE full_name ILIKE $1 
         OR company_name ILIKE $1 
         OR phone ILIKE $1
         OR email ILIKE $1
      ORDER BY is_vip DESC, total_deliveries DESC
      LIMIT 20
    `;

    const result = await query(sql, [`%${searchTerm}%`]);
    return result.rows;
  }

  // קבלת כל הלקוחות
  static async findAll(filters = {}) {
    let sql = 'SELECT * FROM customers WHERE 1=1';
    const params = [];
    let paramCount = 1;

    if (filters.is_vip !== undefined) {
      sql += ` AND is_vip = $${paramCount}`;
      params.push(filters.is_vip);
      paramCount++;
    }

    if (filters.city) {
      sql += ` AND city = $${paramCount}`;
      params.push(filters.city);
      paramCount++;
    }

    if (filters.search) {
      sql += ` AND (full_name ILIKE $${paramCount} OR company_name ILIKE $${paramCount} OR phone ILIKE $${paramCount})`;
      params.push(`%${filters.search}%`);
      paramCount++;
    }

    // Pagination
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const offset = (page - 1) * limit;

    sql += ` ORDER BY is_vip DESC, total_deliveries DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    params.push(limit, offset);

    const result = await query(sql, params);
    return result.rows;
  }

  // עדכון לקוח
  static async update(id, updateData) {
    const fields = [];
    const values = [];
    let paramCount = 1;

    Object.keys(updateData).forEach((key) => {
      if (key !== 'id' && updateData[key] !== undefined) {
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
      UPDATE customers
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${paramCount}
      RETURNING *
    `;

    const result = await query(sql, values);
    return result.rows[0];
  }

  // עדכון סטטיסטיקות לקוח אחרי משלוח
  static async updateStatsAfterDelivery(id, deliveryPrice) {
    const sql = `
      UPDATE customers
      SET total_deliveries = total_deliveries + 1,
          total_spent = total_spent + $1,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *
    `;

    const result = await query(sql, [deliveryPrice, id]);
    return result.rows[0];
  }

  // עדכון דירוג לקוח
  static async updateRating(id) {
    const sql = `
      UPDATE customers c
      SET rating = (
        SELECT COALESCE(AVG(rating), 0)
        FROM ratings
        WHERE customer_id = c.id
      )
      WHERE id = $1
      RETURNING *
    `;

    const result = await query(sql, [id]);
    return result.rows[0];
  }

  // קבלת היסטוריית משלוחים של לקוח
  static async getDeliveryHistory(id, limit = 20) {
    const sql = `
      SELECT d.*, c.full_name as courier_name
      FROM deliveries d
      LEFT JOIN couriers c ON d.courier_id = c.id
      WHERE d.customer_id = $1
      ORDER BY d.created_at DESC
      LIMIT $2
    `;

    const result = await query(sql, [id, limit]);
    return result.rows;
  }

  // קבלת סטטיסטיקות לקוח
  static async getStats(id, period = 'all') {
    let periodCondition = '1=1';
    
    if (period === 'today') {
      periodCondition = "DATE(created_at) = CURRENT_DATE";
    } else if (period === 'week') {
      periodCondition = "created_at >= CURRENT_DATE - INTERVAL '7 days'";
    } else if (period === 'month') {
      periodCondition = "created_at >= CURRENT_DATE - INTERVAL '30 days'";
    }

    const sql = `
      SELECT 
        COUNT(*) as total_deliveries,
        COUNT(CASE WHEN status = 'delivered' THEN 1 END) as completed,
        COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as cancelled,
        COALESCE(SUM(customer_price), 0) as total_spent,
        COALESCE(AVG(customer_price), 0) as avg_delivery_price
      FROM deliveries
      WHERE customer_id = $1 AND ${periodCondition}
    `;

    const result = await query(sql, [id]);
    return result.rows[0];
  }

  // קבלת Top לקוחות
  static async getTopCustomers(limit = 10) {
    const sql = `
      SELECT 
        c.*,
        COUNT(d.id) as month_deliveries,
        COALESCE(SUM(d.customer_price), 0) as month_spent
      FROM customers c
      LEFT JOIN deliveries d ON c.id = d.customer_id 
        AND d.created_at >= CURRENT_DATE - INTERVAL '30 days'
      GROUP BY c.id
      ORDER BY c.is_vip DESC, month_spent DESC, c.total_spent DESC
      LIMIT $1
    `;

    const result = await query(sql, [limit]);
    return result.rows;
  }

  // מחיקת לקוח
  static async delete(id) {
    const sql = 'DELETE FROM customers WHERE id = $1 RETURNING id';
    const result = await query(sql, [id]);
    return result.rows[0];
  }

  // ספירת לקוחות
  static async count(filters = {}) {
    let sql = 'SELECT COUNT(*) FROM customers WHERE 1=1';
    const params = [];
    let paramCount = 1;

    if (filters.is_vip !== undefined) {
      sql += ` AND is_vip = $${paramCount}`;
      params.push(filters.is_vip);
    }

    const result = await query(sql, params);
    return parseInt(result.rows[0].count);
  }

  // קידום לVIP
  static async promoteToVIP(id, discount_rate = 10) {
    const sql = `
      UPDATE customers
      SET is_vip = true,
          discount_rate = $1,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *
    `;

    const result = await query(sql, [discount_rate, id]);
    return result.rows[0];
  }
}

export default Customer;
