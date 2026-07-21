import { apiFetch } from "./apiClient";

const BASE_URL = "https://192.168.1.30:3000/notification";

export const getNotificationsCount = () =>
  apiFetch(`${BASE_URL}/count`, {
    method: "GET",
    credentials: "include",
  });

export const getInitialNotifications = (timeStamp) =>
  apiFetch(`${BASE_URL}/load/${encodeURIComponent(timeStamp)}`, {
    method: "GET",
    credentials: "include",
  });

export const getMoreNotifications = (timeStamp, lastCreatedAt, lastId) => {
  const safeTimeStamp = encodeURIComponent(timeStamp);
  const safeCreatedAt = encodeURIComponent(lastCreatedAt);
  const safeLastId = encodeURIComponent(lastId);

  return apiFetch(
    `${BASE_URL}/load/more/${safeTimeStamp}/${safeCreatedAt}/${safeLastId}`,
    {
      method: "GET",
      credentials: "include",
    }
  );
};

export const removeSingleNotification = (notificationId) =>
  apiFetch(`${BASE_URL}/remove/${encodeURIComponent(notificationId)}`, {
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