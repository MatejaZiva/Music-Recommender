import { apiFetch } from "./apiClient";

export const createAdmin = async (adminData) => {
  const response = await apiFetch("https://192.168.1.30:3000/admin/create", {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(adminData),
  });

  return response.status;
};

export const banUser = (userId, duration) =>
  apiFetch(`https://192.168.1.30:3000/admin/ban/${userId}?duration=${duration}`, {
    method: "PATCH",
    credentials: "include",
  });

export const deleteAdminComment = (commentId) =>
  apiFetch(`https://192.168.1.30:3000/admin/comment/${commentId}`, {
    method: "DELETE",
    credentials: "include",
  });

export const deleteAlbum = (albumId) =>
  apiFetch(`https://192.168.1.30:3000/admin/album/${albumId}`, {
    method: "DELETE",
    credentials: "include",
  });

export const deleteSong = (songId) =>
  apiFetch(`https://192.168.1.30:3000/admin/song/${songId}`, {
    method: "DELETE",
    credentials: "include",
  });

export const deletePlaylist = (playlistId) =>
  apiFetch(`https://192.168.1.30:3000/admin/playlist/${playlistId}`, {
    method: "DELETE",
    credentials: "include",
  });

  export const unbanUser = (userId) =>
  apiFetch(`https://192.168.1.30:3000/admin/user/unban/${userId}`, {
    method: "PATCH",
    credentials: "include",
  });

export const deleteUser = (userId) =>
  apiFetch(`https://192.168.1.30:3000/admin/user/${userId}`, {
    method: "DELETE",
    credentials: "include",
  });