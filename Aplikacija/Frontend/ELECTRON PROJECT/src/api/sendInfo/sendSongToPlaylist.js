import { apiFetch } from "../apiClient";

export async function sendSongToPlaylist(playlist_id, song_id) {
    const res = await apiFetch(
        `https://192.168.1.30:3000/playlist/${playlist_id}/song/${song_id}`,
        {
            method: "PUT",
            credentials: "include",
        }
        );

    if (!res.ok)
        throw new Error("Failed to add song to a playlist.");
        
    const data = await res.json();

    return data;
}


