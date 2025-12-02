import express from 'express';
import customerController from '../controllers/customer.controller.js';
import { authenticateToken, authorize } from '../middleware/auth.js';
import { validateCustomerCreate } from '../middleware/validation.js';

const router = express.Router();

/**
 * @route   POST /api/customers
 * @desc    Create new customer
 * @access  Private
 */
router.post(
  '/',
  authenticateToken,
  validateCustomerCreate,
  customerController.createCustomer
);

/**
 * @route   GET /api/customers/search
 * @desc    Search customers
 * @access  Private
 */
router.get(
  '/search',
  authenticateToken,
  customerController.searchCustomers
);

/**
 * @route   GET /api/customers/top
 * @desc    Get top customers
 * @access  Private
 */
router.get(
  '/top',
  authenticateToken,
  customerController.getTopCustomers
);

/**
 * @route   GET /api/customers
 * @desc    Get all customers
 * @access  Private
 */
router.get(
  '/',
  authenticateToken,
  customerController.getAllCustomers
);

/**
 * @route   GET /api/customers/:id
 * @desc    Get customer by ID
 * @access  Private
 */
router.get(
  '/:id',
  authenticateToken,
  customerController.getCustomerById
);

/**
 * @route   PUT /api/customers/:id
 * @desc    Update customer
 * @access  Private
 */
router.put(
  '/:id',
  authenticateToken,
  customerController.updateCustomer
);

/**
 * @route   POST /api/customers/:id/vip
 * @desc    Promote customer to VIP
 * @access  Private (Manager/Admin)
 */
router.post(
  '/:id/vip',
  authenticateToken,
  authorize('admin', 'manager'),
  customerController.promoteToVIP
);

/**
 * @route   GET /api/customers/:id/deliveries
 * @desc    Get customer delivery history
 * @access  Private
 */
router.get(
  '/:id/deliveries',
  authenticateToken,
  customerController.getCustomerDeliveryHistory
);

/**
 * @route   DELETE /api/customers/:id
 * @desc    Delete customer
 * @access  Private (Admin only)
 */
router.delete(
  '/:id',
  authenticateToken,
  authorize('admin'),
  customerController.deleteCustomer
);

export default router;
