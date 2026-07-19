import { apiFetch } from "./apiClient";


export const uploadAlbum = async (formData) => {
  const response = await apiFetch(
    "https://groove-wired-ensnare.ngrok-free.dev/album/create",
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