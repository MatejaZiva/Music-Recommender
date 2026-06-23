import { apiFetch } from "../apiClient";

export async function sendPlaylistUpdate(playlist_id) {
    const res = await apiFetch(
        `https://192.168.1.30:3000/playlist/update/${playlist_id}`,
        {
            method: "PUT",
            credentials: "include",
        }
        );

    if (!res.ok)
        throw new Error("Failed to follow Artist.");
        
    const data = await res.json();

    return data;
}