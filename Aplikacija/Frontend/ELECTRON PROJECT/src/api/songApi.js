import { apiFetch } from "./apiClient";

// Upload song u album
export const uploadSong = (albumId, formData) =>
  apiFetch(`https://192.168.1.30:3000/song/upload/${albumId}`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });

export const getTempSongUrl = (songId) =>
  apiFetch(`https://192.168.1.30:3000/song/temp/${songId}`, {
    method: "GET",
    credentials: "include",
  }).then((res) => res.json());

export const playSong = () =>
  apiFetch(`https://192.168.1.30:3000/song/play`, {
    method: "GET",
    credentials: "include",
  });

export const getSongCard = (songId) =>
  apiFetch(`https://192.168.1.30:3000/song/card/${songId}`, {
    method: "GET",
    credentials: "include",
  }).then((res) => res.json());



  
export const fetchAudioBlobUrl = async (songId) => {
  try {
    const data = await getTempSongUrl(songId);
    const signedUrl = data.url; 
    
    if (!signedUrl) throw new Error("Nema URL-a za pesmu");

    const response = await apiFetch(
      signedUrl.replace("https://192.168.1.30:3000", ""), 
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