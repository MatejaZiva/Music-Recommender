import { apiFetch } from "../apiClient";

export async function fetchPlaylistDetails(playlist_id, user_id) {
    const res = await apiFetch(
        `https://192.168.1.30:3000/playlist/contents/${playlist_id}/user/${user_id}`,
        {
            method: "GET",
            credentials: "include",
        }
        );

    if (!res.ok)
        throw new Error("Failed to fetch playlist details.");
   
    return await res.json();

    
}