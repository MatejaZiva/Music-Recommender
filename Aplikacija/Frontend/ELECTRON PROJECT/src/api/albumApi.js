import { apiFetch } from "./apiClient";

export const likeAlbum = (albumId) =>
  apiFetch(`https://groove-wired-ensnare.ngrok-free.dev/user/liked/album/${albumId}`, {
    method: "POST",
    credentials: "include",
  });

export const unlikeAlbum = (albumId) =>
  apiFetch(`https://groove-wired-ensnare.ngrok-free.dev/user/liked/album/delete/${albumId}`, {
    method: "DELETE",
    credentials: "include",
  }); //ovo ne postoji vise, uvek saljem user/liked/album/{albumId}

export const getLikedAlbums = () =>
  apiFetch(`https://groove-wired-ensnare.ngrok-free.dev/user/liked/album/all`, {
    method: `GET`,
    credentials: "include",
  });

export const deleteArtistAlbum = (albumId) =>
  apiFetch(`https://groove-wired-ensnare.ngrok-free.dev/album/${albumId}`, {
    method: "DELETE",
    credentials: "include",
  });