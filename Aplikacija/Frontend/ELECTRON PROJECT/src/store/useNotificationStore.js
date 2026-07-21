import { create } from "zustand";

const useNotificationStore = create((set) => ({
  notifications: [],
  unreadCount: 0,
  initialTimeStamp: null,
  lastRead: false,
  hasMore: true, // Paginacija je sada u store-u

  setUnreadCount: (count) => set({ unreadCount: count }),
  setInitialTimeStamp: (timeStamp) => set({ initialTimeStamp: timeStamp }),
  setHasMore: (val) => set({ hasMore: val }),
  setLastRead: (val) => set({ lastRead: val }),
  setNotifications: (notifications) => set({ notifications }),

  // Poziva se kada korisnik klikne na zvono da bi se resetovao timestamp za svež fetch
  resetForNewFetch: (newStamp) =>
    set({
      initialTimeStamp: newStamp,
      hasMore: true,
    }),

  appendNotifications: (moreNotifications) =>
    set((state) => {
      // Sprečavamo duplikate po ID-ju koji mogu izazvati glitčeve u React renderu
      const existingIds = new Set(state.notifications.map((n) => n.id));
      const uniqueMore = moreNotifications.filter((n) => !existingIds.has(n.id));
      return {
        notifications: [...state.notifications, ...uniqueMore],
      };
    }),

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

  clearAllNotifications: () =>
    set({ notifications: [], unreadCount: 0, hasMore: false }),
}));

export default useNotificationStore;