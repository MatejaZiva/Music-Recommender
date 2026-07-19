import { apiFetch } from "../apiClient";

export async function sendUnfollow(artist_id) {
    const res = await apiFetch(
        `https://groove-wired-ensnare.ngrok-free.dev/follow/unfollow/${artist_id}`,
        {
            method: "DELETE",
            credentials: "include",
        }
        );

    if (!res.ok)
        throw new Error("Failed to unfollow Artist.");
        
    return res;
}