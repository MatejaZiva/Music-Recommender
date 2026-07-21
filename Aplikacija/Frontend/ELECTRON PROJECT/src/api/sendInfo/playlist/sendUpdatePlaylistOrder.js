import { apiFetch } from "../../apiClient";

export async function sendUpdatePlaylistOrder(playlist_id, songs) {
    const res = await apiFetch(
        `https://192.168.1.30:3000/playlist/order/${playlist_id}`,
        {
            method: "PATCH", 
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({newOrder: songs}),
        }
    );

    if (!res.ok) {
        throw new Error("Failed to update Playlist song order.");
    }

    const textData = await res.text();
    return textData;
}