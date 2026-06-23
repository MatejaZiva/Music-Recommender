import { apiFetch } from "../apiClient";

export async function sendPlaylist(playlist_name, visibility, image) {
    const formData = new FormData();
    formData.append("name", playlist_name);
    formData.append("visibility", visibility);
    formData.append("picture", image);
    console.log("FORM DATA JE", playlist_name, visibility, image);
    
    const res = await apiFetch(
        `https://192.168.1.30:3000/playlist/create`,
        {
            method: "POST",
            credentials: "include",
            body: formData
        }
        );

    if (!res.ok)
        throw new Error("Failed to create playlist.");
        
    return await res.json();

 
}