import { apiFetch } from "../apiClient";

export async function fetchPlaylists(user_id) {
    const res = await apiFetch(
        `https://192.168.1.30:3000/playlist/all/${user_id}`,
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