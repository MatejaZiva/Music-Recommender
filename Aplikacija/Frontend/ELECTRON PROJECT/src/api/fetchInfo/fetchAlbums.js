import { apiFetch } from "../apiClient";

export async function fetchAlbums(artist_id) {
    const res = await apiFetch(
        `https://192.168.1.30:3000/artist/${artist_id}`,
        {
            method: "GET",
            credentials: "include",
        }
        );

    if (!res.ok)
        throw new Error("Failed to fetch albums from artist.");
        
    const data = await res.json();

    return data;
}