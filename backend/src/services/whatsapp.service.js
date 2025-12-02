import axios from 'axios';
import config from '../config/config.js';
import { query } from '../config/database.js';

class WhatsAppService {
  constructor() {
    this.baseUrl = config.whatsapp.baseUrl;
    this.apiKey = config.whatsapp.apiKey;
    this.phone = config.whatsapp.phone;
    this.groupId = config.whatsapp.groupId;
  }

  // Headers לבקשות API
  getHeaders() {
    return {
      'Authorization': `Bearer ${this.apiKey}`,
      'Content-Type': 'application/json',
    };
  }

  // שליחת הודעה לקבוצה
  async sendToGroup(message, buttons = null) {
    try {
      const payload = {
        typing_time: 0,
        to: this.groupId,
        body: message,
      };

      // הוספת כפתורים אם קיימים
      if (buttons && buttons.length > 0) {
        payload.buttons = buttons.map((btn, index) => ({
          type: 'reply',
          reply: {
            id: btn.id || `btn_${index}`,
            title: btn.title,
          },
        }));
      }

      const response = await axios.post(
        `${this.baseUrl}/messages/text`,
        payload,
        { headers: this.getHeaders() }
      );

      return {
        success: true,
        messageId: response.data.id,
        data: response.data,
      };
    } catch (error) {
      console.error('Error sending WhatsApp group message:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || error.message,
      };
    }
  }

  // שליחת הודעה פרטית לשליח
  async sendPrivateMessage(phone, message) {
    try {
      // ניקוי וטיוב מספר טלפון
      const cleanPhone = phone.replace(/[^0-9]/g, '');
      const formattedPhone = cleanPhone.startsWith('972') ? cleanPhone : `972${cleanPhone}`;

      const payload = {
        typing_time: 0,
        to: `${formattedPhone}@s.whatsapp.net`,
        body: message,
      };

      const response = await axios.post(
        `${this.baseUrl}/messages/text`,
        payload,
        { headers: this.getHeaders() }
      );

      return {
        success: true,
        messageId: response.data.id,
        data: response.data,
      };
    } catch (error) {
      console.error('Error sending private WhatsApp message:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || error.message,
      };
    }
  }

  // פרסום משלוח חדש לקבוצה
  async announceDelivery(delivery) {
    const message = this.formatDeliveryAnnouncement(delivery);
    
    const buttons = [
      { id: `claim_${delivery.id}`, title: '✅ אני לוקח' },
      { id: `details_${delivery.id}`, title: '📋 פרטים נוספים' },
    ];

    const result = await this.sendToGroup(message, buttons);

    // שמירה ב-DB
    if (result.success) {
      await this.saveMessage({
        delivery_id: delivery.id,
        message_type: 'announcement',
        message_text: message,
        message_id: result.messageId,
        status: 'sent',
      });
    }

    return result;
  }

  // עיצוב הודעת פרסום משלוח
  formatDeliveryAnnouncement(delivery) {
    const urgencyEmoji = delivery.urgency === 'express' ? '🔴⚡' : 
                        delivery.urgency === 'urgent' ? '🟡' : '🟢';

    return `${urgencyEmoji} *משלוח חדש - ${delivery.delivery_number}*

📍 *מוצא:* ${delivery.pickup_city || ''} - ${delivery.pickup_address}
📍 *יעד:* ${delivery.delivery_city || ''} - ${delivery.delivery_address}

📏 *מרחק:* ${delivery.distance_km} ק"מ
📦 *גודל חבילה:* ${this.translatePackageSize(delivery.package_size)}
🚗 *רכב נדרש:* ${this.translateVehicleType(delivery.vehicle_type_required)}

💰 *תשלום לשליח:* ₪${delivery.courier_payment}
⏰ *זמן איסוף:* ${delivery.scheduled_pickup ? this.formatDateTime(delivery.scheduled_pickup) : 'מיידי'}

${delivery.special_instructions ? `📝 *הוראות:* ${delivery.special_instructions}` : ''}

💬 *לקיחת המשלוח - לחץ על הכפתור למטה*`;
  }

