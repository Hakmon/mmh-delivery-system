import Customer from '../models/Customer.js';

// יצירת לקוח חדש
export const createCustomer = async (req, res) => {
  try {
    const customerData = req.body;

    // בדיקה אם הלקוח כבר קיים
    const existingCustomer = await Customer.findByPhone(customerData.phone);
    if (existingCustomer) {
      return res.status(400).json({
        success: false,
        message: 'Customer with this phone number already exists',
        data: existingCustomer,
      });
    }

    const customer = await Customer.create(customerData);

    res.status(201).json({
      success: true,
      message: 'Customer created successfully',
      data: customer,
    });
  } catch (error) {
    console.error('Create customer error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create customer',
      error: error.message,
    });
  }
};

// חיפוש לקוחות
export const searchCustomers = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || q.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Search term must be at least 2 characters',
      });
    }

    const customers = await Customer.search(q);

    res.json({
      success: true,
      data: customers,
    });
  } catch (error) {
    console.error('Search customers error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search customers',
      error: error.message,
    });
  }
};

// קבלת לקוח לפי ID
export const getCustomerById = async (req, res) => {
  try {
    const { id } = req.params;

    const customer = await Customer.findById(id);
    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found',
      });
    }

    // קבלת סטטיסטיקות
    const statsAll = await Customer.getStats(id, 'all');
    const statsMonth = await Customer.getStats(id, 'month');

    // קבלת היסטוריית משלוחים
    const deliveryHistory = await Customer.getDeliveryHistory(id, 20);

    res.json({
      success: true,
      data: {
        ...customer,
        stats: {
          all: statsAll,
          month: statsMonth,
        },
        deliveryHistory,
      },
    });
  } catch (error) {
    console.error('Get customer error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get customer',
      error: error.message,
    });
  }
};

// קבלת כל הלקוחות
export const getAllCustomers = async (req, res) => {
  try {
    const filters = {
      is_vip: req.query.is_vip === 'true',
      city: req.query.city,
      search: req.query.search,
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 50,
    };

    const customers = await Customer.findAll(filters);
    const total = await Customer.count(filters);

    res.json({
      success: true,
      data: customers,
      pagination: {
        page: filters.page,
        limit: filters.limit,
        total,
        pages: Math.ceil(total / filters.limit),
      },
    });
  } catch (error) {
    console.error('Get all customers error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get customers',
      error: error.message,
    });
  }
};

// עדכון לקוח
export const updateCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const customer = await Customer.update(id, updateData);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found',
      });
    }

    res.json({
      success: true,
      message: 'Customer updated successfully',
      data: customer,
    });
  } catch (error) {
    console.error('Update customer error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update customer',
      error: error.message,
    });
  }
};

// קידום לVIP
export const promoteToVIP = async (req, res) => {
  try {
    const { id } = req.params;
    const { discount_rate } = req.body;

    const customer = await Customer.promoteToVIP(id, discount_rate || 10);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found',
      });
    }

    res.json({
      success: true,
      message: 'Customer promoted to VIP successfully',
      data: customer,
    });
  } catch (error) {
    console.error('Promote to VIP error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to promote customer to VIP',
      error: error.message,
    });
  }
};

// מחיקת לקוח
export const deleteCustomer = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await Customer.delete(id);

    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found',
      });
    }

    res.json({
      success: true,
      message: 'Customer deleted successfully',
    });
  } catch (error) {
    console.error('Delete customer error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete customer',
      error: error.message,
    });
  }
};

// קבלת Top לקוחות
export const getTopCustomers = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    const customers = await Customer.getTopCustomers(limit);

    res.json({
      success: true,
      data: customers,
    });
  } catch (error) {
    console.error('Get top customers error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get top customers',
      error: error.message,
    });
  }
};

// קבלת היסטוריית משלוחים של לקוח
export const getCustomerDeliveryHistory = async (req, res) => {
  try {
    const { id } = req.params;
    const limit = parseInt(req.query.limit) || 20;

    const history = await Customer.getDeliveryHistory(id, limit);

    res.json({
      success: true,
      data: history,
    });
  } catch (error) {
    console.error('Get customer delivery history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get customer delivery history',
      error: error.message,
    });
  }
};

export default {
  createCustomer,
  searchCustomers,
  getCustomerById,
  getAllCustomers,
  updateCustomer,
  promoteToVIP,
  deleteCustomer,
  getTopCustomers,
  getCustomerDeliveryHistory,
};
