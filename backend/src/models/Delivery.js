import { query, transaction } from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

class Delivery {
  // יצירת מספר משלוח ייחודי
  static generateDeliveryNumber() {
    const prefix = 'MMH';
    const timestamp = Date.now().toString().slice(-8);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `${prefix}${timestamp}${random}`;
  }

  // יצירת משלוח חדש
  static async create(deliveryData, userId) {
    const delivery_number = this.generateDeliveryNumber();
    
    const {
      customer_id,
      pickup_address,
      pickup_city,
      pickup_lat,
      pickup_lng,
      pickup_contact_name,
      pickup_contact_phone,
      delivery_address,
      delivery_city,
      delivery_lat,
      delivery_lng,
      delivery_contact_name,
      delivery_contact_phone,
      package_size,
      package_weight,
      package_description,
      package_value,
      delivery_type,
      vehicle_type_required,
      urgency = 'normal',
      distance_km,
      estimated_duration,
      scheduled_pickup,
      scheduled_delivery,
      customer_price,
      courier_payment,
      commission,
      profit,
      notes,
      special_instructions
    } = deliveryData;

    const sql = `
      INSERT INTO deliveries (
        delivery_number, customer_id, created_by,
        pickup_address, pickup_city, pickup_lat, pickup_lng,
        pickup_contact_name, pickup_contact_phone,
        delivery_address, delivery_city, delivery_lat, delivery_lng,
        delivery_contact_name, delivery_contact_phone,
        package_size, package_weight, package_description, package_value,
        delivery_type, vehicle_type_required, urgency,
        distance_km, estimated_duration,
        scheduled_pickup, scheduled_delivery,
        customer_price, courier_payment, commission, profit,
        notes, special_instructions
      )
      VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15,
        $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32
      )
      RETURNING *
    `;

    const result = await query(sql, [
      delivery_number, customer_id, userId,
      pickup_address, pickup_city, pickup_lat, pickup_lng,
      pickup_contact_name, pickup_contact_phone,
      delivery_address, delivery_city, delivery_lat, delivery_lng,
      delivery_contact_name, delivery_contact_phone,
      package_size, package_weight, package_description, package_value,
      delivery_type, vehicle_type_required, urgency,
      distance_km, estimated_duration,
      scheduled_pickup, scheduled_delivery,
      customer_price, courier_payment, commission, profit,
      notes, special_instructions
    ]);

    // יצירת רשומה ראשונה בהיסטוריה
    await this.addHistory(result.rows[0].id, 'pending', 'משלוח נוצר', userId);

    return result.rows[0];
  }

  // מציאת משלוח לפי ID
  static async findById(id) {
    const sql = `
      SELECT 
        d.*,
        c.full_name as customer_name,
        c.phone as customer_phone,
        c.company_name as customer_company,
        co.full_name as courier_name,
        co.phone as courier_phone,
        co.vehicle_type as courier_vehicle,
        u.full_name as created_by_name
      FROM deliveries d
      LEFT JOIN customers c ON d.customer_id = c.id
      LEFT JOIN couriers co ON d.courier_id = co.id
      LEFT JOIN users u ON d.created_by = u.id
      WHERE d.id = $1
    `;

    const result = await query(sql, [id]);
    return result.rows[0];
  }

  // מציאת משלוח לפי מספר משלוח
  static async findByDeliveryNumber(delivery_number) {
    const sql = `
      SELECT 
        d.*,
        c.full_name as customer_name,
        co.full_name as courier_name
      FROM deliveries d
      LEFT JOIN customers c ON d.customer_id = c.id
      LEFT JOIN couriers co ON d.courier_id = co.id
      WHERE d.delivery_number = $1
    `;

    const result = await query(sql, [delivery_number]);
    return result.rows[0];
  }

