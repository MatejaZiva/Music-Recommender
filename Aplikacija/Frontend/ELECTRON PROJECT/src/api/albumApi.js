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
  }); //ovo ne postoji vise, uvek saljem user/liked/album/{albumId}

export const getLikedAlbums = () =>
  apiFetch(`https://192.168.1.30:3000/user/liked/album/all`, {
    method: `GET`,
    credentials: "include",
  });

export const deleteArtistAlbum = (albumId) =>
  apiFetch(`https://192.168.1.30:3000/album/${albumId}`, {
    method: "DELETE",
    credentials: "include",
  });