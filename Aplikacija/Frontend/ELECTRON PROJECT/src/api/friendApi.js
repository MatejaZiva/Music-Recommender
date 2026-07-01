import { apiFetch } from "./apiClient";

export const sendFriendRequest = (id) =>
  apiFetch(`https://192.168.1.30:3000/friend/request/${id}`, {
    method: "POST",
    credentials: "include",
  });

export const acceptFriendRequest = (id) =>
  apiFetch(`https://192.168.1.30:3000/friend/request/accept/${id}`, {
    method: "PATCH",
    credentials: "include",
  });

export const declineFriendRequest = (id, decline) =>
  apiFetch(`https://192.168.1.30:3000/friend/request/answer/${id}/${decline}`, {
    method: "DELETE",
    credentials: "include",
  });
//true (onaj ko dobio zahtev odbio, decline fazon)
//false (onaj ko poslao pa se predomislio)

export const unfriend = (id) =>
  apiFetch(`https://192.168.1.30:3000/friend/unfriend/${id}`, {
    method: "DELETE",
    credentials: "include",
  });

export const getFriends = () =>
  apiFetch(`https://192.168.1.30:3000/friend/list`, {
    credentials: "include",
  }).then((res) => res.json());

export const getFriendRequests = () =>
  apiFetch(`https://192.168.1.30:3000/friend/request/list`, {
    credentials: "include",
  });
