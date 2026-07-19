import { apiFetch } from "./apiClient";

// Upload song u album
export const uploadSong = (albumId, formData) =>
  apiFetch(`https://groove-wired-ensnare.ngrok-free.dev/song/upload/${albumId}`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });

export const getTempSongUrl = (songId) =>
  apiFetch(`https://groove-wired-ensnare.ngrok-free.dev/song/temp/${songId}`, {
    method: "GET",
    credentials: "include",
  }).then((res) => res.json());

export const playSong = () =>
  apiFetch(`https://groove-wired-ensnare.ngrok-free.dev/song/play`, {
    method: "GET",
    credentials: "include",
  });

export const getSongCard = (songId) =>
  apiFetch(`https://groove-wired-ensnare.ngrok-free.dev/song/card/${songId}`, {
    method: "GET",
    credentials: "include",
  }).then((res) => res.json());



  
export const fetchAudioBlobUrl = async (songId) => {
  try {
    const data = await getTempSongUrl(songId);
    const signedUrl = data.url; 
    
    if (!signedUrl) throw new Error("Nema URL-a za pesmu");

    const response = await apiFetch(
      signedUrl.replace("https://groove-wired-ensnare.ngrok-free.dev", ""), 
      { method: "GET" }
    );

    if (!response.ok) throw new Error("Greška pri preuzimanju audio fajla");

    const blob = await response.blob();
    return URL.createObjectURL(blob);
    
  } catch (error) {
    console.error("Greška kod učitavanja pesme:", error);
    return null;
  }
};