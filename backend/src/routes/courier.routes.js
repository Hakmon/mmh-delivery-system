import express from 'express';
import courierController from '../controllers/courier.controller.js';
import { authenticateToken, authorize } from '../middleware/auth.js';
import { validateCourierCreate } from '../middleware/validation.js';

const router = express.Router();

/**
 * @route   POST /api/couriers
 * @desc    Create new courier
 * @access  Private (Manager/Admin)
 */
router.post(
  '/',
  authenticateToken,
  authorize('admin', 'manager', 'dispatcher'),
  validateCourierCreate,
  courierController.createCourier
);

/**
 * @route   GET /api/couriers
 * @desc    Get all couriers
 * @access  Private
 */
router.get(
  '/',
  authenticateToken,
  courierController.getAllCouriers
);

/**
 * @route   GET /api/couriers/available
 * @desc    Get available couriers
 * @access  Private
 */
router.get(
  '/available',
  authenticateToken,
  courierController.getAvailableCouriers
);

/**
 * @route   GET /api/couriers/top
 * @desc    Get top performing couriers
 * @access  Private
 */
router.get(
  '/top',
  authenticateToken,
  courierController.getTopCouriers
);

/**
 * @route   GET /api/couriers/:id
 * @desc    Get courier by ID
 * @access  Private
 */
router.get(
  '/:id',
  authenticateToken,
  courierController.getCourierById
);

/**
 * @route   PUT /api/couriers/:id
 * @desc    Update courier
 * @access  Private (Manager/Admin)
 */
router.put(
  '/:id',
  authenticateToken,
  authorize('admin', 'manager', 'dispatcher'),
  courierController.updateCourier
);

/**
 * @route   PUT /api/couriers/:id/status
 * @desc    Update courier status
 * @access  Private
 */
router.put(
  '/:id/status',
  authenticateToken,
  courierController.updateCourierStatus
);

/**
 * @route   POST /api/couriers/:id/blacklist
 * @desc    Toggle courier blacklist
 * @access  Private (Manager/Admin)
 */
router.post(
  '/:id/blacklist',
  authenticateToken,
  authorize('admin', 'manager'),
  courierController.toggleBlacklist
);

/**
 * @route   GET /api/couriers/:id/stats
 * @desc    Get courier statistics
 * @access  Private
 */
router.get(
  '/:id/stats',
  authenticateToken,
  courierController.getCourierStats
);

/**
 * @route   DELETE /api/couriers/:id
 * @desc    Delete courier
 * @access  Private (Admin only)
 */
router.delete(
  '/:id',
  authenticateToken,
  authorize('admin'),
  courierController.deleteCourier
);

export default router;
