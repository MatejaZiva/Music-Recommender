import { apiFetch } from "../apiClient";

export async function fetchAlbumDetails(artist_id) {
    const res = await apiFetch(
        `/retrieve/${artist_id}`,
        {
            method: "GET",
            credentials: "include",
        }
        );

    if (!res.ok)
        throw new Error("Failed to fetch album details.");

    const data = await res.json();

    return data;
}