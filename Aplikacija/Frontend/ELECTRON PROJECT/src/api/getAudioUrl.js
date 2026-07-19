// audioService.js

import { apiFetch } from "./apiClient";

export async function getAudioUrl(songId) {
    const res = await apiFetch(
        `https://groove-wired-ensnare.ngrok-free.dev/song/temp/${songId}`
    );

    if (!res.ok)
        throw new Error("Failed to get audio url");

    const data = await res.json();

    return data;
}