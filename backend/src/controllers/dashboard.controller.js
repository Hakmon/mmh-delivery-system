import Delivery from '../models/Delivery.js';
import Courier from '../models/Courier.js';
import Customer from '../models/Customer.js';
import { query } from '../config/database.js';

// Dashboard ראשי עם כל הנתונים
export const getDashboard = async (req, res) => {
  try {
    const period = req.query.period || 'today';

    // סטטיסטיקות משלוחים
    const deliveryStats = await Delivery.getDashboardStats(period);

    // ספירת שליחים
    const totalCouriers = await Courier.count();
    const availableCouriers = await Courier.count({ status: 'available' });
    const busyCouriers = await Courier.count({ status: 'busy' });

    // ספירת לקוחות
    const totalCustomers = await Customer.count();
    const vipCustomers = await Customer.count({ is_vip: true });

    // משלוחים פעילים
    const activeDeliveries = await Delivery.getActive();

    // Top שליחים
    const topCouriers = await Courier.getTopCouriers(5);

    // Top לקוחות
    const topCustomers = await Customer.getTopCustomers(5);

    res.json({
      success: true,
      data: {
        deliveries: deliveryStats,
        couriers: {
          total: totalCouriers,
          available: availableCouriers,
          busy: busyCouriers,
          offline: totalCouriers - availableCouriers - busyCouriers,
        },
        customers: {
          total: totalCustomers,
          vip: vipCustomers,
        },
        activeDeliveries,
        topCouriers,
        topCustomers,
      },
    });
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get dashboard data',
      error: error.message,
    });
  }
};

// נתונים לגרפים
export const getChartData = async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 30;

    // גרף משלוחים לאורך זמן
    const deliveriesByDate = await Delivery.getDeliveriesByDate(days);

    // גרף סוגי משלוחים
    const deliveriesByType = await query(`
      SELECT 
        delivery_type,
        COUNT(*) as count,
        COALESCE(SUM(customer_price), 0) as revenue
      FROM deliveries
      WHERE created_at >= CURRENT_DATE - INTERVAL '${days} days'
      GROUP BY delivery_type
      ORDER BY count DESC
    `);

    // גרף סוגי רכבים
    const deliveriesByVehicle = await query(`
      SELECT 
        vehicle_type_required as vehicle_type,
        COUNT(*) as count
      FROM deliveries
      WHERE created_at >= CURRENT_DATE - INTERVAL '${days} days'
        AND vehicle_type_required IS NOT NULL
      GROUP BY vehicle_type_required
      ORDER BY count DESC
    `);

    // גרף דחיפות
    const deliveriesByUrgency = await query(`
      SELECT 
        urgency,
        COUNT(*) as count
      FROM deliveries
      WHERE created_at >= CURRENT_DATE - INTERVAL '${days} days'
      GROUP BY urgency
      ORDER BY count DESC
    `);

    res.json({
      success: true,
      data: {
        deliveriesByDate: deliveriesByDate,
        deliveriesByType: deliveriesByType.rows,
        deliveriesByVehicle: deliveriesByVehicle.rows,
        deliveriesByUrgency: deliveriesByUrgency.rows,
      },
    });
  } catch (error) {
    console.error('Get chart data error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get chart data',
      error: error.message,
    });
  }
};

