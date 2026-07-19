import { apiFetch } from "../../apiClient";

export async function sendUpdatePlaylistOrder(playlist_id, songs) {
    const res = await apiFetch(
        `https://groove-wired-ensnare.ngrok-free.dev/playlist/order/${playlist_id}`,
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