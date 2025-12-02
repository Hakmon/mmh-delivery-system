import Joi from 'joi';

// פונקציה כללית לאימות
const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, {
      abortEarly: false, // מחזיר את כל השגיאות ולא רק את הראשונה
      stripUnknown: true, // מסיר שדות שלא מוגדרים בסכמה
    });

    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message,
      }));

      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors,
      });
    }

    next();
  };
};

// סכמות אימות

// אימות רישום משתמש
export const validateUserRegister = validate(
  Joi.object({
    username: Joi.string().min(3).max(50).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    full_name: Joi.string().min(2).max(100).required(),
    phone: Joi.string().pattern(/^[0-9]{9,15}$/),
    role: Joi.string().valid('admin', 'manager', 'dispatcher', 'user'),
  })
);

// אימות התחברות
export const validateUserLogin = validate(
  Joi.object({
    username: Joi.string().required(),
    password: Joi.string().required(),
  })
);

// אימות יצירת שליח
export const validateCourierCreate = validate(
  Joi.object({
    full_name: Joi.string().min(2).max(100).required(),
    phone: Joi.string().pattern(/^[0-9]{9,15}$/).required(),
    whatsapp_phone: Joi.string().pattern(/^[0-9]{9,15}$/),
    email: Joi.string().email(),
    vehicle_type: Joi.string().valid('motorcycle', 'car', 'van', 'truck').required(),
    license_plate: Joi.string().max(20),
    commission_rate: Joi.number().min(0).max(100),
    notes: Joi.string().max(500),
  })
);

// אימות יצירת לקוח
export const validateCustomerCreate = validate(
  Joi.object({
    full_name: Joi.string().min(2).max(100).required(),
    company_name: Joi.string().max(100),
    phone: Joi.string().pattern(/^[0-9]{9,15}$/).required(),
    email: Joi.string().email(),
    address: Joi.string().max(200),
    city: Joi.string().max(50),
    is_vip: Joi.boolean(),
    discount_rate: Joi.number().min(0).max(100),
    notes: Joi.string().max(500),
  })
);

// אימות יצירת משלוח
export const validateDeliveryCreate = validate(
  Joi.object({
    customer_id: Joi.number().integer().required(),
    
    // פרטי איסוף
    pickup_address: Joi.string().required(),
    pickup_city: Joi.string(),
    pickup_lat: Joi.number(),
    pickup_lng: Joi.number(),
    pickup_contact_name: Joi.string().max(100),
    pickup_contact_phone: Joi.string().pattern(/^[0-9]{9,15}$/),
    
    // פרטי מסירה
    delivery_address: Joi.string().required(),
    delivery_city: Joi.string(),
    delivery_lat: Joi.number(),
    delivery_lng: Joi.number(),
    delivery_contact_name: Joi.string().max(100),
    delivery_contact_phone: Joi.string().pattern(/^[0-9]{9,15}$/),
    
    // פרטי חבילה
    package_size: Joi.string().valid('small', 'medium', 'large', 'xlarge'),
    package_weight: Joi.number().min(0),
    package_description: Joi.string().max(500),
    package_value: Joi.number().min(0),
    
    // סוג משלוח
    delivery_type: Joi.string().valid('regular', 'express', 'legal', 'distribution').required(),
    vehicle_type_required: Joi.string().valid('motorcycle', 'car', 'van', 'truck'),
    urgency: Joi.string().valid('normal', 'urgent', 'express'),
    
    // מרחק ותזמון
    distance_km: Joi.number().min(0),
    estimated_duration: Joi.number().min(0),
    scheduled_pickup: Joi.date(),
    scheduled_delivery: Joi.date(),
    
    // פיננסי
    customer_price: Joi.number().min(0).required(),
    courier_payment: Joi.number().min(0),
    commission: Joi.number().min(0),
    profit: Joi.number(),
    
    // הערות
    notes: Joi.string().max(1000),
    special_instructions: Joi.string().max(1000),
  })
);

// אימות עדכון סטטוס משלוח
export const validateDeliveryStatusUpdate = validate(
  Joi.object({
    status: Joi.string()
      .valid('pending', 'assigned', 'picked_up', 'in_transit', 'delivered', 'cancelled', 'failed')
      .required(),
    notes: Joi.string().max(500),
  })
);

// אימות יצירת טיקט
export const validateTicketCreate = validate(
  Joi.object({
    delivery_id: Joi.number().integer(),
    title: Joi.string().min(5).max(200).required(),
    description: Joi.string().min(10).required(),
    priority: Joi.string().valid('low', 'medium', 'high', 'urgent'),
    category: Joi.string().valid('damaged_package', 'delay', 'lost', 'customer_complaint', 'other'),
  })
);

// אימות query parameters לפילטרים
export const validateQueryFilters = (req, res, next) => {
  const schema = Joi.object({
    page: Joi.number().integer().min(1),
    limit: Joi.number().integer().min(1).max(100),
    status: Joi.alternatives().try(
      Joi.string(),
      Joi.array().items(Joi.string())
    ),
    date_from: Joi.date(),
    date_to: Joi.date(),
    search: Joi.string().max(100),
    sort_by: Joi.string(),
    sort_order: Joi.string().valid('ASC', 'DESC', 'asc', 'desc'),
  });

  const { error } = schema.validate(req.query, {
    stripUnknown: true,
  });

  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Invalid query parameters',
      errors: error.details.map(d => d.message),
    });
  }

  next();
};

export default {
  validate,
  validateUserRegister,
  validateUserLogin,
  validateCourierCreate,
  validateCustomerCreate,
  validateDeliveryCreate,
  validateDeliveryStatusUpdate,
  validateTicketCreate,
  validateQueryFilters,
};
