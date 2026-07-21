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
  apiFetch("https://192.168.1.30:3000/user/liked/song/all", {
    credentials: "include",
  }).then(async (res) => {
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
  
  const BASE_URL = "https://192.168.1.30:3000/user";

// 1. Registracija / Kreiranje korisnika
export const registerUser = (userData) =>
  apiFetch(`${BASE_URL}/create`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userData),
  });

// 2. Potvrda koda (registration ili reset)
export const confirmVerificationCode = (code, username, verificationType) =>
  apiFetch(`${BASE_URL}/confirm/${code}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ username, verificationType }),
  });

// 3. Ponovno slanje koda
export const resendVerificationCode = (username, verificationType) =>
  apiFetch(`${BASE_URL}/resend/code`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ username, verificationType }),
  });

// 4. Zahtev za zaboravljenu lozinku (Slanje mejla sa kodom)
export const sendForgotPasswordMail = (username) =>
  apiFetch(`${BASE_URL}/forgot/password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ username }),
  });

// 5. Resetovanje lozinke uz pomoć koda
export const resetPasswordWithCode = (code, username, password) =>
  apiFetch(`${BASE_URL}/forgot/password/${code}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ username, password }),
  });

export const changeAuthenticatedPassword = (oldPassword, newPassword) =>
  apiFetch(`https://192.168.1.30:3000/user/change/password/${encodeURIComponent(oldPassword)}`, {
    method: "PUT",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ password: newPassword }), 
  });