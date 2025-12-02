import express from 'express';
import deliveryController from '../controllers/delivery.controller.js';
import { authenticateToken, authorize } from '../middleware/auth.js';
import { 
  validateDeliveryCreate, 
  validateDeliveryStatusUpdate,
  validateQueryFilters 
} from '../middleware/validation.js';

const router = express.Router();

/**
 * @route   POST /api/deliveries
 * @desc    Create new delivery
 * @access  Private
 */
router.post(
  '/',
  authenticateToken,
  validateDeliveryCreate,
  deliveryController.createDelivery
);

/**
 * @route   GET /api/deliveries
 * @desc    Get all deliveries with filters
 * @access  Private
 */
router.get(
  '/',
  authenticateToken,
  validateQueryFilters,
  deliveryController.getAllDeliveries
);

/**
 * @route   GET /api/deliveries/active
 * @desc    Get active deliveries
 * @access  Private
 */
router.get(
  '/active',
  authenticateToken,
  deliveryController.getActiveDeliveries
);

/**
 * @route   GET /api/deliveries/stats
 * @desc    Get dashboard stats
 * @access  Private
 */
router.get(
  '/stats',
  authenticateToken,
  deliveryController.getDashboardStats
);

/**
 * @route   GET /api/deliveries/by-date
 * @desc    Get deliveries by date (for charts)
 * @access  Private
 */
router.get(
  '/by-date',
  authenticateToken,
  deliveryController.getDeliveriesByDate
);

/**
 * @route   GET /api/deliveries/financial-report
 * @desc    Get financial report
 * @access  Private (Manager/Admin)
 */
router.get(
  '/financial-report',
  authenticateToken,
  authorize('admin', 'manager'),
  deliveryController.getFinancialReport
);

/**
 * @route   GET /api/deliveries/:id
 * @desc    Get delivery by ID
 * @access  Private
 */
router.get(
  '/:id',
  authenticateToken,
  deliveryController.getDeliveryById
);

/**
 * @route   PUT /api/deliveries/:id
 * @desc    Update delivery
 * @access  Private
 */
router.put(
  '/:id',
  authenticateToken,
  deliveryController.updateDelivery
);

/**
 * @route   POST /api/deliveries/:id/announce
 * @desc    Announce delivery to WhatsApp group
 * @access  Private
 */
router.post(
  '/:id/announce',
  authenticateToken,
  deliveryController.announceDelivery
);

/**
 * @route   POST /api/deliveries/:id/assign
 * @desc    Assign delivery to courier
 * @access  Private
 */
router.post(
  '/:id/assign',
  authenticateToken,
  deliveryController.assignDelivery
);

/**
 * @route   PUT /api/deliveries/:id/status
 * @desc    Update delivery status
 * @access  Private
 */
router.put(
  '/:id/status',
  authenticateToken,
  validateDeliveryStatusUpdate,
  deliveryController.updateDeliveryStatus
);

/**
 * @route   PUT /api/deliveries/:id/proof
 * @desc    Update delivery proof (images/signature)
 * @access  Private
 */
router.put(
  '/:id/proof',
  authenticateToken,
  deliveryController.updateDeliveryProof
);

/**
 * @route   POST /api/deliveries/:id/cancel
 * @desc    Cancel delivery
 * @access  Private
 */
router.post(
  '/:id/cancel',
  authenticateToken,
  deliveryController.cancelDelivery
);

/**
 * @route   DELETE /api/deliveries/:id
 * @desc    Delete delivery
 * @access  Private (Admin only)
 */
router.delete(
  '/:id',
  authenticateToken,
  authorize('admin'),
  deliveryController.deleteDelivery
);

export default router;