  // קבלת כל המשלוחים עם פילטרים
  static async findAll(filters = {}) {
    let sql = `
      SELECT 
        d.*,
        c.full_name as customer_name,
        c.phone as customer_phone,
        co.full_name as courier_name,
        co.phone as courier_phone
      FROM deliveries d
      LEFT JOIN customers c ON d.customer_id = c.id
      LEFT JOIN couriers co ON d.courier_id = co.id
      WHERE 1=1
    `;
    
    const params = [];
    let paramCount = 1;

    // פילטר לפי סטטוס
    if (filters.status) {
      if (Array.isArray(filters.status)) {
        sql += ` AND d.status = ANY($${paramCount}::text[])`;
        params.push(filters.status);
      } else {
        sql += ` AND d.status = $${paramCount}`;
        params.push(filters.status);
      }
      paramCount++;
    }

    // פילטר לפי לקוח
    if (filters.customer_id) {
      sql += ` AND d.customer_id = $${paramCount}`;
      params.push(filters.customer_id);
      paramCount++;
    }

    // פילטר לפי שליח
    if (filters.courier_id) {
      sql += ` AND d.courier_id = $${paramCount}`;
      params.push(filters.courier_id);
      paramCount++;
    }

    // פילטר לפי סוג משלוח
    if (filters.delivery_type) {
      sql += ` AND d.delivery_type = $${paramCount}`;
      params.push(filters.delivery_type);
      paramCount++;
    }

    // פילטר לפי תאריכים
    if (filters.date_from) {
      sql += ` AND DATE(d.created_at) >= $${paramCount}`;
      params.push(filters.date_from);
      paramCount++;
    }

    if (filters.date_to) {
      sql += ` AND DATE(d.created_at) <= $${paramCount}`;
      params.push(filters.date_to);
      paramCount++;
    }

    // חיפוש
    if (filters.search) {
      sql += ` AND (
        d.delivery_number ILIKE $${paramCount} OR
        d.pickup_address ILIKE $${paramCount} OR
        d.delivery_address ILIKE $${paramCount} OR
        c.full_name ILIKE $${paramCount} OR
        co.full_name ILIKE $${paramCount}
      )`;
      params.push(`%${filters.search}%`);
      paramCount++;
    }

    // מיון
    const sortBy = filters.sort_by || 'created_at';
    const sortOrder = filters.sort_order || 'DESC';
    sql += ` ORDER BY d.${sortBy} ${sortOrder}`;

    // Pagination
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const offset = (page - 1) * limit;

    sql += ` LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    params.push(limit, offset);

    const result = await query(sql, params);
    return result.rows;
  }

  // קבלת משלוחים פעילים
  static async getActive() {
    const sql = `
      SELECT 
        d.*,
        c.full_name as customer_name,
        co.full_name as courier_name,
        co.phone as courier_phone
      FROM deliveries d
      LEFT JOIN customers c ON d.customer_id = c.id
      LEFT JOIN couriers co ON d.courier_id = co.id
      WHERE d.status IN ('pending', 'assigned', 'picked_up', 'in_transit')
      ORDER BY d.urgency DESC, d.created_at ASC
    `;

    const result = await query(sql);
    return result.rows;
  }

  // עדכון משלוח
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
      UPDATE deliveries
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${paramCount}
      RETURNING *
    `;

    const result = await query(sql, values);
    return result.rows[0];
  }

  // הקצאת משלוח לשליח
  static async assignToCourier(id, courierId, userId) {
    return await transaction(async (client) => {
      // עדכון המשלוח
      const updateSql = `
        UPDATE deliveries
        SET courier_id = $1,
            status = 'assigned',
            assigned_at = CURRENT_TIMESTAMP,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
        RETURNING *
      `;
      
      const deliveryResult = await client.query(updateSql, [courierId, id]);

      // עדכון סטטוס השליח
      await client.query(
        "UPDATE couriers SET status = 'busy' WHERE id = $1",
        [courierId]
      );

      // הוספה להיסטוריה
      await client.query(
        `INSERT INTO delivery_history (delivery_id, status, notes, created_by)
         VALUES ($1, 'assigned', 'המשלוח הוקצה לשליח', $2)`,
        [id, userId]
      );

      return deliveryResult.rows[0];
    });
  }

  // עדכון סטטוס משלוח
  static async updateStatus(id, status, notes, userId) {
    const statusTimestamps = {
      'picked_up': 'picked_up_at',
      'delivered': 'delivered_at',
    };

    let extraFields = '';
    if (statusTimestamps[status]) {
      extraFields = `, ${statusTimestamps[status]} = CURRENT_TIMESTAMP`;
    }

    const sql = `
      UPDATE deliveries
      SET status = $1 ${extraFields}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *
    `;

    const result = await query(sql, [status, id]);

    // הוספה להיסטוריה
    await this.addHistory(id, status, notes, userId);

    // אם המשלוח הושלם - עדכון סטטוס השליח
    if (status === 'delivered') {
      const delivery = result.rows[0];
      if (delivery.courier_id) {
        await query(
          "UPDATE couriers SET status = 'available' WHERE id = $1",
          [delivery.courier_id]
        );
      }
    }

    return result.rows[0];
  }

