import apiClient from './apiClient';

const deliveryService = {
  // Get all deliveries
  getAll: async (filters = {}) => {
    const response = await apiClient.get('/deliveries', { params: filters });
    return response.data;
  },

  // Get delivery by ID
  getById: async (id) => {
    const response = await apiClient.get(`/deliveries/${id}`);
    return response.data;
  },

  // Get active deliveries
  getActive: async () => {
    const response = await apiClient.get('/deliveries/active');
    return response.data;
  },

  // Create delivery
  create: async (deliveryData) => {
    const response = await apiClient.post('/deliveries', deliveryData);
    return response.data;
  },

  // Update delivery
  update: async (id, updateData) => {
    const response = await apiClient.put(`/deliveries/${id}`, updateData);
    return response.data;
  },

  // Announce delivery to WhatsApp
  announce: async (id) => {
    const response = await apiClient.post(`/deliveries/${id}/announce`);
    return response.data;
  },

  // Assign delivery to courier
  assign: async (id, courierId) => {
    const response = await apiClient.post(`/deliveries/${id}/assign`, {
      courier_id: courierId,
    });
    return response.data;
  },

  // Update delivery status
  updateStatus: async (id, status, notes = '') => {
    const response = await apiClient.put(`/deliveries/${id}/status`, {
      status,
      notes,
    });
    return response.data;
  },

  // Update delivery proof
  updateProof: async (id, proofType, url) => {
    const response = await apiClient.put(`/deliveries/${id}/proof`, {
      proof_type: proofType,
      url,
    });
    return response.data;
  },

  // Cancel delivery
  cancel: async (id, reason) => {
    const response = await apiClient.post(`/deliveries/${id}/cancel`, {
      reason,
    });
    return response.data;
  },

  // Delete delivery
  delete: async (id) => {
    const response = await apiClient.delete(`/deliveries/${id}`);
    return response.data;
  },

  // Get dashboard stats
  getStats: async (period = 'today') => {
    const response = await apiClient.get('/deliveries/stats', {
      params: { period },
    });
    return response.data;
  },

  // Get deliveries by date (for charts)
  getByDate: async (days = 30) => {
    const response = await apiClient.get('/deliveries/by-date', {
      params: { days },
    });
    return response.data;
  },

  // Get financial report
  getFinancialReport: async (startDate, endDate) => {
    const response = await apiClient.get('/deliveries/financial-report', {
      params: { start_date: startDate, end_date: endDate },
    });
    return response.data;
  },
};

export default deliveryService;
