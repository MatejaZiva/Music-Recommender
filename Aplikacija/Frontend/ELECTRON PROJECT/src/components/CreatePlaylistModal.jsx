import { sendPlaylist } from "../api/sendInfo/sendPlaylist";
import useStore from "../store/store";
import { useState } from "react";

export default function CreatePlaylistModal({ onClose }) {
    const [playlistName, setPlaylistName] = useState("");
    const [visibility, setVisibility] = useState("public");
    const [image, setImage] = useState(null);   
    const [error, setError] = useState(null);
    
    // Uzimamo akciju za osvežavanje iz Zustand-a
    const refreshPlaylists = useStore(state => state.refreshPlaylists);

    const handleCreatePlaylist = async () => {
        if (!playlistName.trim()) {
            setError("Playlist name cannot be empty.");
            return;
        }

        try {
            console.log("Sending playlist data...");

            const response = await sendPlaylist(
                playlistName,
                visibility,
                image
            );

            console.log("Server response:", response);

            // 1. Inkrementira playlistVersion u storu -> okida useEffect u Playlists.js
            refreshPlaylists();

            // 2. Zatvara modal
            onClose();
        } catch (err) {
            console.error("CREATE PLAYLIST ERROR:", err);
            setError("Failed to create playlist. Please try again.");
        }
    };
    
    return (
        <div className="modal-container">
            <div className="modal">
                <h1>Create Playlist</h1>
                <input 
                    type="file" 
                    accept="image/*"
                    onChange={(e) => setImage(e.target.files[0])}
                />
                <label htmlFor="playlist_name">Name: </label>
                <input 
                    type="text" 
                    placeholder="Add playlist name..."
                    id="playlist_name"
                    name="playlist_name"
                    value={playlistName}
                    onChange={(e) => setPlaylistName(e.target.value)}
                />

                <label htmlFor="visibility_combobox">Choose who can see the playlist </label>
                <select 
                    id="visibility_combobox" 
                    name="visibility_combobox"
                    value={visibility}
                    onChange={(e) => setVisibility(e.target.value)}
                >
                    <option value="public">Public</option>
                    <option value="private">Private</option>
                    <option value="friend">Friends</option>
                </select>
                
                {error && <div style={{ color: "red", marginTop: "10px" }}>{error}</div>}

                <button className="glass-button" onClick={handleCreatePlaylist}>Create</button>
                <button className="glass-button" onClick={onClose}>Cancel</button>
            </div>
        </div>
    );
}