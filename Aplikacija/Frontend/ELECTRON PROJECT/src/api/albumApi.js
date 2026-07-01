import { apiFetch } from "./apiClient";

export const likeAlbum = (albumId) =>
  apiFetch(`https://192.168.1.30:3000/user/liked/album/${albumId}`, {
    method: "POST",
    credentials: "include",
  });

export const unlikeAlbum = (albumId) =>
  apiFetch(`https://192.168.1.30:3000/user/liked/album/delete/${albumId}`, {
    method: "DELETE",
    credentials: "include",
  });

export const getLikedAlbums = () =>
  apiFetch(`https://192.168.1.30:3000/user/liked/album/all`, {
    credentials: "include",
  }).then((res) => res.json());