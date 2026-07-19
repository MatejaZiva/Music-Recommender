import { apiFetch } from "./apiClient";

const BASE_URL = "https://groove-wired-ensnare.ngrok-free.dev/notification";

export const getNotificationsCount = () =>
  apiFetch(`${BASE_URL}/count`, {
    method: "GET",
    credentials: "include",
  });

export const getInitialNotifications = (timeStamp) =>
  apiFetch(`${BASE_URL}/load/${timeStamp}`, {
    method: "GET",
    credentials: "include",
  });

export const getMoreNotifications = (timeStamp, lastIsRead, lastCreatedAt, lastId) =>
  apiFetch(
    `${BASE_URL}/load/more/${timeStamp}/${lastIsRead}/${lastCreatedAt}/${lastId}`,
    {
      method: "GET",
      credentials: "include",
    }
  );

export const removeSingleNotification = (notificationId) =>
  apiFetch(`${BASE_URL}/remove/${notificationId}`, {
    method: "DELETE",
    credentials: "include",
  });

export const removeAllNotifications = (notificationIds) =>
  apiFetch(`${BASE_URL}/remove/all`, {
    method: "DELETE",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ notifications: notificationIds }),
  });

export const insertCustomNotification = (notificationData) =>
  apiFetch(`${BASE_URL}/insert`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(notificationData),
  });