import express from 'express';
import authRoutes from './auth.routes.js';
import deliveryRoutes from './delivery.routes.js';
import courierRoutes from './courier.routes.js';
import customerRoutes from './customer.routes.js';
import dashboardRoutes from './dashboard.routes.js';

const router = express.Router();

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'M.M.H Delivery API is running',
    timestamp: new Date().toISOString(),
  });
});

// API Routes
router.use('/auth', authRoutes);
router.use('/deliveries', deliveryRoutes);
router.use('/couriers', courierRoutes);
router.use('/customers', customerRoutes);
router.use('/dashboard', dashboardRoutes);

// 404 handler
router.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found',
    path: req.originalUrl,
  });
});

export default router;
