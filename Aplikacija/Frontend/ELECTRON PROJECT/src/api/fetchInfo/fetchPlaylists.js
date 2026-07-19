import { apiFetch } from "../apiClient";

export async function fetchPlaylists(user_id) {
    const res = await apiFetch(
        `https://groove-wired-ensnare.ngrok-free.dev/playlist/all/${user_id}`,
        {
            method: "GET",
            credentials: "include",
        }
        );

    if (!res.ok)
        throw new Error("Failed to fetch playlists from selected user.");
        
    const data = await res.json();

    return data;
}