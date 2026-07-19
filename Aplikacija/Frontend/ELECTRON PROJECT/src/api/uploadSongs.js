import { apiFetch } from "./apiClient";

export const uploadSongs = async (albumId, formData) => {
  const response = await apiFetch(
    `https://groove-wired-ensnare.ngrok-free.dev/song/upload/${albumId}`,
    {
      method: "POST",
      body: formData,
      credentials: "include"
    }
  );

  let json = null;

  try {
    json = await response.json();
  } catch (e) {
    json = null;
  }

  return {
    status: response.status,
    data: json,
  };
};