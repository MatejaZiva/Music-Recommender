import { apiFetch } from "../../apiClient";

export async function sendUpdatePlaylistCover(playlist_id, image) {
    
    const formData = new FormData();
    formData.append("picture", image);

    
    const res = await apiFetch(
        `https://groove-wired-ensnare.ngrok-free.dev/playlist/update/photo/${playlist_id}`,
        {
            method: "PATCH",
            credentials: "include",
            body: formData
        }
        );

    if (!res.ok)
        throw new Error("Failed to update playlist cover.");
        
    const data = await res.json();

    return data;
}