import { apiFetch } from "../../apiClient";

export async function sendUpdatePlaylistOrder(playlist_id, orderData) {
    const res = await apiFetch(
        `https://192.168.1.30:3000/playlist/order/${playlist_id}`,
        {
            method: "PATCH", // Ili POST, u zavisnosti šta tvoj backend traži, proveri!
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(orderData),
        }
    );

    if (!res.ok) {
        throw new Error("Failed to update Playlist song order.");
    }

    const textData = await res.text();
    
    try {
        return JSON.parse(textData);
    } catch (e) {
        return textData;
    }
}