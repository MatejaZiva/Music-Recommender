import { apiFetch } from "../apiClient";

export async function sendFollow(artist_id) {
    const res = await apiFetch(
        `https://groove-wired-ensnare.ngrok-free.dev/follow/artist/${artist_id}`,
        {
            method: "POST",
            credentials: "include",
        }
        );

    if (!res.ok)
        throw new Error("Failed to follow Artist.");
        
    return res;
}