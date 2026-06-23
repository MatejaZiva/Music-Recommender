// audioService.js

import { apiFetch } from "./apiClient";

export async function getAudioUrl(songId) {
    const res = await apiFetch(
        `https://192.168.1.30:3000/song/temp/${songId}`
    );

    if (!res.ok)
        throw new Error("Failed to get audio url");

    const data = await res.json();

    return data.url;
}