import { apiFetch } from "../apiClient";

export async function sendFollow(artist_id) {
    const res = await apiFetch(
        `https://192.168.1.30:3000/follow/artist/${artist_id}`,
        {
            method: "POST",
            credentials: "include",
        }
        );

    if (!res.ok)
        throw new Error("Failed to follow Artist.");
        
    const data = await res.json();

    return data;
}