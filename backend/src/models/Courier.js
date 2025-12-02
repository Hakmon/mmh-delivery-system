import { query } from '../config/database.js';

class Courier {
  // יצירת שליח חדש
  static async create(courierData) {
    const {
      full_name,
      phone,
      whatsapp_phone,
      email,
      vehicle_type,
      license_plate,
      commission_rate = 0,
      notes
    } = courierData;

    const sql = `
      INSERT INTO couriers (
        full_name, phone, whatsapp_phone, email, vehicle_type, 
        license_plate, commission_rate, notes
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;

    const result = await query(sql, [
      full_name, phone, whatsapp_phone, email, vehicle_type,
      license_plate, commission_rate, notes
    ]);

    return result.rows[0];
  }

  // מציאת שליח לפי ID
  static async findById(id) {
    const sql = 'SELECT * FROM couriers WHERE id = $1';
    const result = await query(sql, [id]);
    return result.rows[0];
  }

  // מציאת שליח לפי טלפון
  static async findByPhone(phone) {
    const sql = 'SELECT * FROM couriers WHERE phone = $1 OR whatsapp_phone = $1';
    const result = await query(sql, [phone]);
    return result.rows[0];
  }

  // קבלת כל השליחים
  static async findAll(filters = {}) {
    let sql = 'SELECT * FROM couriers WHERE 1=1';
    const params = [];
    let paramCount = 1;

    if (filters.status) {
      sql += ` AND status = $${paramCount}`;
      params.push(filters.status);
      paramCount++;
    }

    if (filters.vehicle_type) {
      sql += ` AND vehicle_type = $${paramCount}`;
      params.push(filters.vehicle_type);
      paramCount++;
    }

    if (filters.is_blacklisted !== undefined) {
      sql += ` AND is_blacklisted = $${paramCount}`;
      params.push(filters.is_blacklisted);
      paramCount++;
    }

    if (filters.search) {
      sql += ` AND (full_name ILIKE $${paramCount} OR phone ILIKE $${paramCount})`;
      params.push(`%${filters.search}%`);
      paramCount++;
    }

    sql += ' ORDER BY created_at DESC';

    const result = await query(sql, params);
    return result.rows;
  }

  // קבלת שליחים פנויים
  static async findAvailable(vehicle_type = null) {
    let sql = `
      SELECT * FROM couriers 
      WHERE status = 'available' 
      AND is_blacklisted = false
    `;
    
    const params = [];
    if (vehicle_type) {
      sql += ' AND vehicle_type = $1';
      params.push(vehicle_type);
    }

    sql += ' ORDER BY rating DESC, total_deliveries DESC';

    const result = await query(sql, params);
    return result.rows;
  }

  // עדכון שליח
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
      UPDATE couriers
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${paramCount}
      RETURNING *
    `;

    const result = await query(sql, values);
    return result.rows[0];
  }

  // עדכון סטטוס שליח
  static async updateStatus(id, status) {
    const sql = `
      UPDATE couriers
      SET status = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *
    `;

    const result = await query(sql, [status, id]);
    return result.rows[0];
  }

  // עדכון דירוג שליח
  static async updateRating(id) {
    const sql = `
      UPDATE couriers c
      SET rating = (
        SELECT COALESCE(AVG(rating), 0)
        FROM ratings
        WHERE courier_id = c.id
      )
      WHERE id = $1
      RETURNING *
    `;

    const result = await query(sql, [id]);
    return result.rows[0];
  }

  // עדכון מונה משלוחים
  static async incrementDeliveryCount(id, type = 'completed') {
    const field = type === 'completed' ? 'completed_deliveries' : 'cancelled_deliveries';
    
    const sql = `
      UPDATE couriers
      SET ${field} = ${field} + 1,
          total_deliveries = total_deliveries + 1,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING *
    `;

    const result = await query(sql, [id]);
    return result.rows[0];
  }

  // הוספה/הסרה מרשימה שחורה
  static async toggleBlacklist(id, reason = null) {
    const courier = await this.findById(id);
    const newStatus = !courier.is_blacklisted;

    const sql = `
      UPDATE couriers
      SET is_blacklisted = $1,
          blacklist_reason = $2,
          status = CASE WHEN $1 = true THEN 'blocked' ELSE 'available' END,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $3
      RETURNING *
    `;

    const result = await query(sql, [newStatus, reason, id]);
    return result.rows[0];
  }

  // קבלת סטטיסטיקות שליח
  static async getStats(id, period = 'month') {
    const periodCondition = period === 'today' 
      ? "DATE(created_at) = CURRENT_DATE"
      : period === 'week'
      ? "created_at >= CURRENT_DATE - INTERVAL '7 days'"
      : "created_at >= CURRENT_DATE - INTERVAL '30 days'";

    const sql = `
      SELECT 
        COUNT(*) as total_deliveries,
        COUNT(CASE WHEN status = 'delivered' THEN 1 END) as completed,
        COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as cancelled,
        COALESCE(SUM(courier_payment), 0) as total_earned,
        COALESCE(AVG(EXTRACT(EPOCH FROM (delivered_at - picked_up_at))/60), 0) as avg_delivery_time
      FROM deliveries
      WHERE courier_id = $1 AND ${periodCondition}
    `;

    const result = await query(sql, [id]);
    return result.rows[0];
  }

  // מחיקת שליח
  static async delete(id) {
    const sql = 'DELETE FROM couriers WHERE id = $1 RETURNING id';
    const result = await query(sql, [id]);
    return result.rows[0];
  }

  // ספירת שליחים
  static async count(filters = {}) {
    let sql = 'SELECT COUNT(*) FROM couriers WHERE 1=1';
    const params = [];
    let paramCount = 1;

    if (filters.status) {
      sql += ` AND status = $${paramCount}`;
      params.push(filters.status);
      paramCount++;
    }

    if (filters.is_blacklisted !== undefined) {
      sql += ` AND is_blacklisted = $${paramCount}`;
      params.push(filters.is_blacklisted);
    }

    const result = await query(sql, params);
    return parseInt(result.rows[0].count);
  }

  // קבלת Top שליחים
  static async getTopCouriers(limit = 10) {
    const sql = `
      SELECT 
        c.*,
        COUNT(d.id) as month_deliveries,
        COALESCE(SUM(d.courier_payment), 0) as month_earnings
      FROM couriers c
      LEFT JOIN deliveries d ON c.id = d.courier_id 
        AND d.created_at >= CURRENT_DATE - INTERVAL '30 days'
        AND d.status = 'delivered'
      WHERE c.is_blacklisted = false
      GROUP BY c.id
      ORDER BY c.rating DESC, month_deliveries DESC
      LIMIT $1
    `;

    const result = await query(sql, [limit]);
    return result.rows;
  }
}

export default Courier;
