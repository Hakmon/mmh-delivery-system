import Delivery from '../models/Delivery.js';
import Customer from '../models/Customer.js';
import Courier from '../models/Courier.js';
import whatsappService from '../services/whatsapp.service.js';
import mapsService from '../services/maps.service.js';

// יצירת משלוח חדש
export const createDelivery = async (req, res) => {
  try {
    const deliveryData = req.body;

    // חישוב מרחק וזמן אם לא סופקו
    if (!deliveryData.distance_km && deliveryData.pickup_address && deliveryData.delivery_address) {
      const distanceResult = await mapsService.calculateDistance(
        deliveryData.pickup_address,
        deliveryData.delivery_address
      );

      if (distanceResult.success) {
        deliveryData.distance_km = distanceResult.distance.km;
        deliveryData.estimated_duration = distanceResult.duration.minutes;
      }
    }

    // חישוב פיננסי אוטומטי אם לא סופק
    if (!deliveryData.courier_payment && deliveryData.customer_price) {
      const commissionRate = 20; // ברירת מחדל
      deliveryData.commission = mapsService.calculateCommission(deliveryData.customer_price, commissionRate);
      deliveryData.courier_payment = deliveryData.customer_price - deliveryData.commission;
      deliveryData.profit = deliveryData.commission;
    }

    // יצירת המשלוח
    const delivery = await Delivery.create(deliveryData, req.user.id);

    // עדכון סטטיסטיקות לקוח
    if (delivery.customer_id) {
      await Customer.updateStatsAfterDelivery(delivery.customer_id, delivery.customer_price);
    }

    res.status(201).json({
      success: true,
      message: 'Delivery created successfully',
      data: delivery,
    });
  } catch (error) {
    console.error('Create delivery error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create delivery',
      error: error.message,
    });
  }
};

// פרסום משלוח ל-WhatsApp
export const announceDelivery = async (req, res) => {
  try {
    const { id } = req.params;

    const delivery = await Delivery.findById(id);
    if (!delivery) {
      return res.status(404).json({
        success: false,
        message: 'Delivery not found',
      });
    }

    // שליחה ל-WhatsApp
    const result = await whatsappService.announceDelivery(delivery);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: 'Failed to announce delivery',
        error: result.error,
      });
    }

    res.json({
      success: true,
      message: 'Delivery announced to couriers',
      data: {
        messageId: result.messageId,
      },
    });
  } catch (error) {
    console.error('Announce delivery error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to announce delivery',
      error: error.message,
    });
  }
};

// הקצאת משלוח לשליח
export const assignDelivery = async (req, res) => {
  try {
    const { id } = req.params;
    const { courier_id } = req.body;

    const delivery = await Delivery.findById(id);
    if (!delivery) {
      return res.status(404).json({
        success: false,
        message: 'Delivery not found',
      });
    }

    const courier = await Courier.findById(courier_id);
    if (!courier) {
      return res.status(404).json({
        success: false,
        message: 'Courier not found',
      });
    }

    // הקצאה
    const updatedDelivery = await Delivery.assignToCourier(id, courier_id, req.user.id);

    // שליחת אישור ל-WhatsApp
    await whatsappService.sendAssignmentConfirmation(updatedDelivery, courier);

    res.json({
      success: true,
      message: 'Delivery assigned successfully',
      data: updatedDelivery,
    });
  } catch (error) {
    console.error('Assign delivery error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to assign delivery',
      error: error.message,
    });
  }
};

// קבלת משלוח לפי ID
export const getDeliveryById = async (req, res) => {
  try {
    const { id } = req.params;

    const delivery = await Delivery.findById(id);
    if (!delivery) {
      return res.status(404).json({
        success: false,
        message: 'Delivery not found',
      });
    }

    // קבלת היסטוריה
    const history = await Delivery.getHistory(id);

    res.json({
      success: true,
      data: {
        ...delivery,
        history,
      },
    });
  } catch (error) {
    console.error('Get delivery error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get delivery',
      error: error.message,
    });
  }
};

// קבלת כל המשלוחים עם פילטרים
export const getAllDeliveries = async (req, res) => {
  try {
    const filters = {
      status: req.query.status,
      customer_id: req.query.customer_id,
      courier_id: req.query.courier_id,
      delivery_type: req.query.delivery_type,
      date_from: req.query.date_from,
      date_to: req.query.date_to,
      search: req.query.search,
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 50,
      sort_by: req.query.sort_by || 'created_at',
      sort_order: req.query.sort_order || 'DESC',
    };

    const deliveries = await Delivery.findAll(filters);
    const total = await Delivery.count(filters);

    res.json({
      success: true,
      data: deliveries,
      pagination: {
        page: filters.page,
        limit: filters.limit,
        total,
        pages: Math.ceil(total / filters.limit),
      },
    });
  } catch (error) {
    console.error('Get all deliveries error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get deliveries',
      error: error.message,
    });
  }
};

