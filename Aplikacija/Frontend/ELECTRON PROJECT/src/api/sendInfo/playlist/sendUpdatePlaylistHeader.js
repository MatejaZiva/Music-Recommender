import { apiFetch } from "../../apiClient";

export async function sendUpdatePlaylistHeader(playlist_id, name, visibility) {
    const res = await apiFetch(
        `https://192.168.1.30:3000/playlist/${playlist_id}`,
        {
            method: "PATCH",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                name: name,
                visibility: visibility
            }),
        }
    );

    if (!res.ok) {
        throw new Error("Failed to update Playlist header.");
    }

    const textData = await res.text();
    
    try {
        return JSON.parse(textData);
    } catch (e) {
        return textData;
    }
}