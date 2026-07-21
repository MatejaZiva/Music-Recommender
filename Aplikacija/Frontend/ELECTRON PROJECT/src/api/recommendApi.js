import { apiFetch } from "./apiClient";

export const insertSimilarSong = (sourceSongId, recommendSongId) =>
  apiFetch(`https://192.168.1.30:3000/song/similar/${sourceSongId}/insert/${recommendSongId}`, {
    method: "POST",
    credentials: "include",
  }).then((res) => {
    if (!res.ok) throw new Error("Greška pri insertovanju slične pesme");
    return res.json(); // Backend vraća { likeInserted: bool }
  });

export const voteForSimilarity = (sourceSongId, recommendSongId, voteType) =>
  apiFetch(`https://192.168.1.30:3000/song/similar/${sourceSongId}/vote/${recommendSongId}/${voteType}`, {
    method: "PUT",
    credentials: "include",
  }).then((res) => {
    if (!res.ok) throw new Error("Greška pri glasanju");
    return res.json(); // Backend vraća { like: bool, dislike: bool }
  });

export const getSimilarSongsList = (songId) =>
  apiFetch(`https://192.168.1.30:3000/song/similar/${songId}`, {
    method: "GET",
    credentials: "include",
  }).then((res) => {
    if (!res.ok) throw new Error("Greška pri dohvatanju sličnih pesama");
    return res.json(); // Backend vraća niz pesama sa parametrima
  });

export const searchForSimilarSongs = (searchQuery) =>
  apiFetch(`https://192.168.1.30:3000/song/similar/search?name=${encodeURIComponent(searchQuery)}`, {
    method: "GET",
    credentials: "include",
  }).then((res) => {
    if (!res.ok) throw new Error("Greška pri pretrazi sličnih pesama");
    return res.json();
  });

  export const loadMoreSimilarSongs = (searchQuery, prevNameRank, prevPopularity, prevId) => {
  const url = `https://192.168.1.30:3000/song/similar/search/more/${prevNameRank}/${encodeURIComponent(
    prevPopularity
  )}/${prevId}?name=${encodeURIComponent(searchQuery)}`;
  
  return apiFetch(url, {
    method: "GET",
    credentials: "include",
  }).then((res) => {
    if (!res.ok) throw new Error("Greška pri učitavanju više pesama");
    return res.json();
  });
};