  // שליחת אישור הקצאה לשליח
  async sendAssignmentConfirmation(delivery, courier) {
    const message = `✅ *המשלוח הוקצה אליך!*

🔢 *מספר משלוח:* ${delivery.delivery_number}

📍 *פרטי איסוף:*
כתובת: ${delivery.pickup_address}
${delivery.pickup_contact_name ? `איש קשר: ${delivery.pickup_contact_name}` : ''}
${delivery.pickup_contact_phone ? `טלפון: ${delivery.pickup_contact_phone}` : ''}

📍 *פרטי מסירה:*
כתובת: ${delivery.delivery_address}
${delivery.delivery_contact_name ? `איש קשר: ${delivery.delivery_contact_name}` : ''}
${delivery.delivery_contact_phone ? `טלפון: ${delivery.delivery_contact_phone}` : ''}

📦 *פרטי חבילה:*
${delivery.package_description || 'לא צוין'}

💰 *תשלום:* ₪${delivery.courier_payment}

${delivery.notes ? `📝 *הערות:* ${delivery.notes}` : ''}

🚀 *בהצלחה!*`;

    const result = await this.sendPrivateMessage(courier.phone, message);

    // שמירה ב-DB
    if (result.success) {
      await this.saveMessage({
        delivery_id: delivery.id,
        courier_id: courier.id,
        message_type: 'confirmation',
        message_text: message,
        message_id: result.messageId,
        status: 'sent',
      });
    }

    return result;
  }

  // שליחת תזכורת
  async sendReminder(delivery, courier) {
    const message = `⏰ *תזכורת - משלוח ממתין*

מספר משלוח: ${delivery.delivery_number}
איסוף מ: ${delivery.pickup_address}
${delivery.scheduled_pickup ? `זמן מתוכנן: ${this.formatDateTime(delivery.scheduled_pickup)}` : ''}

אנא עדכן סטטוס המשלוח במערכת.`;

    return await this.sendPrivateMessage(courier.phone, message);
  }

  // שליחת עדכון ללקוח
  async sendCustomerUpdate(phone, message) {
    return await this.sendPrivateMessage(phone, message);
  }

  // שליחת הודעת "השליח בדרך" ללקוח
  async notifyCustomerCourierEnRoute(delivery, courier) {
    if (!delivery.delivery_contact_phone) return { success: false, error: 'No customer phone' };

    const message = `🚚 *השליח בדרך אליך!*

שלום ${delivery.delivery_contact_name || 'לקוח יקר'},

השליח ${courier.full_name} כבר בדרך למען:
${delivery.delivery_address}

משוער הגעה: כ-${delivery.estimated_duration || 30} דקות

תודה שבחרת ב-M.M.H! 🙂`;

    return await this.sendPrivateMessage(delivery.delivery_contact_phone, message);
  }

  // פונקציות עזר
  translatePackageSize(size) {
    const sizes = {
      small: 'קטן',
      medium: 'בינוני',
      large: 'גדול',
      xlarge: 'ענק',
    };
    return sizes[size] || size;
  }

  translateVehicleType(type) {
    const types = {
      motorcycle: 'אופנוע',
      car: 'רכב',
      van: 'מסחרי',
      truck: 'משאית',
    };
    return types[type] || type;
  }

  formatDateTime(dateTime) {
    const date = new Date(dateTime);
    return date.toLocaleString('he-IL', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  // שמירת הודעה ב-DB
  async saveMessage(messageData) {
    const sql = `
      INSERT INTO whatsapp_messages (
        delivery_id, courier_id, message_type, 
        message_text, message_id, status
      )
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;

    const result = await query(sql, [
      messageData.delivery_id,
      messageData.courier_id || null,
      messageData.message_type,
      messageData.message_text,
      messageData.message_id,
      messageData.status || 'sent',
    ]);

    return result.rows[0];
  }

  // עדכון סטטוס הודעה
  async updateMessageStatus(messageId, status) {
    const statusField = status === 'delivered' ? 'delivered_at' : 
                       status === 'read' ? 'read_at' : null;

    let sql = `UPDATE whatsapp_messages SET status = $1`;
    
    if (statusField) {
      sql += `, ${statusField} = CURRENT_TIMESTAMP`;
    }
    
    sql += ` WHERE message_id = $2 RETURNING *`;

    const result = await query(sql, [status, messageId]);
    return result.rows[0];
  }

  // בדיקת חיבור ל-API
  async testConnection() {
    try {
      const response = await axios.get(
        `${this.baseUrl}/settings`,
        { headers: this.getHeaders() }
      );

      return {
        success: true,
        connected: true,
        data: response.data,
      };
    } catch (error) {
      console.error('WhatsApp API connection test failed:', error.message);
      return {
        success: false,
        connected: false,
        error: error.message,
      };
    }
  }
}

export default new WhatsAppService();