// דוח פיננסי מפורט
export const getFinancialReport = async (req, res) => {
  try {
    const { start_date, end_date } = req.query;

    if (!start_date || !end_date) {
      return res.status(400).json({
        success: false,
        message: 'start_date and end_date are required',
      });
    }

    // דוח כללי
    const overallSql = `
      SELECT 
        COUNT(*) as total_deliveries,
        COALESCE(SUM(customer_price), 0) as total_revenue,
        COALESCE(SUM(courier_payment), 0) as total_courier_payment,
        COALESCE(SUM(commission), 0) as total_commission,
        COALESCE(SUM(profit), 0) as total_profit,
        COALESCE(AVG(customer_price), 0) as avg_delivery_price
      FROM deliveries
      WHERE DATE(created_at) BETWEEN $1 AND $2
        AND status != 'cancelled'
    `;

    const overall = await query(overallSql, [start_date, end_date]);

    // פירוט לפי יום
    const dailyReport = await Delivery.getFinancialReport(start_date, end_date);

    // פירוט לפי שליח
    const courierReportSql = `
      SELECT 
        c.id,
        c.full_name,
        c.phone,
        COUNT(d.id) as deliveries_count,
        COALESCE(SUM(d.courier_payment), 0) as total_payment,
        COALESCE(AVG(d.courier_payment), 0) as avg_payment
      FROM couriers c
      INNER JOIN deliveries d ON c.id = d.courier_id
      WHERE DATE(d.created_at) BETWEEN $1 AND $2
        AND d.status = 'delivered'
      GROUP BY c.id, c.full_name, c.phone
      ORDER BY total_payment DESC
    `;

    const courierReport = await query(courierReportSql, [start_date, end_date]);

    // פירוט לפי סוג משלוח
    const typeReportSql = `
      SELECT 
        delivery_type,
        COUNT(*) as deliveries_count,
        COALESCE(SUM(customer_price), 0) as revenue,
        COALESCE(SUM(profit), 0) as profit
      FROM deliveries
      WHERE DATE(created_at) BETWEEN $1 AND $2
        AND status != 'cancelled'
      GROUP BY delivery_type
      ORDER BY revenue DESC
    `;

    const typeReport = await query(typeReportSql, [start_date, end_date]);

    res.json({
      success: true,
      data: {
        period: {
          start: start_date,
          end: end_date,
        },
        overall: overall.rows[0],
        daily: dailyReport,
        byCourier: courierReport.rows,
        byType: typeReport.rows,
      },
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

// דוח ביצועים
export const getPerformanceReport = async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 30;

    // זמני תגובה ממוצעים
    const responseTimesSql = `
      SELECT 
        AVG(EXTRACT(EPOCH FROM (assigned_at - created_at))/60) as avg_assignment_time,
        AVG(EXTRACT(EPOCH FROM (picked_up_at - assigned_at))/60) as avg_pickup_time,
        AVG(EXTRACT(EPOCH FROM (delivered_at - picked_up_at))/60) as avg_delivery_time,
        AVG(EXTRACT(EPOCH FROM (delivered_at - created_at))/60) as avg_total_time
      FROM deliveries
      WHERE created_at >= CURRENT_DATE - INTERVAL '${days} days'
        AND status = 'delivered'
        AND assigned_at IS NOT NULL
        AND picked_up_at IS NOT NULL
        AND delivered_at IS NOT NULL
    `;

    const responseTimes = await query(responseTimesSql);

    // שיעור ביטולים
    const cancellationRateSql = `
      SELECT 
        COUNT(*) as total,
        COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as cancelled,
        ROUND(COUNT(CASE WHEN status = 'cancelled' THEN 1 END)::numeric / COUNT(*)::numeric * 100, 2) as cancellation_rate
      FROM deliveries
      WHERE created_at >= CURRENT_DATE - INTERVAL '${days} days'
    `;

    const cancellationRate = await query(cancellationRateSql);

    // שיעור השלמה מוצלחת
    const completionRateSql = `
      SELECT 
        COUNT(*) as total,
        COUNT(CASE WHEN status = 'delivered' THEN 1 END) as completed,
        ROUND(COUNT(CASE WHEN status = 'delivered' THEN 1 END)::numeric / COUNT(*)::numeric * 100, 2) as completion_rate
      FROM deliveries
      WHERE created_at >= CURRENT_DATE - INTERVAL '${days} days'
    `;

    const completionRate = await query(completionRateSql);

    // ביצועים לפי שעות ביום
    const hourlyPerformanceSql = `
      SELECT 
        EXTRACT(HOUR FROM created_at) as hour,
        COUNT(*) as deliveries_count,
        COALESCE(AVG(EXTRACT(EPOCH FROM (delivered_at - created_at))/60), 0) as avg_completion_time
      FROM deliveries
      WHERE created_at >= CURRENT_DATE - INTERVAL '${days} days'
        AND status = 'delivered'
      GROUP BY EXTRACT(HOUR FROM created_at)
      ORDER BY hour
    `;

    const hourlyPerformance = await query(hourlyPerformanceSql);

    res.json({
      success: true,
      data: {
        responseTimes: responseTimes.rows[0],
        cancellationRate: cancellationRate.rows[0],
        completionRate: completionRate.rows[0],
        hourlyPerformance: hourlyPerformance.rows,
      },
    });
  } catch (error) {
    console.error('Get performance report error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get performance report',
      error: error.message,
    });
  }
};

// סטטיסטיקות בזמן אמת
export const getRealtimeStats = async (req, res) => {
  try {
    // משלוחים פעילים ממש עכשיו
    const activeDeliveries = await Delivery.getActive();

    // שליחים פעילים
    const activeCouriers = await query(`
      SELECT 
        c.*,
        d.delivery_number,
        d.pickup_address,
        d.delivery_address,
        d.status as delivery_status
      FROM couriers c
      LEFT JOIN deliveries d ON c.id = d.courier_id 
        AND d.status IN ('assigned', 'picked_up', 'in_transit')
      WHERE c.status IN ('available', 'busy')
      ORDER BY c.status, c.full_name
    `);

    // התראות ממתינות (משלוחים ללא שליח)
    const pendingDeliveries = await query(`
      SELECT 
        d.*,
        c.full_name as customer_name,
        EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - d.created_at))/60 as waiting_minutes
      FROM deliveries d
      LEFT JOIN customers c ON d.customer_id = c.id
      WHERE d.status = 'pending'
      ORDER BY d.urgency DESC, d.created_at ASC
    `);

    res.json({
      success: true,
      data: {
        activeDeliveries,
        activeCouriers: activeCouriers.rows,
        pendingDeliveries: pendingDeliveries.rows,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('Get realtime stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get realtime stats',
      error: error.message,
    });
  }
};

export default {
  getDashboard,
  getChartData,
  getFinancialReport,
  getPerformanceReport,
  getRealtimeStats,
};
