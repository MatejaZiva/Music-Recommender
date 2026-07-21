import { apiFetch } from "../apiClient";

export async function fetchMyPlaylists() {
    const res = await apiFetch(
        `https://192.168.1.30:3000/playlist/mine`,
        {
            method: "GET",
            credentials: "include",
        }
        );

    if (!res.ok)
        throw new Error("Failed to fetch playlists from current user.");
        
    const data = await res.json();

    return data;
}
