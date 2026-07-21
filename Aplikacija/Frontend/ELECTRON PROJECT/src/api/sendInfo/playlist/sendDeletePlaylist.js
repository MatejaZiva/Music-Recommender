import { apiFetch } from "../../apiClient";

export async function sendDeletePlaylist(playlist_id) {
    const res = await apiFetch(
        `https://192.168.1.30:3000/playlist/${playlist_id}`,
        {
            method: "DELETE",
            credentials: "include",
        }
        );

    if (!res.ok)
        throw new Error("Failed to delete playlist.");
        
    return await res.text();

    
}