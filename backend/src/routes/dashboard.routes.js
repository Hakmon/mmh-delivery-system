import express from 'express';
import dashboardController from '../controllers/dashboard.controller.js';
import { authenticateToken, authorize } from '../middleware/auth.js';

const router = express.Router();

/**
 * @route   GET /api/dashboard
 * @desc    Get main dashboard data
 * @access  Private
 */
router.get(
  '/',
  authenticateToken,
  dashboardController.getDashboard
);

/**
 * @route   GET /api/dashboard/charts
 * @desc    Get chart data
 * @access  Private
 */
router.get(
  '/charts',
  authenticateToken,
  dashboardController.getChartData
);

/**
 * @route   GET /api/dashboard/financial
 * @desc    Get financial report
 * @access  Private (Manager/Admin)
 */
router.get(
  '/financial',
  authenticateToken,
  authorize('admin', 'manager'),
  dashboardController.getFinancialReport
);

/**
 * @route   GET /api/dashboard/performance
 * @desc    Get performance report
 * @access  Private (Manager/Admin)
 */
router.get(
  '/performance',
  authenticateToken,
  authorize('admin', 'manager'),
  dashboardController.getPerformanceReport
);

/**
 * @route   GET /api/dashboard/realtime
 * @desc    Get realtime stats
 * @access  Private
 */
router.get(
  '/realtime',
  authenticateToken,
  dashboardController.getRealtimeStats
);

export default router;
