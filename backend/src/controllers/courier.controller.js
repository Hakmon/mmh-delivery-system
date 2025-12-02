import Courier from '../models/Courier.js';

// יצירת שליח חדש
export const createCourier = async (req, res) => {
  try {
    const courierData = req.body;

    // בדיקה אם השליח כבר קיים
    const existingCourier = await Courier.findByPhone(courierData.phone);
    if (existingCourier) {
      return res.status(400).json({
        success: false,
        message: 'Courier with this phone number already exists',
      });
    }

    const courier = await Courier.create(courierData);

    res.status(201).json({
      success: true,
      message: 'Courier created successfully',
      data: courier,
    });
  } catch (error) {
    console.error('Create courier error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create courier',
      error: error.message,
    });
  }
};

// קבלת שליח לפי ID
export const getCourierById = async (req, res) => {
  try {
    const { id } = req.params;

    const courier = await Courier.findById(id);
    if (!courier) {
      return res.status(404).json({
        success: false,
        message: 'Courier not found',
      });
    }

    // קבלת סטטיסטיקות
    const statsToday = await Courier.getStats(id, 'today');
    const statsWeek = await Courier.getStats(id, 'week');
    const statsMonth = await Courier.getStats(id, 'month');

    res.json({
      success: true,
      data: {
        ...courier,
        stats: {
          today: statsToday,
          week: statsWeek,
          month: statsMonth,
        },
      },
    });
  } catch (error) {
    console.error('Get courier error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get courier',
      error: error.message,
    });
  }
};

// קבלת כל השליחים
export const getAllCouriers = async (req, res) => {
  try {
    const filters = {
      status: req.query.status,
      vehicle_type: req.query.vehicle_type,
      is_blacklisted: req.query.is_blacklisted === 'true',
      search: req.query.search,
    };

    const couriers = await Courier.findAll(filters);
    const total = await Courier.count(filters);

    res.json({
      success: true,
      data: couriers,
      total,
    });
  } catch (error) {
    console.error('Get all couriers error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get couriers',
      error: error.message,
    });
  }
};

// קבלת שליחים פנויים
export const getAvailableCouriers = async (req, res) => {
  try {
    const { vehicle_type } = req.query;

    const couriers = await Courier.findAvailable(vehicle_type);

    res.json({
      success: true,
      data: couriers,
    });
  } catch (error) {
    console.error('Get available couriers error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get available couriers',
      error: error.message,
    });
  }
};

// עדכון שליח
export const updateCourier = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const courier = await Courier.update(id, updateData);

    if (!courier) {
      return res.status(404).json({
        success: false,
        message: 'Courier not found',
      });
    }

    res.json({
      success: true,
      message: 'Courier updated successfully',
      data: courier,
    });
  } catch (error) {
    console.error('Update courier error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update courier',
      error: error.message,
    });
  }
};

// עדכון סטטוס שליח
export const updateCourierStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['available', 'busy', 'offline', 'blocked'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status',
      });
    }

    const courier = await Courier.updateStatus(id, status);

    if (!courier) {
      return res.status(404).json({
        success: false,
        message: 'Courier not found',
      });
    }

    res.json({
      success: true,
      message: 'Courier status updated successfully',
      data: courier,
    });
  } catch (error) {
    console.error('Update courier status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update courier status',
      error: error.message,
    });
  }
};

// הוספה/הסרה מרשימה שחורה
export const toggleBlacklist = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const courier = await Courier.toggleBlacklist(id, reason);

    if (!courier) {
      return res.status(404).json({
        success: false,
        message: 'Courier not found',
      });
    }

    const action = courier.is_blacklisted ? 'added to' : 'removed from';

    res.json({
      success: true,
      message: `Courier ${action} blacklist successfully`,
      data: courier,
    });
  } catch (error) {
    console.error('Toggle blacklist error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to toggle blacklist',
      error: error.message,
    });
  }
};

// מחיקת שליח
export const deleteCourier = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await Courier.delete(id);

    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Courier not found',
      });
    }

    res.json({
      success: true,
      message: 'Courier deleted successfully',
    });
  } catch (error) {
    console.error('Delete courier error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete courier',
      error: error.message,
    });
  }
};

// קבלת Top שליחים
export const getTopCouriers = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    const couriers = await Courier.getTopCouriers(limit);

    res.json({
      success: true,
      data: couriers,
    });
  } catch (error) {
    console.error('Get top couriers error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get top couriers',
      error: error.message,
    });
  }
};

// קבלת סטטיסטיקות שליח
export const getCourierStats = async (req, res) => {
  try {
    const { id } = req.params;
    const period = req.query.period || 'month';

    const stats = await Courier.getStats(id, period);

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error('Get courier stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get courier stats',
      error: error.message,
    });
  }
};

export default {
  createCourier,
  getCourierById,
  getAllCouriers,
  getAvailableCouriers,
  updateCourier,
  updateCourierStatus,
  toggleBlacklist,
  deleteCourier,
  getTopCouriers,
  getCourierStats,
};
