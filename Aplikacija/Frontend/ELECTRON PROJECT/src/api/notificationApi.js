import { apiFetch } from "./apiClient";

export const insertNotification = () => 
    apiFetch(`https://192.168.1.30:3000/notification/insert`, { method: "POST", credentials: "include" });

export const getNotifications = () => 
    apiFetch(`https://192.168.1.30:3000/notification/load`, { credentials: "include" });

export const markNotificationAsRead = (notificationId) => 
    apiFetch(`https://192.168.1.30:3000/notification/read/${notificationId}`, { method: "PATCH", credentials: "include" });

export const removeNotification = (notificationId) => 
    apiFetch(`https://192.168.1.30:3000/notification/remove/${notificationId}`, { method: "DELETE", credentials: "include" });

export const removeAllNotifications = () => 
    apiFetch(`https://192.168.1.30:3000/notification/remove/all`, { method: "DELETE", credentials: "include" });

export const getNotificationsCount = () => 
    apiFetch(`https://192.168.1.30:3000/notification/count`, { credentials: "include" });