import apiClient from './apiClient';

const dashboardService = {
  // Get main dashboard data
  getDashboard: async (period = 'today') => {
    const response = await apiClient.get('/dashboard', {
      params: { period },
    });
    return response.data;
  },

  // Get chart data
  getChartData: async (days = 30) => {
    const response = await apiClient.get('/dashboard/charts', {
      params: { days },
    });
    return response.data;
  },

  // Get financial report
  getFinancialReport: async (startDate, endDate) => {
    const response = await apiClient.get('/dashboard/financial', {
      params: { start_date: startDate, end_date: endDate },
    });
    return response.data;
  },

  // Get performance report
  getPerformanceReport: async (days = 30) => {
    const response = await apiClient.get('/dashboard/performance', {
      params: { days },
    });
    return response.data;
  },

  // Get realtime stats
  getRealtimeStats: async () => {
    const response = await apiClient.get('/dashboard/realtime');
    return response.data;
  },
};

export default dashboardService;
