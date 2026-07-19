import { apiFetch } from "../apiClient";

export async function fetchPlaylistDetails(playlist_id, user_id) {
    const res = await apiFetch(
        `https://groove-wired-ensnare.ngrok-free.dev/playlist/contents/${playlist_id}/user/${user_id}`,
        {
            method: "GET",
            credentials: "include",
        }
        );

    if (!res.ok)
        throw new Error("Failed to fetch playlist details.");
   
    return await res.json();

    
}