import { apiFetch } from "./apiClient";

export const sendFriendRequest = (id) =>
  apiFetch(`/friend/request/${id}`, { method: "POST" });

export const acceptFriendRequest = (id) =>
  apiFetch(`/friend/request/accept/${id}`, { method: "PATCH" });

export const declineFriendRequest = (id, decline) =>
  apiFetch(`/friend/request/answer/${id}/${decline}`, { method: "DELETE" });

export const unfriend = (id) =>
  apiFetch(`/friend/unfriend/${id}`, { method: "DELETE" });

export const getFriends = () =>
  apiFetch(`/friend/list`);

export const getFriendRequests = () =>
  apiFetch(`/friend/request/list`);