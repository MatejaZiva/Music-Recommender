import { apiFetch } from "./apiClient";

// Upload song u album
export const uploadSong = (albumId, formData) =>
  apiFetch(`https://192.168.1.30:3000/song/upload/${albumId}`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });

// Temporary URL (signed / access link)
export const getTempSongUrl = (songId) =>
  apiFetch(`https://192.168.1.30:3000/song/temp/${songId}`, {
    method: "GET",
    credentials: "include",
  }).then((res) => res.json());

// Stream/play endpoint (ako vraća stream ili redirect)
export const playSong = () =>
  apiFetch(`https://192.168.1.30:3000/song/play`, {
    method: "GET",
    credentials: "include",
  });

// Song card (metadata za UI)
export const getSongCard = (songId) =>
  apiFetch(`https://192.168.1.30:3000/song/card/${songId}`, {
    method: "GET",
    credentials: "include",
  }).then((res) => res.json());