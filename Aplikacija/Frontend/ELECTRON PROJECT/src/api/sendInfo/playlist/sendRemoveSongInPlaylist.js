import { apiFetch } from "../../apiClient";

export async function sendRemoveSongInPlaylist(playlist_id, bodyData) {
    const res = await apiFetch(
        `https://groove-wired-ensnare.ngrok-free.dev/playlist/${playlist_id}/songs`,
        {
            method: "DELETE",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ songs: bodyData }),
        }
    );

    if (!res.ok) {
        throw new Error("Failed to delete song in playlist.");
    }
        
    const textData = await res.text();
    
    try {
        return JSON.parse(textData);
    } catch (e) {
        return textData;
    }
}