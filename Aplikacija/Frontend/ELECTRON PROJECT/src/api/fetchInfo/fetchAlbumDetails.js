import { apiFetch } from "../apiClient";

export async function fetchAlbumDetails(album_id) {
    const res = await apiFetch(
        `https://192.168.1.30:3000/album/retrieve/${album_id}`,
        {
            method: "GET",
            credentials: "include",
        }
        );

    if (!res.ok)
        throw new Error("Failed to fetch album details.");

    return await res.json();

    
}