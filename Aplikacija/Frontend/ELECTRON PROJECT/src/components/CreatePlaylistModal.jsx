import { sendPlaylist } from "../api/sendInfo/sendPlaylist";
import useStore from "../store/store";
import { useState } from "react";
import { useTranslation } from "react-i18next";

export default function CreatePlaylistModal({ onClose }) {
    const [playlistName, setPlaylistName] = useState("");
    const [visibility, setVisibility] = useState("public");
    const [image, setImage] = useState(null);   
    const [error, setError] = useState(null);
    const {t} = useTranslation();
    
    const refreshPlaylists = useStore(state => state.refreshPlaylists);

    const handleCreatePlaylist = async () => {
        if (!playlistName.trim()) {
            setError("Playlist name cannot be empty.");
            return;
        }

        try {

            const response = await sendPlaylist(
                playlistName,
                visibility,
                image
            );


            refreshPlaylists();

            onClose();
        } catch (err) {
            console.error("CREATE PLAYLIST ERROR:", err);
            setError(t("Failed to create playlist. Please try again."));
        }
    };
    
    return (
        <div className="modal-container">
            <div className="modal">
                <h1>{t("Create Playlist")}</h1>
                <input 
                    type="file" 
                    accept="image/*"
                    onChange={(e) => setImage(e.target.files[0])}
                />
                <label htmlFor="playlist_name">{t("Name: ")}</label>
                <input 
                    type="text" 
                    placeholder={t("Add playlist name...")}
                    id="playlist_name"
                    name="playlist_name"
                    value={playlistName}
                    onChange={(e) => setPlaylistName(e.target.value)}
                />

                <label htmlFor="visibility_combobox">{t("Choose who can see the playlist ")}</label>
                <select 
                    id="visibility_combobox" 
                    name="visibility_combobox"
                    value={visibility}
                    onChange={(e) => setVisibility(e.target.value)}
                >
                    <option value="public">{t("Public")}</option>
                    <option value="private">{t("Private")}</option>
                    <option value="friend">{t("Friends")}</option>
                </select>
                
                {error && <div style={{ color: "red", marginTop: "10px" }}>{error}</div>}

                <button className="glass-button" onClick={handleCreatePlaylist}>{t("Create")}</button>
                <button className="glass-button" onClick={onClose}>{t("Cancel")}</button>
            </div>
        </div>
    );
}