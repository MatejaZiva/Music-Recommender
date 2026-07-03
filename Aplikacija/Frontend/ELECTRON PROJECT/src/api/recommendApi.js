import { apiFetch } from "./apiClient";

// Ubaci predloženu pesmu (sličnu) za određenu pesmu
export const insertSimilarSong = (sourceSongId, recommendSongId) =>
  apiFetch(`https://192.168.1.30:3000/song/similar/${sourceSongId}/insert/${recommendSongId}`, {
    method: "POST",
    credentials: "include",
  });

// Glasaj za sličnost (voteType može biti npr. 'upvote', 'downvote', '1', '-1' - zavisi kako backend očekuje)
export const voteForSimilarity = (sourceSongId, recommendSongId, voteType) =>
  apiFetch(`https://192.168.1.30:3000/song/similar/${sourceSongId}/vote/${recommendSongId}/${voteType}`, {
    method: "PUT",
    credentials: "include",
  });

// Dohvati listu sličnih pesama za neku pesmu
export const getSimilarSongsList = (songId) =>
  apiFetch(`https://192.168.1.30:3000/song/similar/${songId}`, {
    method: "GET",
    credentials: "include",
  }).then((res) => {
    if (!res.ok) throw new Error("Greška pri dohvatanju sličnih pesama");
    return res.json();
  });

// Pretraga za slične pesme 
// Napomena: Pretpostavio sam da pretraga ide preko query parametra (npr. ?name=pojam), 
// prilagodi 'name' u URL-u ako backend očekuje npr. '?q=' ili slično.
export const searchForSimilarSongs = (searchQuery) =>
  apiFetch(`https://192.168.1.30:3000/song/similar/search?name=${encodeURIComponent(searchQuery)}`, {
    method: "GET",
    credentials: "include",
  }).then((res) => {
    if (!res.ok) throw new Error("Greška pri pretrazi sličnih pesama");
    return res.json();
  });