import apiClient from './apiClient';

const courierService = {
  // Get all couriers
  getAll: async (filters = {}) => {
    const response = await apiClient.get('/couriers', { params: filters });
    return response.data;
  },

  // Get courier by ID
  getById: async (id) => {
    const response = await apiClient.get(`/couriers/${id}`);
    return response.data;
  },

  // Get available couriers
  getAvailable: async (vehicleType = null) => {
    const response = await apiClient.get('/couriers/available', {
      params: { vehicle_type: vehicleType },
    });
    return response.data;
  },

  // Get top couriers
  getTop: async (limit = 10) => {
    const response = await apiClient.get('/couriers/top', {
      params: { limit },
    });
    return response.data;
  },

  // Create courier
  create: async (courierData) => {
    const response = await apiClient.post('/couriers', courierData);
    return response.data;
  },

  // Update courier
  update: async (id, updateData) => {
    const response = await apiClient.put(`/couriers/${id}`, updateData);
    return response.data;
  },

  // Update courier status
  updateStatus: async (id, status) => {
    const response = await apiClient.put(`/couriers/${id}/status`, { status });
    return response.data;
  },

  // Toggle blacklist
  toggleBlacklist: async (id, reason = null) => {
    const response = await apiClient.post(`/couriers/${id}/blacklist`, {
      reason,
    });
    return response.data;
  },

  // Get courier stats
  getStats: async (id, period = 'month') => {
    const response = await apiClient.get(`/couriers/${id}/stats`, {
      params: { period },
    });
    return response.data;
  },

  // Delete courier
  delete: async (id) => {
    const response = await apiClient.delete(`/couriers/${id}`);
    return response.data;
  },
};

export default courierService;
