import { apiFetch } from "../../apiClient";

export async function sendRemoveSongInPlaylist(playlist_id, song_id) {
    const res = await apiFetch(
        `https://192.168.1.30:3000/playlist/${playlist_id}/song/${song_id}`,
        {
            method: "DELETE",
            credentials: "include",
        }
        );

    if (!res.ok)
        throw new Error("Failed to delete song in playlist.");
        
    const data = await res.json();

    return data;
}