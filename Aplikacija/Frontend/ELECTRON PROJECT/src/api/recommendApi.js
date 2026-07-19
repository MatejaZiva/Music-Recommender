import { apiFetch } from "./apiClient";

export const insertSimilarSong = (sourceSongId, recommendSongId) =>
  apiFetch(`https://groove-wired-ensnare.ngrok-free.dev/song/similar/${sourceSongId}/insert/${recommendSongId}`, {
    method: "POST",
    credentials: "include",
  });

export const voteForSimilarity = (sourceSongId, recommendSongId, voteType) =>
  apiFetch(`https://groove-wired-ensnare.ngrok-free.dev/song/similar/${sourceSongId}/vote/${recommendSongId}/${voteType}`, {
    method: "PUT",
    credentials: "include",
  });

export const getSimilarSongsList = (songId) =>
  apiFetch(`https://groove-wired-ensnare.ngrok-free.dev/song/similar/${songId}`, {
    method: "GET",
    credentials: "include",
  }).then((res) => {
    if (!res.ok) throw new Error("Greška pri dohvatanju sličnih pesama");
    return res.json();
  });

export const searchForSimilarSongs = (searchQuery) =>
  apiFetch(`https://groove-wired-ensnare.ngrok-free.dev/song/similar/search?name=${encodeURIComponent(searchQuery)}`, {
    method: "GET",
    credentials: "include",
  }).then((res) => {
    if (!res.ok) throw new Error("Greška pri pretrazi sličnih pesama");
    return res.json();
  });