  // הוספת רשומה להיסטוריה
  static async addHistory(deliveryId, status, notes, userId, location = null) {
    const sql = `
      INSERT INTO delivery_history (
        delivery_id, status, notes, created_by, 
        location_lat, location_lng
      )
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;

    const result = await query(sql, [
      deliveryId,
      status,
      notes,
      userId,
      location?.lat || null,
      location?.lng || null
    ]);

    return result.rows[0];
  }

  // קבלת היסטוריה של משלוח
  static async getHistory(deliveryId) {
    const sql = `
      SELECT 
        dh.*,
        u.full_name as user_name
      FROM delivery_history dh
      LEFT JOIN users u ON dh.created_by = u.id
      WHERE dh.delivery_id = $1
      ORDER BY dh.created_at ASC
    `;

    const result = await query(sql, [deliveryId]);
    return result.rows;
  }

  // ביטול משלוח
  static async cancel(id, reason, userId) {
    return await transaction(async (client) => {
      const delivery = await this.findById(id);

      // עדכון המשלוח
      const updateSql = `
        UPDATE deliveries
        SET status = 'cancelled',
            cancel_reason = $1,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
        RETURNING *
      `;
      
      const result = await client.query(updateSql, [reason, id]);

      // אם היה שליח מוקצה - עדכון סטטוס שלו
      if (delivery.courier_id) {
        await client.query(
          "UPDATE couriers SET status = 'available' WHERE id = $1",
          [delivery.courier_id]
        );
      }

      // הוספה להיסטוריה
      await client.query(
        `INSERT INTO delivery_history (delivery_id, status, notes, created_by)
         VALUES ($1, 'cancelled', $2, $3)`,
        [id, reason, userId]
      );

      return result.rows[0];
    });
  }

  // קבלת סטטיסטיקות Dashboard
  static async getDashboardStats(period = 'today') {
    let periodCondition = "DATE(created_at) = CURRENT_DATE";
    
    if (period === 'week') {
      periodCondition = "created_at >= CURRENT_DATE - INTERVAL '7 days'";
    } else if (period === 'month') {
      periodCondition = "created_at >= CURRENT_DATE - INTERVAL '30 days'";
    }

    const sql = `
      SELECT 
        COUNT(*) as total_deliveries,
        COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending,
        COUNT(CASE WHEN status = 'assigned' THEN 1 END) as assigned,
        COUNT(CASE WHEN status IN ('picked_up', 'in_transit') THEN 1 END) as in_progress,
        COUNT(CASE WHEN status = 'delivered' THEN 1 END) as delivered,
        COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as cancelled,
        COALESCE(SUM(customer_price), 0) as total_revenue,
        COALESCE(SUM(courier_payment), 0) as total_courier_payments,
        COALESCE(SUM(commission), 0) as total_commission,
        COALESCE(SUM(profit), 0) as total_profit,
        COALESCE(AVG(customer_price), 0) as avg_delivery_price
      FROM deliveries
      WHERE ${periodCondition}
    `;

    const result = await query(sql);
    return result.rows[0];
  }

  // קבלת משלוחים לפי תאריך (לגרף)
  static async getDeliveriesByDate(days = 30) {
    const sql = `
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as total,
        COUNT(CASE WHEN status = 'delivered' THEN 1 END) as delivered,
        COALESCE(SUM(profit), 0) as profit
      FROM deliveries
      WHERE created_at >= CURRENT_DATE - INTERVAL '${days} days'
      GROUP BY DATE(created_at)
      ORDER BY date ASC
    `;

    const result = await query(sql);
    return result.rows;
  }

  // דוח פיננסי מפורט
  static async getFinancialReport(startDate, endDate) {
    const sql = `
      SELECT 
        DATE(created_at) as date,
        delivery_type,
        COUNT(*) as deliveries_count,
        COALESCE(SUM(customer_price), 0) as total_revenue,
        COALESCE(SUM(courier_payment), 0) as total_courier_payment,
        COALESCE(SUM(commission), 0) as total_commission,
        COALESCE(SUM(profit), 0) as total_profit
      FROM deliveries
      WHERE DATE(created_at) BETWEEN $1 AND $2
        AND status != 'cancelled'
      GROUP BY DATE(created_at), delivery_type
      ORDER BY date DESC, delivery_type
    `;

    const result = await query(sql, [startDate, endDate]);
    return result.rows;
  }

  // עדכון תמונות אימות
  static async updateProof(id, proofType, url) {
    const field = proofType === 'pickup' ? 'pickup_proof_url' :
                  proofType === 'delivery' ? 'delivery_proof_url' :
                  'signature_url';

    const sql = `
      UPDATE deliveries
      SET ${field} = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *
    `;

    const result = await query(sql, [url, id]);
    return result.rows[0];
  }

  // מחיקת משלוח
  static async delete(id) {
    const sql = 'DELETE FROM deliveries WHERE id = $1 RETURNING id';
    const result = await query(sql, [id]);
    return result.rows[0];
  }
}

export default Delivery;
