import { create } from 'zustand';
import { io } from 'socket.io-client';

const SOCKET_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

export const useSocketStore = create((set, get) => ({
  socket: null,
  connected: false,
  notifications: [],

  // Connect to WebSocket
  connect: () => {
    const socket = io(SOCKET_URL, {
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    socket.on('connect', () => {
      console.log('✅ Connected to WebSocket');
      set({ connected: true });
    });

    socket.on('disconnect', () => {
      console.log('❌ Disconnected from WebSocket');
      set({ connected: false });
    });

    // Listen for delivery updates
    socket.on('delivery_created', (data) => {
      get().addNotification({
        type: 'success',
        message: `משלוח חדש נוצר: ${data.delivery_number}`,
        data,
      });
    });

    socket.on('delivery_updated', (data) => {
      get().addNotification({
        type: 'info',
        message: `משלוח ${data.delivery_number} עודכן`,
        data,
      });
    });

    socket.on('courier_status_changed', (data) => {
      get().addNotification({
        type: 'info',
        message: `סטטוס שליח ${data.courier_name} שונה ל-${data.status}`,
        data,
      });
    });

    set({ socket });
  },

  // Disconnect from WebSocket
  disconnect: () => {
    const { socket } = get();
    if (socket) {
      socket.disconnect();
      set({ socket: null, connected: false });
    }
  },

  // Emit event
  emit: (event, data) => {
    const { socket } = get();
    if (socket && socket.connected) {
      socket.emit(event, data);
    }
  },

  // Add notification
  addNotification: (notification) => {
    set((state) => ({
      notifications: [
        ...state.notifications,
        { ...notification, id: Date.now(), timestamp: new Date() },
      ],
    }));
  },

  // Remove notification
  removeNotification: (id) => {
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    }));
  },

  // Clear all notifications
  clearNotifications: () => {
    set({ notifications: [] });
  },
}));
