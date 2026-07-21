import { apiFetch } from "../apiClient";

export async function fetchFollowers() {
    const res = await apiFetch(
        `https://192.168.1.30:3000/follow/all`,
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