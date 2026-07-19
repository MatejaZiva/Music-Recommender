import { apiFetch } from "../../apiClient";

export async function sendcopyPlaylist(playlist_id, owner_id) {
    const res = await apiFetch(
        `https://groove-wired-ensnare.ngrok-free.dev/playlist/copy/${playlist_id}/user/${owner_id}`,
        {
            method: "GET",
            credentials: "include",
        }
        );

    if (!res.ok)
        throw new Error("Failed to copy playlist.");
        
    return await res.json();


}