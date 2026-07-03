import { apiFetch } from "../apiClient";

export async function sendUnfollow(artist_id) {
    const res = await apiFetch(
        `https://192.168.1.30:3000/follow/unfollow/${artist_id}`,
        {
            method: "DELETE",
            credentials: "include",
        }
        );

    if (!res.ok)
        throw new Error("Failed to unfollow Artist.");
        
    const data = await res.json();

    return data;
}