import { apiFetch } from "./apiClient";

export const sendFriendRequest = (id) =>
  apiFetch(`https://groove-wired-ensnare.ngrok-free.dev/friend/request/${id}`, {
    method: "POST",
    credentials: "include",
  });

export const acceptFriendRequest = (id) =>
  apiFetch(`https://groove-wired-ensnare.ngrok-free.dev/friend/request/accept/${id}`, {
    method: "PATCH",
    credentials: "include",
  });

export const declineFriendRequest = (id, decline) =>
  apiFetch(`https://groove-wired-ensnare.ngrok-free.dev/friend/request/answer/${id}/${decline}`, {
    method: "DELETE",
    credentials: "include",
  });


export const unfriend = (id) =>
  apiFetch(`https://groove-wired-ensnare.ngrok-free.dev/friend/unfriend/${id}`, {
    method: "DELETE",
    credentials: "include",
  });

export const getFriends = () =>
  apiFetch(`https://groove-wired-ensnare.ngrok-free.dev/friend/list`, {
    credentials: "include",
  }).then((res) => res.json());

export const getFriendRequests = () =>
  apiFetch(`https://groove-wired-ensnare.ngrok-free.dev/friend/request/list`, {
    credentials: "include",
  });
