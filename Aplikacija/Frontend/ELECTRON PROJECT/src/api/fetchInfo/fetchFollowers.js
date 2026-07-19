import { apiFetch } from "../apiClient";

export async function fetchFollowers() {
    const res = await apiFetch(
        `https://groove-wired-ensnare.ngrok-free.dev/follow/all`,
        {
            method: "GET",
            credentials: "include",
        }
        );

    if (!res.ok)
        throw new Error("Failed to fetch followers from current user.");
        
    const data = await res.json();

    return data;
}