import { apiFetch } from "./apiClient";

export const createAdmin = async (adminData) => {
  const response = await apiFetch("https://groove-wired-ensnare.ngrok-free.dev/admin/create", {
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
  apiFetch(`https://groove-wired-ensnare.ngrok-free.dev/admin/ban/${userId}?duration=${duration}`, {
    method: "PATCH",
    credentials: "include",
  });

export const deleteAdminComment = (commentId) =>
  apiFetch(`https://groove-wired-ensnare.ngrok-free.dev/admin/comment/${commentId}`, {
    method: "DELETE",
    credentials: "include",
  });

export const deleteAlbum = (albumId) =>
  apiFetch(`https://groove-wired-ensnare.ngrok-free.dev/admin/album/${albumId}`, {
    method: "DELETE",
    credentials: "include",
  });

export const deleteSong = (songId) =>
  apiFetch(`https://groove-wired-ensnare.ngrok-free.dev/admin/song/${songId}`, {
    method: "DELETE",
    credentials: "include",
  });

export const deletePlaylist = (playlistId) =>
  apiFetch(`https://groove-wired-ensnare.ngrok-free.dev/admin/playlist/${playlistId}`, {
    method: "DELETE",
    credentials: "include",
  });