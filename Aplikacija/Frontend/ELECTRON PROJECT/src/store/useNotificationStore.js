import { create } from "zustand";

const useNotificationStore = create((set) => ({
  notifications: [],
  unreadCount: 0, 
  initialTimeStamp: null, 

  setUnreadCount: (count) => set({ unreadCount: count }),
  setInitialTimeStamp: (timeStamp) => set({ initialTimeStamp: timeStamp }),
  
  setNotifications: (notifications) => set({ notifications }),
  
  appendNotifications: (moreNotifications) => set((state) => ({
    notifications: [...state.notifications, ...moreNotifications]
  })),

  addRawNotification: (rawNotif, fallbackText) =>
    set((state) => {
      if (state.notifications.some((n) => n.id === rawNotif.notificationsId)) {
        return state;
      }

      const newNotif = {
        id: rawNotif.notificationsId || crypto.randomUUID(),
        type: rawNotif.notificationType,
        refId: rawNotif.entityId,
        name: rawNotif.sourceUserName,
        image: rawNotif.pictureLocation,
        message: rawNotif.message || fallbackText,
        read: false,
        timestamp: rawNotif.createdAt || new Date().toISOString(), 
      };

      return {
        notifications: [newNotif, ...state.notifications],
        unreadCount: state.unreadCount + 1, 
      };
    }),

  removeNotification: (id) =>
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    })),

  markAsRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    })),

  markAllAsRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
      unreadCount: 0, 
    })),

  clearAllNotifications: () => set({ notifications: [], unreadCount: 0 }),
}));

export default useNotificationStore;