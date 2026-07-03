import { apiFetch } from "./apiClient";

export const updateName = (data) =>
  apiFetch("https://192.168.1.30:3000/user/change/name", {
    method: "PUT",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  }).then((res) => res.json());

export const updatePicture = (data) =>
  apiFetch("https://192.168.1.30:3000/user/change/picture", {
    method: "PUT",
    credentials: "include",
    body: data, 
  });

export const updatePassword = (data) =>
  apiFetch("https://192.168.1.30:3000/user/change/password", {
    method: "PUT",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  }).then((res) => res.json());

// Liked songs
export const likeSong = (songId) =>
  apiFetch(`https://192.168.1.30:3000/user/liked/song/${songId}`, {
    method: "POST",
    credentials: "include",
  });

export const unlikeSong = (songId) =>
  apiFetch(`https://192.168.1.30:3000/user/liked/song/delete/${songId}`, {
    method: "DELETE",
    credentials: "include",
  });

export const checkIfLikedSong = (songId) =>
  apiFetch(`https://192.168.1.30:3000/user/liked/check/${songId}`, {
    credentials: "include",
  }).then((res) => res.json());

export const getAllLikedSongs = () =>
  apiFetch("https://192.168.1.30:3000/user/liked/songs/all", {
    credentials: "include",
  }).then(async (res) => {
    // Provera da li je backend vratio dobar response
    if (!res.ok) {
        throw new Error(`API greška: ${res.status}`);
    }
    const text = await res.text();
    try {
        return JSON.parse(text);
    } catch (e) {
        console.error("Backend nije vratio validan JSON. Vratio je:", text);
        throw new Error("Invalid JSON response from server");
    }
  });

// User page
export const postSongToPage = (songId) =>
  apiFetch(`https://192.168.1.30:3000/user/page/songs/${songId}`, {
    method: "POST",
    credentials: "include",
  });

export const postAlbumToPage = (albumId) =>
  apiFetch(`https://192.168.1.30:3000/user/page/albums/${albumId}`, {
    method: "POST",
    credentials: "include",
  });

export const removeSongFromPage = (songId) =>
  apiFetch(`https://192.168.1.30:3000/user/page/songs/${songId}`, {
    method: "DELETE",
    credentials: "include",
  });

export const removeAlbumFromPage = (albumId) =>
  apiFetch(`https://192.168.1.30:3000/user/page/albums/${albumId}`, {
    method: "DELETE",
    credentials: "include",
  });

export const getUserPage = (userId) =>
  apiFetch(`https://192.168.1.30:3000/user/page/${userId}`, {
    method: "GET",
    credentials: "include",
  }).then((res) => res.json());

export const changeUserBio = (description) =>
  apiFetch("https://192.168.1.30:3000/user/change/description", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      description,
    }),
  });