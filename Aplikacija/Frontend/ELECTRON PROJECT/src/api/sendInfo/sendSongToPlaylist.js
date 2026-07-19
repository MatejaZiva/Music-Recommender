import { apiFetch } from "../apiClient";

export async function sendSongToPlaylist(playlist_id, song_id) {
    // Kreiramo kontroler za prekid zahteva ako se server zaglavi
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 sekundi limit

    try {
        const res = await apiFetch(
            `https://groove-wired-ensnare.ngrok-free.dev/playlist/${playlist_id}/song/${song_id}`,
            {
                method: "PUT",
                credentials: "include",
                signal: controller.signal 
            }
        );

        clearTimeout(timeoutId);

        if (!res.ok) {
            throw new Error("Failed to add song to a playlist.");
        }
            
        const textData = await res.text();

        if (!textData || textData.trim() === "") {
            return { success: true, message: "Done" };
        }

        try {
            return JSON.parse(textData);
        } catch (e) {
            return { success: true, message: textData };
        }
    } catch (error) {
        clearTimeout(timeoutId);
        
        if (error.name === 'AbortError') {
            throw new Error("Server je preopterećen ili se zaglavio (Timeout).");
        }
        throw error;
    }
}