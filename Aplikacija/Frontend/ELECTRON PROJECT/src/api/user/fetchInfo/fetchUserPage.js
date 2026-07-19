import { apiFetch } from "../apiClient";

export async function fetchAlbumDetails(user_id) {
    const res = await apiFetch(
        `https://groove-wired-ensnare.ngrok-free.dev/user/page/${user_id}`,
        {
            method: "GET",
            credentials: "include",
        }
        );

    if (!res.ok)
        throw new Error("Failed to fetch album details.");

    return await res.json();

    
}