// קבלת משלוחים פעילים
export const getActiveDeliveries = async (req, res) => {
  try {
    const deliveries = await Delivery.getActive();

    res.json({
      success: true,
      data: deliveries,
    });
  } catch (error) {
    console.error('Get active deliveries error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get active deliveries',
      error: error.message,
    });
  }
};

// עדכון משלוח
export const updateDelivery = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const delivery = await Delivery.update(id, updateData);

    if (!delivery) {
      return res.status(404).json({
        success: false,
        message: 'Delivery not found',
      });
    }

    res.json({
      success: true,
      message: 'Delivery updated successfully',
      data: delivery,
    });
  } catch (error) {
    console.error('Update delivery error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update delivery',
      error: error.message,
    });
  }
};

// עדכון סטטוס משלוח
export const updateDeliveryStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;

    const delivery = await Delivery.updateStatus(id, status, notes, req.user.id);

    if (!delivery) {
      return res.status(404).json({
        success: false,
        message: 'Delivery not found',
      });
    }

    // אם המשלוח נאסף - שליחת הודעה ללקוח
    if (status === 'picked_up' && delivery.delivery_contact_phone) {
      const courier = await Courier.findById(delivery.courier_id);
      if (courier) {
        await whatsappService.notifyCustomerCourierEnRoute(delivery, courier);
      }
    }

    res.json({
      success: true,
      message: 'Delivery status updated successfully',
      data: delivery,
    });
  } catch (error) {
    console.error('Update delivery status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update delivery status',
      error: error.message,
    });
  }
};

// ביטול משלוח
export const cancelDelivery = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    if (!reason) {
      return res.status(400).json({
        success: false,
        message: 'Cancel reason is required',
      });
    }

    const delivery = await Delivery.cancel(id, reason, req.user.id);

    if (!delivery) {
      return res.status(404).json({
        success: false,
        message: 'Delivery not found',
      });
    }

    res.json({
      success: true,
      message: 'Delivery cancelled successfully',
      data: delivery,
    });
  } catch (error) {
    console.error('Cancel delivery error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to cancel delivery',
      error: error.message,
    });
  }
};

// מחיקת משלוח (רק למנהלים)
export const deleteDelivery = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await Delivery.delete(id);

    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Delivery not found',
      });
    }

    res.json({
      success: true,
      message: 'Delivery deleted successfully',
    });
  } catch (error) {
    console.error('Delete delivery error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete delivery',
      error: error.message,
    });
  }
};

// עדכון תמונות אימות
export const updateDeliveryProof = async (req, res) => {
  try {
    const { id } = req.params;
    const { proof_type, url } = req.body;

    const delivery = await Delivery.updateProof(id, proof_type, url);

    if (!delivery) {
      return res.status(404).json({
        success: false,
        message: 'Delivery not found',
      });
    }

    res.json({
      success: true,
      message: 'Delivery proof updated successfully',
      data: delivery,
    });
  } catch (error) {
    console.error('Update delivery proof error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update delivery proof',
      error: error.message,
    });
  }
};

// קבלת סטטיסטיקות Dashboard
export const getDashboardStats = async (req, res) => {
  try {
    const period = req.query.period || 'today';

    const stats = await Delivery.getDashboardStats(period);

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get dashboard stats',
      error: error.message,
    });
  }
};

// קבלת נתונים לגרף
export const getDeliveriesByDate = async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 30;

    const data = await Delivery.getDeliveriesByDate(days);

    res.json({
      success: true,
      data,
    });
  } catch (error) {
    console.error('Get deliveries by date error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get deliveries by date',
      error: error.message,
    });
  }
};

// דוח פיננסי
export const getFinancialReport = async (req, res) => {
  try {
    const { start_date, end_date } = req.query;

    if (!start_date || !end_date) {
      return res.status(400).json({
        success: false,
        message: 'start_date and end_date are required',
      });
    }

    const report = await Delivery.getFinancialReport(start_date, end_date);

    res.json({
      success: true,
      data: report,
    });
  } catch (error) {
    console.error('Get financial report error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get financial report',
      error: error.message,
    });
  }
};

export default {
  createDelivery,
  announceDelivery,
  assignDelivery,
  getDeliveryById,
  getAllDeliveries,
  getActiveDeliveries,
  updateDelivery,
  updateDeliveryStatus,
  cancelDelivery,
  deleteDelivery,
  updateDeliveryProof,
  getDashboardStats,
  getDeliveriesByDate,
  getFinancialReport,
};
