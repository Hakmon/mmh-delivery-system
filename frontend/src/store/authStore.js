import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import authService from '../services/authService';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      loading: false,
      error: null,

      // Login
      login: async (credentials) => {
        set({ loading: true, error: null });
        try {
          const response = await authService.login(credentials);
          set({
            user: response.data.user,
            token: response.data.token,
            isAuthenticated: true,
            loading: false,
          });
          return { success: true };
        } catch (error) {
          set({
            error: error.response?.data?.message || 'Login failed',
            loading: false,
          });
          return { success: false, error: error.response?.data?.message };
        }
      },

      // Register
      register: async (userData) => {
        set({ loading: true, error: null });
        try {
          const response = await authService.register(userData);
          set({
            user: response.data.user,
            token: response.data.token,
            isAuthenticated: true,
            loading: false,
          });
          return { success: true };
        } catch (error) {
          set({
            error: error.response?.data?.message || 'Registration failed',
            loading: false,
          });
          return { success: false, error: error.response?.data?.message };
        }
      },

      // Logout
      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          error: null,
        });
      },

      // Check Auth
      checkAuth: async () => {
        const { token } = get();
        if (!token) {
          set({ isAuthenticated: false });
          return;
        }

        try {
          const response = await authService.getProfile();
          set({
            user: response.data,
            isAuthenticated: true,
          });
        } catch (error) {
          set({
            user: null,
            token: null,
            isAuthenticated: false,
          });
        }
      },

      // Update Profile
      updateProfile: async (profileData) => {
        set({ loading: true, error: null });
        try {
          const response = await authService.updateProfile(profileData);
          set({
            user: response.data,
            loading: false,
          });
          return { success: true };
        } catch (error) {
          set({
            error: error.response?.data?.message || 'Update failed',
            loading: false,
          });
          return { success: false, error: error.response?.data?.message };
        }
      },

      // Change Password
      changePassword: async (passwordData) => {
        set({ loading: true, error: null });
        try {
          await authService.changePassword(passwordData);
          set({ loading: false });
          return { success: true };
        } catch (error) {
          set({
            error: error.response?.data?.message || 'Password change failed',
            loading: false,
          });
          return { success: false, error: error.response?.data?.message };
        }
      },

      // Clear Error
      clearError: () => set({ error: null }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
