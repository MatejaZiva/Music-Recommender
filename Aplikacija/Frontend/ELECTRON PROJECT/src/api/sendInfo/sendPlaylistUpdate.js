import { apiFetch } from "../apiClient";

export async function sendPlaylistUpdate(playlist_id) {
    const res = await apiFetch(
        `https://groove-wired-ensnare.ngrok-free.dev/playlist/update/${playlist_id}`,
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