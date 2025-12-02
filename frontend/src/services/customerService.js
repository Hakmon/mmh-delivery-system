import apiClient from './apiClient';

const customerService = {
  // Get all customers
  getAll: async (filters = {}) => {
    const response = await apiClient.get('/customers', { params: filters });
    return response.data;
  },

  // Search customers
  search: async (searchTerm) => {
    const response = await apiClient.get('/customers/search', {
      params: { q: searchTerm },
    });
    return response.data;
  },

  // Get customer by ID
  getById: async (id) => {
    const response = await apiClient.get(`/customers/${id}`);
    return response.data;
  },

  // Get top customers
  getTop: async (limit = 10) => {
    const response = await apiClient.get('/customers/top', {
      params: { limit },
    });
    return response.data;
  },

  // Create customer
  create: async (customerData) => {
    const response = await apiClient.post('/customers', customerData);
    return response.data;
  },

  // Update customer
  update: async (id, updateData) => {
    const response = await apiClient.put(`/customers/${id}`, updateData);
    return response.data;
  },

  // Promote to VIP
  promoteToVIP: async (id, discountRate = 10) => {
    const response = await apiClient.post(`/customers/${id}/vip`, {
      discount_rate: discountRate,
    });
    return response.data;
  },

  // Get customer delivery history
  getDeliveryHistory: async (id, limit = 20) => {
    const response = await apiClient.get(`/customers/${id}/deliveries`, {
      params: { limit },
    });
    return response.data;
  },

  // Delete customer
  delete: async (id) => {
    const response = await apiClient.delete(`/customers/${id}`);
    return response.data;
  },
};

export default customerService;
