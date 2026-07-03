import { apiFetch } from "../../apiClient";

export async function sendRemoveSongInPlaylist(playlist_id, bodyData) {
    const res = await apiFetch(
        `https://192.168.1.30:3000/playlist/${playlist_id}/songs`,
        {
            method: "DELETE",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
            },
            // Sada bez problema pretvaramo ceo niz u JSON string, 
            // format {"songs": [1, 2, 3]} zavisno kako tvoj bekand tacno to cita
            // Pokušaj ovako:
            body: JSON.stringify({ songs: bodyData }),
        }
    );

    if (!res.ok) {
        throw new Error("Failed to delete song in playlist.");
    }
        
    // Koristimo .text() umesto .json() jer backend vraća običan tekst
    const textData = await res.text();
    
    // Probamo da ga prebacimo u JSON, ako ne uspe, vraćamo ga kao tekst
    try {
        return JSON.parse(textData);
    } catch (e) {
        return textData;
    }
}