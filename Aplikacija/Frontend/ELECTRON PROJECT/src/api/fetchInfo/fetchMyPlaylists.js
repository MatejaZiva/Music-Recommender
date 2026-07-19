import { apiFetch } from "../apiClient";

export async function fetchMyPlaylists() {
    const res = await apiFetch(
        `https://groove-wired-ensnare.ngrok-free.dev/playlist/mine`,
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
